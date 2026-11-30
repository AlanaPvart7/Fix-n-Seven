using System.Text;
using DotNetEnv;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using FixnSeven.API.Middleware;
using FixnSeven.API.Security;
using FixnSeven.Application.Common.Interfaces;
using FixnSeven.Infrastructure;
using FixnSeven.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using FixnSeven.Application;

// En local lee FixnSeven.API/.env; en Docker/Render no hay .env: las variables vienen del contenedor
try { Env.Load(); } catch (FileNotFoundException) { /* sin .env: se usan las variables del entorno */ }

var builder = WebApplication.CreateBuilder(args);

var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__PostgresConnection")
    ?? throw new InvalidOperationException("Falta la cadena de conexión en el .env");

builder.Services.AddApplication();
var storagePath = builder.Configuration["Storage:Path"]
    ?? Path.Combine(builder.Environment.ContentRootPath, "storage");
builder.Services.AddInfrastructure(connectionString, storagePath);   // base de datos + repositorios + archivos
// JWT: valida el token que manda el frontend en cada peticion
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Falta Jwt__Key en el .env");
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "FixnSeven";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtIssuer,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });
builder.Services.AddAuthorization();
builder.Services.AddSingleton<ITokenService, JwtTokenService>();

// Tenant actual: lee enterprise_id del token en cada peticion
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentTenant, JwtCurrentTenant>();

// CORS (clase 15): origenes permitidos desde el .env, con soporte de comodin de subdominio
var corsAllowedOrigins = Environment.GetEnvironmentVariable("CORS_ALLOWED_ORIGINS")
    ?? throw new InvalidOperationException("Falta CORS_ALLOWED_ORIGINS en el .env");
builder.Services.AddCors(options =>
{
    options.AddPolicy("PoliticaCorsFixnSeven", policy =>
    {
        var origenes = corsAllowedOrigins.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        policy.WithOrigins(origenes)
              .SetIsOriginAllowedToAllowWildcardSubdomains()
              .AllowAnyHeader()                              // Content-Type y Authorization: Bearer
              .AllowAnyMethod()
              .WithExposedHeaders("Content-Disposition");    // para leer el nombre del PDF
    });
});

builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

// Docker: aplica las migraciones pendientes al arrancar (Database__MigrateOnStartup=true en el compose).
// Reintenta unos segundos por si PostgreSQL todavia esta iniciando.
if (app.Configuration.GetValue<bool>("Database:MigrateOnStartup"))
{
    for (var intento = 1; ; intento++)
    {
        try
        {
            using var scope = app.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<FixnSevenDbContext>();
            await db.Database.MigrateAsync();
            app.Logger.LogInformation("Migraciones aplicadas.");
            break;
        }
        catch (Exception ex) when (intento < 10)
        {
            app.Logger.LogWarning("La base de datos no responde (intento {Intento}/10): {Mensaje}", intento, ex.Message);
            await Task.Delay(TimeSpan.FromSeconds(3));
        }
    }
}

app.UseMiddleware<ExceptionMiddleware>();   // primero: atrapa los errores de todo lo que sigue

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();               // genera el contrato JSON de la API
    app.MapScalarApiReference();    // interfaz visual en /scalar/v1
}

app.UseCors("PoliticaCorsFixnSeven");   // antes de la autenticacion y de MapControllers
app.UseAuthentication();   // 1. quien eres (lee el token)
app.UseAuthorization();    // 2. que puedes hacer (roles)

app.MapControllers();

// Health check para Render (y para verificar el despliegue): no toca la base de datos
app.MapGet("/health", () => Results.Ok(new { status = "ok", time = DateTime.UtcNow })).AllowAnonymous();

app.Run();