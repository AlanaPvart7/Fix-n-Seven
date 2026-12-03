using FixnSeven.Domain.Common;
namespace FixnSeven.Domain.Entities;

public static class BillingMethods
{
    public const string Card = "Tarjeta";
    public const string Transfer = "Transferencia";
    public static readonly string[] All = { Card, Transfer };
}

// Pago de la mensualidad del SaaS (lo que el taller le paga a Fix n' Seven).
// Modo demostracion: no hay pasarela real. De la tarjeta solo se guardan la marca y los
// ultimos 4 digitos, NUNCA el numero completo ni el CVV.
public class SubscriptionPayment : TenantEntity
{
    public Guid PlanId { get; set; }
    public string PlanName { get; set; } = string.Empty;   // foto del plan al pagar
    public DateOnly Period { get; set; }                    // primer dia del mes pagado
    public decimal AmountUsd { get; set; }
    public string Method { get; set; } = BillingMethods.Card;
    public string? CardBrand { get; set; }
    public string? CardLast4 { get; set; }
    public string? Reference { get; set; }                  // numero de transferencia
    public DateTime PaidAt { get; set; } = DateTime.UtcNow;
}
