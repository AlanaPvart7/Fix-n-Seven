using FixnSeven.Application.Features.Billing;
using FixnSeven.Application.Features.Workshops;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using FixnSeven.Application.Common.Interfaces;
using FixnSeven.Application.Features.Auth;
using FixnSeven.Application.Features.Certificates;
using FixnSeven.Application.Features.Customers;
using FixnSeven.Application.Features.Employees;
using FixnSeven.Application.Features.Equipment;
using FixnSeven.Application.Features.Orders;
using FixnSeven.Application.Features.Orders.Pdf;
using FixnSeven.Application.Features.Reminders;
using FixnSeven.Application.Features.Settings;
using FixnSeven.Application.Features.Income;
using FixnSeven.Application.Features.Reports;
using FixnSeven.Application.Features.CustomerDevices;
using FixnSeven.Application.Features.Enterprises;
using FixnSeven.Infrastructure.Data;
using FixnSeven.Infrastructure.Pdf;
using FixnSeven.Infrastructure.Storage;
using FixnSeven.Infrastructure.Repositories;
using FixnSeven.Infrastructure.Security;

namespace FixnSeven.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connectionString,
        string storagePath = "storage")
    {
        // 1. Conexión a PostgreSQL
        services.AddDbContext<FixnSevenDbContext>(options => options.UseNpgsql(connectionString));

        // 2. "Cuando alguien pida ICustomerRepository, entrégale CustomerRepository"
        services.AddScoped<ICustomerRepository, CustomerRepository>();
        services.AddScoped<IAuthRepository, AuthRepository>();
        services.AddScoped<ICatalogRepository, CatalogRepository>();
        services.AddScoped<IEmployeeRepository, EmployeeRepository>();
        services.AddScoped<IEquipmentRepository, EquipmentRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<ICertificateRepository, CertificateRepository>();
        services.AddScoped<IReminderRepository, ReminderRepository>();
        services.AddScoped<IPaymentRepository, PaymentRepository>();
        services.AddScoped<ISettingsRepository, SettingsRepository>();
        services.AddScoped<IIncomeRepository, IncomeRepository>();
        services.AddScoped<IReportRepository, ReportRepository>();
        services.AddScoped<ICustomerAccountRepository, CustomerAccountRepository>();
        services.AddScoped<IWorkshopRepository, WorkshopRepository>();
        services.AddScoped<IBillingRepository, BillingRepository>();

        // Archivos de prueba de los reportes: carpeta privada (no se sirve por URL)
        services.AddSingleton<IFileStorage>(new LocalFileStorage(storagePath));

        // PDF de la orden (QuestPDF + QRCoder)
        services.AddSingleton<IOrderPdfGenerator, QuestOrderPdfGenerator>();
        services.AddSingleton<IQrCodeGenerator, QrCodeGenerator>();   // QR del certificado para compartir

        // 3. Seguridad: contrasenas con BCrypt
        services.AddSingleton<IPasswordHasher, BCryptPasswordHasher>();

        return services;
    }
}