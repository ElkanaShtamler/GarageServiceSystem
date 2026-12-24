namespace GarageService.Api.Services;

public static class VehicleLookupSetup
{
    public static IServiceCollection AddVehicleLookup(this IServiceCollection services, IConfiguration configuration)
    {
        var options = configuration.GetSection(VehicleRegistryOptions.SectionName).Get<VehicleRegistryOptions>();
        if (string.IsNullOrWhiteSpace(options?.SearchUrl) || string.IsNullOrWhiteSpace(options.ResourceId))
        {
            throw new InvalidOperationException("'VehicleRegistry' is not configured. See README.md.");
        }

        services.AddSingleton(options);
        services.AddHttpClient<IVehicleLookupService, VehicleLookupService>(client =>
            client.Timeout = TimeSpan.FromSeconds(options.TimeoutSeconds));

        return services;
    }
}
