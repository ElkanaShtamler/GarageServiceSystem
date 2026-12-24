using GarageService.Api.Dtos;
using GarageService.Api.Services;
using GarageService.Api.Validation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GarageService.Api.Controllers;

[ApiController]
[Route("api/vehicles")]
[Authorize]
public class VehiclesController(IVehicleLookupService vehicles, ILogger<VehiclesController> logger) : ControllerBase
{
    [HttpGet("{licensePlate}")]
    public async Task<ActionResult<VehicleInfoDto>> GetByLicensePlate(
        string licensePlate, CancellationToken cancellationToken)
    {
        if (!LicensePlate.TryNormalize(licensePlate, out var normalized))
        {
            return BadRequest(new ErrorResponse("מספר רישוי חייב להכיל 7 או 8 ספרות בלבד"));
        }

        try
        {
            var vehicle = await vehicles.FindAsync(normalized, cancellationToken);
            return vehicle is null
                ? NotFound(new ErrorResponse("לא נמצא רכב עם מספר הרישוי שהוזן במאגר משרד התחבורה"))
                : vehicle;
        }
        catch (VehicleLookupException exception)
        {
            logger.LogWarning(exception, "Vehicle registry lookup failed");
            var statusCode = exception.IsTimeout
                ? StatusCodes.Status504GatewayTimeout
                : StatusCodes.Status502BadGateway;
            return StatusCode(statusCode,
                new ErrorResponse("לא ניתן להתחבר כרגע למאגר משרד התחבורה, נסה שוב בעוד רגע"));
        }
    }
}
