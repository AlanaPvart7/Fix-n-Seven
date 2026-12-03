using Microsoft.EntityFrameworkCore;
using FixnSeven.Application.Features.Billing;
using FixnSeven.Domain.Entities;
using FixnSeven.Infrastructure.Data;
namespace FixnSeven.Infrastructure.Repositories;

public class BillingRepository : IBillingRepository
{
    private readonly FixnSevenDbContext _context;
    public BillingRepository(FixnSevenDbContext context) => _context = context;

    public Task<Enterprise?> GetEnterpriseAsync(Guid enterpriseId) =>
        _context.Enterprises.FirstOrDefaultAsync(e => e.Id == enterpriseId);

    public Task<Plan?> GetPlanAsync(Guid planId) =>
        _context.Plans.AsNoTracking().FirstOrDefaultAsync(p => p.Id == planId);

    public Task<SubscriptionPayment?> GetPaymentForPeriodAsync(DateOnly period) =>
        _context.SubscriptionPayments.AsNoTracking().FirstOrDefaultAsync(p => p.Period == period);

    public Task<List<SubscriptionPayment>> GetHistoryAsync(int take) =>
        _context.SubscriptionPayments.AsNoTracking()
            .OrderByDescending(p => p.Period)
            .Take(take)
            .ToListAsync();

    public Task<int> CountUsersAsync() => _context.Employees.CountAsync();

    public Task<int> CountOrdersSinceAsync(DateTime sinceUtc) =>
        _context.ServiceOrders.CountAsync(o => o.CreatedAt >= sinceUtc);

    public async Task AddPaymentAsync(SubscriptionPayment payment)
    {
        _context.SubscriptionPayments.Add(payment);
        await _context.SaveChangesAsync();
    }

    public Task SaveChangesAsync() => _context.SaveChangesAsync();
}
