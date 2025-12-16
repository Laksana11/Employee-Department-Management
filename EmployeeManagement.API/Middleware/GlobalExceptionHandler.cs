using System.Net;
using System.Text.Json;
using Microsoft.Data.SqlClient;

namespace EmployeeManagement.API.Middleware;

public class GlobalExceptionHandler
{
    private readonly RequestDelegate _next;
    private static ILogger<GlobalExceptionHandler> _logger = null!;

    public GlobalExceptionHandler(RequestDelegate next, ILogger<GlobalExceptionHandler> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An unhandled exception occurred");
            await HandleExceptionAsync(context, ex);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";

        if (exception is InvalidOperationException)
        {
            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            
            var badRequestResponse = new
            {
                success = false,
                message = exception.Message
            };

            return context.Response.WriteAsJsonAsync(badRequestResponse);
        }

        if (exception is KeyNotFoundException)
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            return context.Response.WriteAsJsonAsync(new
            {
                success = false,
                message = exception.Message
            });
        }

        if (exception is ArgumentException)
        {
            context.Response.StatusCode = StatusCodes.Status409Conflict;
            return context.Response.WriteAsJsonAsync(new
            {
                success = false,
                message = exception.Message
            });
        }

        if (exception is SqlException sqlEx)
        {
            if (sqlEx.Number == 547) 
            {
                context.Response.StatusCode = StatusCodes.Status409Conflict;
                return context.Response.WriteAsJsonAsync(new
                {
                    success = false,
                    message = "Cannot delete: This record is referenced by other data."
                });
            }
            if (sqlEx.Number == 2601 || sqlEx.Number == 2627) 
            {
                context.Response.StatusCode = StatusCodes.Status409Conflict;
                return context.Response.WriteAsJsonAsync(new
                {
                    success = false,
                    message = "A record with this key already exists."
                });
            }
            if (sqlEx.Number == 50000) 
            {
                context.Response.StatusCode = StatusCodes.Status400BadRequest;
                return context.Response.WriteAsJsonAsync(new
                {
                    success = false,
                    message = sqlEx.Message
                });
            }
        }

        context.Response.StatusCode = StatusCodes.Status500InternalServerError;

        var response = new
        {
            success = false,
            message = "An internal server error occurred"
        };

        return context.Response.WriteAsJsonAsync(response);
    }
}
