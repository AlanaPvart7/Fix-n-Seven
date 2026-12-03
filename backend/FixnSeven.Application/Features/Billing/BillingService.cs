using FixnSeven.Application.Common;
using FixnSeven.Application.Common.Interfaces;
using FixnSeven.Application.Features.Billing.DTOs;
using FixnSeven.Application.Features.Enterprises.DTOs;
using FixnSeven.Domain.Entities;
namespace FixnSeven.Application.Features.Billing;

// Mensualidad del SaaS. Modo demostracion: "Pagar" solo REGISTRA el pago, no cobra a ninguna tarjeta.
// Ciclo: un cobro por mes calendario (hora de Honduras), con fecha limite el dia 10.
public class BillingService
{
    public const int DueDay = 10;
    public const string StatusPaid = "Pagado";
    public const string StatusPending = "Pendiente";
    public const string StatusOverdue = "Vencido";
    private static readonly TimeSpan HondurasOffset = TimeSpan.FromHours(-6);

    private readonly IBillingRepository _repository;
    private readonly ICurrentTenant _tenant;

    public BillingService(IBillingRepository repository, ICurrentTenant tenant)
    {
        _repository = repository;
        _tenant = tenant;
    }

    private Guid EnterpriseId => _tenant.EnterpriseId ?? throw new InvalidOperationException("No hay EnterpriseId en el token.");
    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow + HondurasOffset);
    private static DateOnly PeriodOf(DateOnly day) => new(day.Year, day.Month, 1);
    private static DateOnly DueDateOf(DateOnly period) => period.AddDays(DueDay - 1);

    public static bool IsCardExpired(int? month, int? year, DateOnly today) =>
        month is not null && year is not null && (year < today.Year || (year == today.Year && month < today.Month));

    private static SubscriptionPaymentResponseDto ToPaymentDto(SubscriptionPayment p) =>
        new(p.Id, p.Period.ToString("yyyy-MM"), p.PlanName, p.AmountUsd, p.Method, p.CardBrand, p.CardLast4, p.Reference, p.PaidAt);

    private static PlanResponseDto ToPlanDto(Plan p) => new(p.Id, p.Name, p.MonthlyPriceUsd, p.MaxUsers, p.MaxMonthlyOrders);

    private static DateTime UtcMonthStart()
    {
        var now = DateTime.UtcNow;   // igual que el limite de ordenes en OrderService
        return new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
    }

    public async Task<BillingSummaryResponseDto?> GetSummaryAsync()
    {
        var enterprise = await _repository.GetEnterpriseAsync(EnterpriseId);
        if (enterprise is null) return null;
        var plan = await _repository.GetPlanAsync(enterprise.PlanId);
        if (plan is null) return null;

        var today = Today;
        var period = PeriodOf(today);
        var due = DueDateOf(period);
        var paid = await _repository.GetPaymentForPeriodAsync(period);
        var status = paid is not null ? StatusPaid : today <= due ? StatusPending : StatusOverdue;

        var method = enterprise.BillingMethod is null ? null : new BillingPaymentMethodDto(
            enterprise.BillingMethod, enterprise.CardHolder, enterprise.CardBrand, enterprise.CardLast4,
            enterprise.CardExpMonth, enterprise.CardExpYear);

        var history = await _repository.GetHistoryAsync(12);
        return new BillingSummaryResponseDto(
            ToPlanDto(plan),
            period.ToString("yyyy-MM"),
            due,
            status,
            paid is null ? plan.MonthlyPriceUsd : 0,
            paid?.PaidAt,
            paid is null ? due : DueDateOf(period.AddMonths(1)),
            method,
            IsCardExpired(enterprise.CardExpMonth, enterprise.CardExpYear, today),
            await _repository.CountUsersAsync(),
            await _repository.CountOrdersSinceAsync(UtcMonthStart()),
            enterprise.CreatedAt,
            history.Select(ToPaymentDto).ToList());
    }

    public async Task<ServiceResult<bool>> UpdatePaymentMethodAsync(UpdatePaymentMethodRequestDto request)
    {
        var enterprise = await _repository.GetEnterpriseAsync(EnterpriseId);
        if (enterprise is null) return ServiceResult<bool>.Fail(404, "La empresa no existe.");

        enterprise.BillingMethod = request.Method;
        if (request.Method == BillingMethods.Card)
        {
            enterprise.CardHolder = request.CardHolder!.Trim();
            enterprise.CardBrand = request.CardBrand!.Trim();
            enterprise.CardLast4 = request.CardLast4!.Trim();
            enterprise.CardExpMonth = request.CardExpMonth;
            enterprise.CardExpYear = request.CardExpYear;
        }
        else
        {
            enterprise.CardHolder = null;
            enterprise.CardBrand = null;
            enterprise.CardLast4 = null;
            enterprise.CardExpMonth = null;
            enterprise.CardExpYear = null;
        }
        await _repository.SaveChangesAsync();
        return ServiceResult<bool>.Ok(true, 204);
    }

    public async Task<ServiceResult<SubscriptionPaymentResponseDto>> PayCurrentMonthAsync(PaySubscriptionRequestDto request)
    {
        var enterprise = await _repository.GetEnterpriseAsync(EnterpriseId);
        if (enterprise is null) return ServiceResult<SubscriptionPaymentResponseDto>.Fail(404, "La empresa no existe.");
        var plan = await _repository.GetPlanAsync(enterprise.PlanId);
        if (plan is null) return ServiceResult<SubscriptionPaymentResponseDto>.Fail(404, "El plan no existe.");

        var today = Today;
        var period = PeriodOf(today);
        if (await _repository.GetPaymentForPeriodAsync(period) is not null)
            return ServiceResult<SubscriptionPaymentResponseDto>.Fail(409, "La mensualidad de este mes ya está pagada.");
        if (enterprise.BillingMethod is null)
            return ServiceResult<SubscriptionPaymentResponseDto>.Fail(400, "Primero agregue un método de pago.");
        if (enterprise.BillingMethod == BillingMethods.Card && IsCardExpired(enterprise.CardExpMonth, enterprise.CardExpYear, today))
            return ServiceResult<SubscriptionPaymentResponseDto>.Fail(400, "Su tarjeta está vencida. Actualice el método de pago.");
        var reference = string.IsNullOrWhiteSpace(request.Reference) ? null : request.Reference.Trim();
        if (enterprise.BillingMethod == BillingMethods.Transfer && reference is null)
            return ServiceResult<SubscriptionPaymentResponseDto>.Fail(400, "Escriba el número de la transferencia.");

        var payment = new SubscriptionPayment
        {
            PlanId = plan.Id,
            PlanName = plan.Name,
            Period = period,
            AmountUsd = plan.MonthlyPriceUsd,
            Method = enterprise.BillingMethod,
            CardBrand = enterprise.BillingMethod == BillingMethods.Card ? enterprise.CardBrand : null,
            CardLast4 = enterprise.BillingMethod == BillingMethods.Card ? enterprise.CardLast4 : null,
            Reference = enterprise.BillingMethod == BillingMethods.Transfer ? reference : null
            // EnterpriseId: lo asigna SaveChanges desde el token
        };
        await _repository.AddPaymentAsync(payment);
        return ServiceResult<SubscriptionPaymentResponseDto>.Ok(ToPaymentDto(payment), 201);
    }

    public async Task<ServiceResult<bool>> ChangePlanAsync(ChangePlanRequestDto request)
    {
        var enterprise = await _repository.GetEnterpriseAsync(EnterpriseId);
        if (enterprise is null) return ServiceResult<bool>.Fail(404, "La empresa no existe.");
        if (enterprise.PlanId == request.PlanId) return ServiceResult<bool>.Fail(400, "Ya tiene ese plan.");
        var plan = await _repository.GetPlanAsync(request.PlanId);
        if (plan is null) return ServiceResult<bool>.Fail(404, "El plan no existe.");

        // No se puede bajar a un plan que no alcanza para lo que ya usan
        var users = await _repository.CountUsersAsync();
        if (plan.MaxUsers is not null && users > plan.MaxUsers)
            return ServiceResult<bool>.Fail(409,
                $"El plan {plan.Name} permite {plan.MaxUsers} usuarios y ustedes tienen {users}. Elimine usuarios o elija otro plan.");
        var orders = await _repository.CountOrdersSinceAsync(UtcMonthStart());
        if (plan.MaxMonthlyOrders is not null && orders > plan.MaxMonthlyOrders)
            return ServiceResult<bool>.Fail(409,
                $"El plan {plan.Name} permite {plan.MaxMonthlyOrders} órdenes al mes y este mes llevan {orders}.");

        enterprise.PlanId = plan.Id;
        await _repository.SaveChangesAsync();
        return ServiceResult<bool>.Ok(true, 204);
    }
}
