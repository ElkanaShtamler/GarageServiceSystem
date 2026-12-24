using System.Diagnostics.CodeAnalysis;

namespace GarageService.Api.Validation;

public static class LicensePlate
{
    /// <summary>Removes hyphens and spaces, then accepts only 7 or 8 digits (12-345-67 becomes 1234567).</summary>
    public static bool TryNormalize(string input, [NotNullWhen(true)] out string? normalized)
    {
        var digits = input.Replace("-", "").Replace(" ", "");
        normalized = digits.Length is 7 or 8 && digits.All(char.IsAsciiDigit) ? digits : null;
        return normalized is not null;
    }
}
