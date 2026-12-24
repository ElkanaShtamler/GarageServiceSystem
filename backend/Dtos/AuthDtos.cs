using System.ComponentModel.DataAnnotations;

namespace GarageService.Api.Dtos;

public class LoginRequest
{
    [Required(ErrorMessage = "יש להזין שם משתמש")]
    [StringLength(50, ErrorMessage = "שם המשתמש ארוך מדי")]
    public string Username { get; init; } = "";

    [Required(ErrorMessage = "יש להזין סיסמה")]
    [StringLength(100, ErrorMessage = "הסיסמה ארוכה מדי")]
    public string Password { get; init; } = "";
}

public record UserResponse(int Id, string Username, string FullName, string Role);
