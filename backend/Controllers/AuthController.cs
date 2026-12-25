using GarageService.Api.Auth;
using GarageService.Api.Data;
using GarageService.Api.Dtos;
using GarageService.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace GarageService.Api.Controllers;

[ApiController]
[Route("api/auth")]
[Authorize]
public class AuthController(AppDbContext db, JwtTokenService tokens, AuthCookie cookie) : ControllerBase
{
    // Verified when the username does not exist, so response time does not reveal which usernames are real.
    private static readonly string DummyHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString());

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(LoginRateLimit.PolicyName)]
    public async Task<ActionResult<UserResponse>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var user = await db.Users.AsNoTracking()
            .SingleOrDefaultAsync(u => u.Username == request.Username, cancellationToken);

        var passwordMatches = BCrypt.Net.BCrypt.Verify(request.Password, user?.PasswordHash ?? DummyHash);
        if (user is null || !passwordMatches)
        {
            return Unauthorized(new ErrorResponse("שם המשתמש או הסיסמה שגויים"));
        }

        var (token, expiresAt) = tokens.CreateToken(user);
        cookie.Set(HttpContext, token, expiresAt);
        return ToResponse(user);
    }

    [HttpPost("logout")]
    [AllowAnonymous] // A user whose token has expired can still clear the cookie.
    public IActionResult Logout()
    {
        cookie.Clear(HttpContext);
        return NoContent();
    }

    [HttpGet("me")]
    public async Task<ActionResult<UserResponse>> Me(CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        var user = await db.Users.AsNoTracking().SingleOrDefaultAsync(u => u.Id == userId, cancellationToken);
        return user is null ? Unauthorized(new ErrorResponse("יש להתחבר למערכת")) : ToResponse(user);
    }

    private static UserResponse ToResponse(User user) => new(user.Id, user.Username, user.FullName, user.Role);
}
