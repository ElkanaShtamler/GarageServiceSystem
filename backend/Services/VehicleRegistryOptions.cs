namespace GarageService.Api.Services;

public class VehicleRegistryOptions
{
    public const string SectionName = "VehicleRegistry";

    public required string SearchUrl { get; init; }
    public required string ResourceId { get; init; }
    public int TimeoutSeconds { get; init; } = 10;
}
