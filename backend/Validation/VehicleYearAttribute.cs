using System.ComponentModel.DataAnnotations;

namespace GarageService.Api.Validation;

/// <summary>Accepts years from 1950 up to next year's models.</summary>
public class VehicleYearAttribute : ValidationAttribute
{
    private const int MinYear = 1950;

    public override bool IsValid(object? value) =>
        value is int year && year >= MinYear && year <= DateTime.UtcNow.Year + 1;

    public override string FormatErrorMessage(string name) =>
        $"שנת הייצור חייבת להיות בין {MinYear} ל-{DateTime.UtcNow.Year + 1}";
}
