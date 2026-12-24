namespace GarageService.Api.Dtos;

/// <summary>Vehicle details from the Ministry of Transport registry. Missing values are null.</summary>
public record VehicleInfoDto(
    string LicensePlate,
    string? Manufacturer,
    string? Model,
    int? Year,
    string? Color,
    string? FuelType,
    string? Trim,
    DateOnly? LastTestDate,
    DateOnly? ValidUntil);
