using Microsoft.EntityFrameworkCore;

namespace GarageService.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
}
