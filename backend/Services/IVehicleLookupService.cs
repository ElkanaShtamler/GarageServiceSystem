using GarageService.Api.Dtos;

namespace GarageService.Api.Services;

public interface IVehicleLookupService
{
    /// <summary>Finds a vehicle by a normalized license plate (7-8 digits). Returns null if it is not registered.</summary>
    /// <exception cref="VehicleLookupException">The registry failed or did not answer in time.</exception>
    Task<VehicleInfoDto?> FindAsync(string licensePlate, CancellationToken cancellationToken);
}

public class VehicleLookupException(string message, bool isTimeout, Exception? innerException = null)
    : Exception(message, innerException)
{
    /// <summary>The status to return to the client.</summary>
    public int StatusCode { get; } =
        isTimeout ? StatusCodes.Status504GatewayTimeout : StatusCodes.Status502BadGateway;
}
