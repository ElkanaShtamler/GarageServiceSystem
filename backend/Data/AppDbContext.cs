using GarageService.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace GarageService.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<ServiceRecord> ServiceRecords => Set<ServiceRecord>();

    protected override void ConfigureConventions(ModelConfigurationBuilder builder)
    {
        builder.Properties<DateTime>().HaveConversion<UtcDateTimeConverter>();
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(user =>
        {
            user.HasIndex(u => u.Username).IsUnique();
            user.Property(u => u.Username).HasMaxLength(50);
            user.Property(u => u.PasswordHash).HasMaxLength(100);
            user.Property(u => u.FullName).HasMaxLength(100);
            user.Property(u => u.Role).HasMaxLength(20);
        });

        modelBuilder.Entity<ServiceRecord>(record =>
        {
            record.HasIndex(r => r.LicensePlate);
            record.HasIndex(r => r.CreatedAt);
            record.Property(r => r.LicensePlate).HasMaxLength(8);
            record.Property(r => r.Manufacturer).HasMaxLength(50);
            record.Property(r => r.Model).HasMaxLength(50);
            record.Property(r => r.Color).HasMaxLength(30);
            record.Property(r => r.FuelType).HasMaxLength(30);
            record.Property(r => r.Trim).HasMaxLength(50);
            record.Property(r => r.FaultDescription).HasMaxLength(2000);
            record.Property(r => r.TreatmentDetails).HasMaxLength(2000);

            record.HasOne(r => r.CreatedByUser)
                .WithMany()
                .HasForeignKey(r => r.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
            record.HasOne(r => r.DeletedByUser)
                .WithMany()
                .HasForeignKey(r => r.DeletedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Every query skips soft-deleted records, unless it calls IgnoreQueryFilters().
            record.HasQueryFilter(r => !r.IsDeleted);
        });
    }

    /// <summary>SQLite does not store DateTime.Kind, so mark values as UTC when reading them.</summary>
    private class UtcDateTimeConverter() : ValueConverter<DateTime, DateTime>(
        value => value,
        value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
}
