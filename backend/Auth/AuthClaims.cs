using System.Security.Claims;

namespace GarageService.Api.Auth;

public static class AuthClaims
{
    public const string UserId = "sub";
    public const string Username = "name";
    public const string Role = "role";

    public static int GetUserId(this ClaimsPrincipal principal) =>
        int.Parse(principal.FindFirstValue(UserId)!);
}
