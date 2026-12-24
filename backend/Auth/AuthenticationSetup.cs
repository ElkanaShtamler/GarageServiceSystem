using System.Text;
using GarageService.Api.Dtos;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;

namespace GarageService.Api.Auth;

public static class AuthenticationSetup
{
    public static IServiceCollection AddCookieJwtAuthentication(
        this IServiceCollection services, IConfiguration configuration)
    {
        var jwt = configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>() ?? new JwtOptions();
        if (Encoding.UTF8.GetByteCount(jwt.Key) < JwtOptions.MinKeyBytes)
        {
            throw new InvalidOperationException(
                $"'Jwt:Key' must be configured with at least {JwtOptions.MinKeyBytes} bytes. See README.md.");
        }

        services.AddSingleton(jwt);
        services.AddSingleton<JwtTokenService>();
        services.AddSingleton<AuthCookie>();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
        {
            options.MapInboundClaims = false;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidIssuer = jwt.Issuer,
                ValidAudience = jwt.Audience,
                IssuerSigningKey = jwt.SigningKey,
                ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
                NameClaimType = AuthClaims.Username,
                RoleClaimType = AuthClaims.Role,
                ClockSkew = TimeSpan.FromSeconds(30)
            };
            options.Events = new JwtBearerEvents
            {
                OnMessageReceived = context =>
                {
                    context.Token = context.Request.Cookies[AuthCookie.Name];
                    return Task.CompletedTask;
                },
                OnChallenge = context =>
                {
                    context.HandleResponse();
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    return context.Response.WriteAsJsonAsync(new ErrorResponse("יש להתחבר למערכת"));
                },
                OnForbidden = context =>
                    context.Response.WriteAsJsonAsync(new ErrorResponse("אין לך הרשאה לבצע פעולה זו"))
            };
        });

        // Endpoints without an explicit attribute also require a logged-in user.
        services.AddAuthorizationBuilder()
            .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());

        return services;
    }
}
