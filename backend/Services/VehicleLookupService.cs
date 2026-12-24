using System.Globalization;
using System.Text.Json;
using GarageService.Api.Dtos;

namespace GarageService.Api.Services;

/// <summary>Looks up vehicles in the public Ministry of Transport registry on data.gov.il.</summary>
public class VehicleLookupService(HttpClient httpClient, VehicleRegistryOptions options) : IVehicleLookupService
{
    // Request only the fields we use. The full record also holds data we do not need, such as the chassis number.
    private const string Fields =
        "mispar_rechev,tozeret_nm,kinuy_mishari,degem_nm,shnat_yitzur,tzeva_rechev,sug_delek_nm,ramat_gimur," +
        "mivchan_acharon_dt,tokef_dt";

    public async Task<VehicleInfoDto?> FindAsync(string licensePlate, CancellationToken cancellationToken)
    {
        var plateNumber = long.Parse(licensePlate, CultureInfo.InvariantCulture);
        var response = await SendAsync(plateNumber, cancellationToken);

        if (response is not { Success: true, Result.Records: { } records })
        {
            throw new VehicleLookupException("The registry returned an unsuccessful response.", isTimeout: false);
        }

        // The registry stores plates as numbers, so 01234567 would match 1234567. Require the exact same digits.
        var record = records.FirstOrDefault(r =>
            r.LicensePlate.ToString(CultureInfo.InvariantCulture) == licensePlate);

        return record is null ? null : ToDto(record, licensePlate);
    }

    private async Task<VehicleRegistryResponse?> SendAsync(long plateNumber, CancellationToken cancellationToken)
    {
        // An exact filter instead of free text search (q), which also matches other columns.
        var filters = JsonSerializer.Serialize(new { mispar_rechev = plateNumber });
        var url = $"{options.SearchUrl}?resource_id={Uri.EscapeDataString(options.ResourceId)}" +
            $"&filters={Uri.EscapeDataString(filters)}&fields={Uri.EscapeDataString(Fields)}&limit=1";

        try
        {
            return await httpClient.GetFromJsonAsync<VehicleRegistryResponse>(url, cancellationToken);
        }
        catch (OperationCanceledException exception) when (!cancellationToken.IsCancellationRequested)
        {
            throw new VehicleLookupException("The registry did not answer in time.", isTimeout: true, exception);
        }
        catch (Exception exception) when (exception is HttpRequestException or IOException or JsonException)
        {
            throw new VehicleLookupException("The registry request failed.", isTimeout: false, exception);
        }
    }

    private static VehicleInfoDto ToDto(VehicleRegistryRecord record, string licensePlate) => new(
        licensePlate,
        Clean(record.Manufacturer),
        Clean(record.CommercialName) ?? Clean(record.ModelCode),
        record.Year,
        Clean(record.Color),
        Clean(record.FuelType),
        Clean(record.Trim),
        ParseDate(record.LastTestDate),
        ParseDate(record.ValidUntil));

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static DateOnly? ParseDate(string? value) =>
        DateOnly.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)
            ? date
            : null;
}
