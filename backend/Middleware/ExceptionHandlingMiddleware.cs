using GarageService.Api.Dtos;

namespace GarageService.Api.Middleware;

/// <summary>Logs unhandled exceptions on the server and returns a safe Hebrew message to the client.</summary>
public class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            // The client disconnected, so there is nobody to answer.
        }
        catch (BadHttpRequestException exception) when (!context.Response.HasStarted)
        {
            logger.LogWarning(exception, "Bad request to {Path}", context.Request.Path);
            var message = exception.StatusCode == StatusCodes.Status413PayloadTooLarge
                ? "הבקשה גדולה מדי"
                : "הבקשה אינה תקינה";
            await WriteErrorAsync(context, exception.StatusCode, message);
        }
        catch (Exception exception) when (!context.Response.HasStarted)
        {
            logger.LogError(exception, "Unhandled exception for {Method} {Path}",
                context.Request.Method, context.Request.Path);
            await WriteErrorAsync(context, StatusCodes.Status500InternalServerError,
                "אירעה שגיאה בשרת. יש לנסות שוב מאוחר יותר");
        }
    }

    private static Task WriteErrorAsync(HttpContext context, int statusCode, string message)
    {
        context.Response.Clear();
        context.Response.StatusCode = statusCode;
        return context.Response.WriteAsJsonAsync(new ErrorResponse(message));
    }
}
