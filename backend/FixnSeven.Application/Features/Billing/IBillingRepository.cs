using FixnSeven.Domain.Entities;
namespace FixnSeven.Application.Features.Billing;

// Todas las consultas de pagos van filtradas por la empresa del token (Query Filter)
public interface IBillingRepository
{
    Task<Enterprise?> GetEnterpriseAsync(Guid enterpriseId);   // con seguimiento, para editar
    Task<Plan?> GetPlanAsync(Guid planId);
    Task<SubscriptionPayment?> GetPaymentForPeriodAsync(DateOnly period);
    Task<List<SubscriptionPayment>> GetHistoryAsync(int take);
    Task<int> CountUsersAsync();
    Task<int> CountOrdersSinceAsync(DateTime sinceUtc);
    Task AddPaymentAsync(SubscriptionPayment payment);
    Task SaveChangesAsync();
}
