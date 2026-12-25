using System.Globalization;
using System.Threading.RateLimiting;
using GarageService.Api.Dtos;
using Microsoft.AspNetCore.RateLimiting;

namespace GarageService.Api.Auth;

/// <summary>Slows down password guessing: a fixed number of login attempts per minute for each client IP.</summary>
public static class LoginRateLimit
{
    public const string PolicyName = "login";
    private const int MaxAttempts = 10;
    private static readonly TimeSpan Window = TimeSpan.FromMinutes(1);

    public static IServiceCollection AddLoginRateLimiter(this IServiceCollection services) =>
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.AddPolicy(PolicyName, context => RateLimitPartition.GetFixedWindowLimiter(
                context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                _ => new FixedWindowRateLimiterOptions { PermitLimit = MaxAttempts, Window = Window }));
            options.OnRejected = async (context, cancellationToken) =>
            {
                var response = context.HttpContext.Response;
                if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
                {
                    response.Headers.RetryAfter =
                        Math.Ceiling(retryAfter.TotalSeconds).ToString(CultureInfo.InvariantCulture);
                }

                await response.WriteAsJsonAsync(
                    new ErrorResponse("בוצעו יותר מדי ניסיונות התחברות. נסה שוב בעוד דקה."), cancellationToken);
            };
        });
}
