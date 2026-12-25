using GarageService.Api.Auth;
using GarageService.Api.Data;
using GarageService.Api.Dtos;
using GarageService.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GarageService.Api.Controllers;

[ApiController]
[Route("api/services")]
[Authorize]
public class ServicesController(AppDbContext db) : ControllerBase
{
    private const int MaxRequestBytes = 1_000_000;

    /// <summary>Lists records, newest first. Filters are optional and combined with AND.</summary>
    [HttpGet]
    public async Task<ActionResult<List<ServiceRecordListItem>>> GetAll(
        [FromQuery] string? licensePlate,
        [FromQuery] string? manufacturer,
        [FromQuery] string? fault,
        CancellationToken cancellationToken)
    {
        var query = db.ServiceRecords.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(licensePlate))
        {
            var term = licensePlate.Trim();
            query = query.Where(r => r.LicensePlate.Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(manufacturer))
        {
            var term = manufacturer.Trim().ToLowerInvariant();
            query = query.Where(r => r.Manufacturer.ToLower().Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(fault))
        {
            var term = fault.Trim().ToLowerInvariant();
            query = query.Where(r => r.FaultDescription.ToLower().Contains(term));
        }

        return await query
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new ServiceRecordListItem(
                r.Id, r.LicensePlate, r.Manufacturer, r.Model, r.Year, r.Color, r.FuelType, r.Trim,
                r.IsManuallyEntered,
                r.FaultDescription, r.TreatmentDetails, r.CreatedAt, r.CreatedByUser!.FullName))
            .ToListAsync(cancellationToken);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ServiceRecordDetails>> GetById(int id, CancellationToken cancellationToken)
    {
        var record = await FindDetailsAsync(id, cancellationToken);
        return record is null ? NotFound(new ErrorResponse("כרטיס הטיפול לא נמצא")) : record;
    }

    [HttpPost]
    [RequestSizeLimit(MaxRequestBytes)]
    public async Task<ActionResult<ServiceRecordDetails>> Create(
        CreateServiceRecordRequest request, CancellationToken cancellationToken)
    {
        var record = new ServiceRecord
        {
            LicensePlate = request.LicensePlate,
            Manufacturer = request.Manufacturer.Trim(),
            Model = request.Model.Trim(),
            Year = request.Year,
            Color = TrimToNull(request.Color),
            FuelType = TrimToNull(request.FuelType),
            Trim = TrimToNull(request.Trim),
            IsManuallyEntered = request.IsManuallyEntered,
            FaultDescription = request.FaultDescription.Trim(),
            TreatmentDetails = request.TreatmentDetails.Trim(),
            SignatureBase64 = request.SignatureBase64,
            CreatedAt = DateTime.UtcNow,
            CreatedByUserId = User.GetUserId()
        };

        db.ServiceRecords.Add(record);
        await db.SaveChangesAsync(cancellationToken);

        var details = await FindDetailsAsync(record.Id, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = record.Id }, details);
    }

    /// <summary>Soft delete. A record that is already deleted is hidden by the query filter, so it returns 404.</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = UserRoles.Manager)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var deletedAt = DateTime.UtcNow;
        var userId = User.GetUserId();

        // One UPDATE statement, so two simultaneous deletes cannot overwrite who deleted the record first.
        var updated = await db.ServiceRecords
            .Where(r => r.Id == id)
            .ExecuteUpdateAsync(record => record
                .SetProperty(r => r.IsDeleted, true)
                .SetProperty(r => r.DeletedAt, deletedAt)
                .SetProperty(r => r.DeletedByUserId, userId), cancellationToken);

        return updated == 0 ? NotFound(new ErrorResponse("כרטיס הטיפול לא נמצא")) : NoContent();
    }

    private Task<ServiceRecordDetails?> FindDetailsAsync(int id, CancellationToken cancellationToken) =>
        db.ServiceRecords.AsNoTracking()
            .Where(r => r.Id == id)
            .Select(r => new ServiceRecordDetails(
                r.Id, r.LicensePlate, r.Manufacturer, r.Model, r.Year, r.Color, r.FuelType, r.Trim,
                r.IsManuallyEntered,
                r.FaultDescription, r.TreatmentDetails, r.SignatureBase64, r.CreatedAt, r.CreatedByUser!.FullName))
            .SingleOrDefaultAsync(cancellationToken);

    private static string? TrimToNull(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
