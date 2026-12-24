using System.Text.Json.Serialization;

namespace GarageService.Api.Services;

// The parts of the data.gov.il (CKAN datastore) response that the lookup uses.

internal record VehicleRegistryResponse(
    [property: JsonPropertyName("success")] bool Success,
    [property: JsonPropertyName("result")] VehicleRegistryResult? Result);

internal record VehicleRegistryResult(
    [property: JsonPropertyName("records")] List<VehicleRegistryRecord>? Records);

internal record VehicleRegistryRecord(
    [property: JsonPropertyName("mispar_rechev")] long LicensePlate,
    [property: JsonPropertyName("tozeret_nm")] string? Manufacturer,
    [property: JsonPropertyName("kinuy_mishari")] string? CommercialName,
    [property: JsonPropertyName("degem_nm")] string? ModelCode,
    [property: JsonPropertyName("shnat_yitzur")] int? Year,
    [property: JsonPropertyName("tzeva_rechev")] string? Color,
    [property: JsonPropertyName("sug_delek_nm")] string? FuelType,
    [property: JsonPropertyName("ramat_gimur")] string? Trim,
    [property: JsonPropertyName("mivchan_acharon_dt")] string? LastTestDate,
    [property: JsonPropertyName("tokef_dt")] string? ValidUntil);
