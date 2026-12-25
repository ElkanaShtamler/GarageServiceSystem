namespace GarageService.Api.Auth;

/// <summary>Writes and clears the HttpOnly cookie that carries the JWT.</summary>
public class AuthCookie(IWebHostEnvironment environment, IConfiguration configuration)
{
    public const string Name = "garage_auth";

    // Only for a deployment where the frontend and the API are on different sites.
    private readonly bool crossSite = configuration.GetValue<bool>("Auth:UseCrossSiteCookies");

    public void Set(HttpContext context, string token, DateTime expiresAt) =>
        context.Response.Cookies.Append(Name, token, BuildOptions(context, expiresAt));

    public void Clear(HttpContext context) =>
        context.Response.Cookies.Delete(Name, BuildOptions(context, expiresAt: null));

    private CookieOptions BuildOptions(HttpContext context, DateTime? expiresAt)
    {
        var options = new CookieOptions
        {
            HttpOnly = true,
            SameSite = crossSite ? SameSiteMode.None : SameSiteMode.Lax,
            // Plain HTTP is accepted only in local development. Browsers require Secure with SameSite=None.
            Secure = crossSite || context.Request.IsHttps || !environment.IsDevelopment(),
            Expires = expiresAt,
            Path = "/"
        };
        if (crossSite)
        {
            // Lets browsers that block ordinary third-party cookies keep this one for our frontend only.
            options.Extensions.Add("Partitioned");
        }

        return options;
    }
}
