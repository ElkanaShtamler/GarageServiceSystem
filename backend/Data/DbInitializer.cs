using GarageService.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GarageService.Api.Data;

/// <summary>Applies migrations and adds the test users and fictional sample data that are missing.</summary>
public static class DbInitializer
{
    private const string TechnicianUsername = "tech";

    public static async Task InitializeAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();

        await db.Database.MigrateAsync();

        // Keep all data in the single garage.db file (no separate WAL file), because the file is committed.
        await db.Database.ExecuteSqlRawAsync("PRAGMA journal_mode=DELETE;");

        if (!await db.Users.AnyAsync())
        {
            await SeedManagerAndRecordsAsync(db, configuration);
        }

        // Checked separately, so that databases created before this user existed get it too.
        if (!await db.Users.AnyAsync(u => u.Username == TechnicianUsername))
        {
            await SeedTechnicianAsync(db, configuration);
        }
    }

    private static async Task SeedTechnicianAsync(AppDbContext db, IConfiguration configuration)
    {
        var password = configuration["Seed:TechnicianPassword"];
        if (string.IsNullOrWhiteSpace(password))
        {
            return; // An optional test user: without a configured password it is not created.
        }

        db.Users.Add(new User
        {
            Username = TechnicianUsername,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            FullName = "טכנאי בדיקה",
            Role = UserRoles.Technician,
            CreatedAt = DateTime.UtcNow
        });
        await db.SaveChangesAsync();
    }

    private static async Task SeedManagerAndRecordsAsync(AppDbContext db, IConfiguration configuration)
    {
        var password = configuration["Seed:AdminPassword"];
        if (string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException(
                "The database is empty and 'Seed:AdminPassword' is not configured. See README.md.");
        }

        var now = DateTime.UtcNow;
        var admin = new User
        {
            Username = "admin",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            FullName = "מנהל המוסך",
            Role = UserRoles.Manager,
            CreatedAt = now.AddDays(-30)
        };

        db.ServiceRecords.AddRange(
            new ServiceRecord
            {
                LicensePlate = "12345678",
                Manufacturer = "טויוטה",
                Model = "קורולה",
                Year = 2020,
                Color = "לבן",
                FuelType = "היברידי",
                Trim = "Sun",
                FaultDescription = "רעש חריקה מהגלגלים הקדמיים בזמן בלימה.",
                TreatmentDetails = "הוחלפו רפידות הבלם הקדמיות, נוקו הקליפרים ובוצעה נסיעת מבחן תקינה.",
                SignatureBase64 = SampleSignature.PngDataUrl,
                CreatedAt = now.AddDays(-12),
                CreatedByUser = admin
            },
            new ServiceRecord
            {
                LicensePlate = "87654321",
                Manufacturer = "יונדאי",
                Model = "איוניק 5",
                Year = 2023,
                Color = "אפור",
                FuelType = "חשמלי",
                Trim = "Elite",
                FaultDescription = "המזגן אינו מקרר ומופיעה התראת מערכת בלוח המחוונים.",
                TreatmentDetails = "אותרה דליפה בצינור המזגן, הוחלף הצינור ובוצע מילוי גז מחדש.",
                SignatureBase64 = SampleSignature.PngDataUrl,
                CreatedAt = now.AddDays(-7),
                CreatedByUser = admin
            },
            new ServiceRecord
            {
                LicensePlate = "1122334",
                Manufacturer = "מאזדה",
                Model = "3",
                Year = 2015,
                Color = "אדום",
                FuelType = "בנזין",
                Trim = "Spirit",
                FaultDescription = "הרכב מתקשה להניע בבוקר ותאורת הלוח נחלשת.",
                TreatmentDetails = "נבדקה מערכת הטעינה, הוחלף המצבר ונוקו קטבי החיבור.",
                SignatureBase64 = SampleSignature.PngDataUrl,
                CreatedAt = now.AddDays(-3),
                CreatedByUser = admin
            },
            new ServiceRecord
            {
                LicensePlate = "11223344",
                Manufacturer = "סקודה",
                Model = "אוקטביה",
                Year = 2019,
                Color = "כחול",
                FuelType = "דיזל",
                Trim = "Ambition",
                FaultDescription = "טיפול תקופתי של 90,000 ק\"מ ונורית שמן דולקת לסירוגין.",
                TreatmentDetails = "הוחלפו שמן מנוע, מסנן שמן ומסנן אוויר. הוחלף חיישן לחץ השמן ואופסה התראת הטיפול.",
                SignatureBase64 = SampleSignature.PngDataUrl,
                CreatedAt = now.AddDays(-1),
                CreatedByUser = admin
            });

        await db.SaveChangesAsync();
    }
}
