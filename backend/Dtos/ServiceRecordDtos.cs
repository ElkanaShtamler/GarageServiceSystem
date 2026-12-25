using System.ComponentModel.DataAnnotations;
using GarageService.Api.Validation;

namespace GarageService.Api.Dtos;

public class CreateServiceRecordRequest
{
    [Required(ErrorMessage = "יש להזין מספר רישוי")]
    [RegularExpression("^[0-9]{7,8}$", ErrorMessage = "מספר רישוי חייב להכיל 7 או 8 ספרות בלבד")]
    public string LicensePlate { get; init; } = "";

    [Required(ErrorMessage = "יש להזין יצרן")]
    [StringLength(50, ErrorMessage = "שם היצרן מוגבל ל-50 תווים")]
    public string Manufacturer { get; init; } = "";

    [Required(ErrorMessage = "יש להזין דגם")]
    [StringLength(50, ErrorMessage = "שם הדגם מוגבל ל-50 תווים")]
    public string Model { get; init; } = "";

    [VehicleYear]
    public int Year { get; init; }

    [StringLength(30, ErrorMessage = "הצבע מוגבל ל-30 תווים")]
    public string? Color { get; init; }

    [StringLength(30, ErrorMessage = "סוג הדלק מוגבל ל-30 תווים")]
    public string? FuelType { get; init; }

    [StringLength(50, ErrorMessage = "רמת הגימור מוגבלת ל-50 תווים")]
    public string? Trim { get; init; }

    /// <summary>
    /// True when the vehicle details were typed in because the registry was unavailable.
    /// The server checks the registry again and accepts this only if it is still unavailable.
    /// </summary>
    public bool IsManuallyEntered { get; init; }

    [Required(ErrorMessage = "יש להזין תיאור תקלה")]
    [StringLength(2000, ErrorMessage = "תיאור התקלה מוגבל ל-2000 תווים")]
    public string FaultDescription { get; init; } = "";

    [Required(ErrorMessage = "יש להזין פירוט טיפול")]
    [StringLength(2000, ErrorMessage = "פירוט הטיפול מוגבל ל-2000 תווים")]
    public string TreatmentDetails { get; init; } = "";

    [Required(ErrorMessage = "יש להוסיף חתימה")]
    [PngDataUrl]
    public string SignatureBase64 { get; init; } = "";
}

/// <summary>List item. The signature is left out to keep the list response small.</summary>
public record ServiceRecordListItem(
    int Id,
    string LicensePlate,
    string Manufacturer,
    string Model,
    int Year,
    string? Color,
    string? FuelType,
    string? Trim,
    bool IsManuallyEntered,
    string FaultDescription,
    string TreatmentDetails,
    DateTime CreatedAt,
    string CreatedByName);

public record ServiceRecordDetails(
    int Id,
    string LicensePlate,
    string Manufacturer,
    string Model,
    int Year,
    string? Color,
    string? FuelType,
    string? Trim,
    bool IsManuallyEntered,
    string FaultDescription,
    string TreatmentDetails,
    string SignatureBase64,
    DateTime CreatedAt,
    string CreatedByName);
