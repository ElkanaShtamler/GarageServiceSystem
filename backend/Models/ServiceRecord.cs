namespace GarageService.Api.Models;

public class ServiceRecord
{
    public int Id { get; set; }
    public required string LicensePlate { get; set; }
    public required string Manufacturer { get; set; }
    public required string Model { get; set; }
    public int Year { get; set; }
    public string? Color { get; set; }
    public string? FuelType { get; set; }
    public string? Trim { get; set; }
    /// <summary>True when the vehicle details were typed in because the registry was unavailable.</summary>
    public bool IsManuallyEntered { get; set; }

    public required string FaultDescription { get; set; }
    public required string TreatmentDetails { get; set; }

    /// <summary>Customer signature as a PNG data URL.</summary>
    public required string SignatureBase64 { get; set; }

    public DateTime CreatedAt { get; set; }
    public int CreatedByUserId { get; set; }
    public User? CreatedByUser { get; set; }

    /// <summary>Soft delete: the row stays in the database for audit, and a global query filter hides it.</summary>
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public int? DeletedByUserId { get; set; }
    public User? DeletedByUser { get; set; }
}
