using System.ComponentModel.DataAnnotations;

namespace GarageService.Api.Validation;

/// <summary>Checks the data URL prefix, the size, the Base64 encoding and the PNG file signature.</summary>
public class PngDataUrlAttribute : ValidationAttribute
{
    private const string Prefix = "data:image/png;base64,";
    private const int MaxLength = 500_000;
    private static readonly byte[] PngSignature = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

    protected override ValidationResult? IsValid(object? value, ValidationContext context)
    {
        if (value is not string text || text.Length == 0)
        {
            return ValidationResult.Success; // Missing values are reported by [Required].
        }

        if (text.Length > MaxLength)
        {
            return Error("קובץ החתימה גדול מדי", context);
        }

        return IsPng(text) ? ValidationResult.Success : Error("החתימה חייבת להיות תמונת PNG תקינה", context);
    }

    private static bool IsPng(string text)
    {
        if (!text.StartsWith(Prefix, StringComparison.Ordinal))
        {
            return false;
        }

        var bytes = new byte[text.Length];
        return Convert.TryFromBase64String(text[Prefix.Length..], bytes, out var count)
            && bytes.AsSpan(0, count).StartsWith(PngSignature);
    }

    private static ValidationResult Error(string message, ValidationContext context) =>
        new(message, [context.MemberName!]);
}
