namespace GarageService.Api.Auth;

/// <summary>Writes and clears the HttpOnly cookie that carries the JWT.</summary>
public class AuthCookie(IWebHostEnvironment environment)
{
    public const string Name = "garage_auth";

    public void Set(HttpContext context, string token, DateTime expiresAt) =>
        context.Response.Cookies.Append(Name, token, BuildOptions(context, expiresAt));

    public void Clear(HttpContext context) =>
        context.Response.Cookies.Delete(Name, BuildOptions(context, expiresAt: null));

    private CookieOptions BuildOptions(HttpContext context, DateTime? expiresAt) => new()
    {
        HttpOnly = true,
        SameSite = SameSiteMode.Lax,
        // Plain HTTP is accepted only in local development.
        Secure = context.Request.IsHttps || !environment.IsDevelopment(),
        Expires = expiresAt,
        Path = "/"
    };
}
