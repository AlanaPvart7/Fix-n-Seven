using FixnSeven.Application.Features.Enterprises.DTOs;
namespace FixnSeven.Application.Features.Billing.DTOs;

// Metodo de pago guardado: de la tarjeta solo viajan marca y ultimos 4 digitos
public record BillingPaymentMethodDto(
    string Method, string? CardHolder, string? CardBrand, string? CardLast4, int? CardExpMonth, int? CardExpYear);

public record UpdatePaymentMethodRequestDto(
    string Method, string? CardHolder, string? CardBrand, string? CardLast4, int? CardExpMonth, int? CardExpYear);

public record PaySubscriptionRequestDto(string? Reference);

public record ChangePlanRequestDto(Guid PlanId);

public record SubscriptionPaymentResponseDto(
    Guid Id, string Period, string PlanName, decimal AmountUsd, string Method,
    string? CardBrand, string? CardLast4, string? Reference, DateTime PaidAt);

public record BillingSummaryResponseDto(
    PlanResponseDto Plan,
    string Period,              // yyyy-MM del mes actual
    DateOnly DueDate,           // fecha limite del mes actual
    string Status,              // Pagado, Pendiente o Vencido
    decimal AmountDue,          // 0 si ya pago
    DateTime? PaidAt,
    DateOnly NextChargeDate,    // siguiente fecha de cobro
    BillingPaymentMethodDto? PaymentMethod,
    bool CardExpired,
    int UsersUsed,
    int OrdersThisMonth,
    DateTime MemberSince,
    List<SubscriptionPaymentResponseDto> History);
