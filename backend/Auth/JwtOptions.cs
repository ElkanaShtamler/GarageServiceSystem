using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace GarageService.Api.Auth;

public class JwtOptions
{
    public const string SectionName = "Jwt";
    public const int MinKeyBytes = 32;

    public string Key { get; init; } = "";
    public string Issuer { get; init; } = "";
    public string Audience { get; init; } = "";
    public int ExpiresMinutes { get; init; }

    public SymmetricSecurityKey SigningKey => new(Encoding.UTF8.GetBytes(Key));
}
