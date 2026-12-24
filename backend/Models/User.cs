namespace GarageService.Api.Models;

public class User
{
    public int Id { get; set; }
    public required string Username { get; set; }
    public required string PasswordHash { get; set; }
    public required string FullName { get; set; }
    public required string Role { get; set; }
    public DateTime CreatedAt { get; set; }
}

public static class UserRoles
{
    public const string Manager = "Manager";
    public const string Technician = "Technician";
}
