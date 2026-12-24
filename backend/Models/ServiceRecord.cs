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
    public required string FaultDescription { get; set; }
    public required string TreatmentDetails { get; set; }

    /// <summary>Customer signature as a PNG data URL.</summary>
    public required string SignatureBase64 { get; set; }

    public DateTime CreatedAt { get; set; }
    public int CreatedByUserId { get; set; }
    public User? CreatedByUser { get; set; }
}
