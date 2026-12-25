using GarageService.Api.Auth;
using GarageService.Api.Data;
using GarageService.Api.Middleware;
using GarageService.Api.Services;
using GarageService.Api.Validation;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is not configured.");
// Browsers send the origin without a trailing slash, so one in the setting would never match.
var frontendOrigin = builder.Configuration["Cors:FrontendOrigin"]?.TrimEnd('/')
    ?? throw new InvalidOperationException("'Cors:FrontendOrigin' is not configured.");

builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlite(connectionString));
builder.Services.AddCookieJwtAuthentication(builder.Configuration);
builder.Services.AddLoginRateLimiter();
builder.Services.AddVehicleLookup(builder.Configuration);
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins(frontendOrigin)
    .WithMethods("GET", "POST", "DELETE")
    .WithHeaders("Content-Type")
    .AllowCredentials()));
builder.Services.AddControllers().ConfigureApiBehaviorOptions(options =>
    options.InvalidModelStateResponseFactory = ValidationErrorFactory.Create);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

await DbInitializer.InitializeAsync(app.Services);

app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
