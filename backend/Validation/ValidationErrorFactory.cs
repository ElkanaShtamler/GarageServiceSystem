using System.Text.Json;
using GarageService.Api.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace GarageService.Api.Validation;

/// <summary>Turns model validation failures into the API's standard Hebrew error response.</summary>
public static class ValidationErrorFactory
{
    public static IActionResult Create(ActionContext context)
    {
        var modelState = context.ModelState;

        // JSON parsing errors use an empty or "$..." key and carry English framework text, so hide them.
        if (modelState.Keys.Any(key => key.Length == 0 || key.StartsWith('$')))
        {
            return new BadRequestObjectResult(new ErrorResponse("מבנה הבקשה אינו תקין"));
        }

        var errors = modelState
            .Where(entry => entry.Value!.Errors.Count > 0)
            .ToDictionary(
                entry => JsonNamingPolicy.CamelCase.ConvertName(entry.Key),
                entry => entry.Value!.Errors.Select(error => error.ErrorMessage).ToArray());

        return new BadRequestObjectResult(new ErrorResponse("יש לתקן את השדות המסומנים", errors));
    }
}
