namespace GarageService.Api.Dtos;

/// <summary>The single error shape returned by the API. Messages are in Hebrew.</summary>
public record ErrorResponse(string Message, IDictionary<string, string[]>? Errors = null);
