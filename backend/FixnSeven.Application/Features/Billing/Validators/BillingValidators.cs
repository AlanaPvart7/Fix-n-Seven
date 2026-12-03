using FluentValidation;
using FixnSeven.Application.Features.Billing.DTOs;
using FixnSeven.Domain.Entities;
namespace FixnSeven.Application.Features.Billing.Validators;

public class UpdatePaymentMethodValidator : AbstractValidator<UpdatePaymentMethodRequestDto>
{
    public static readonly string[] Brands = { "Visa", "Mastercard", "American Express", "Otra" };

    public UpdatePaymentMethodValidator()
    {
        RuleFor(x => x.Method)
            .Must(m => BillingMethods.All.Contains(m)).WithMessage("Elija tarjeta o transferencia.");

        When(x => x.Method == BillingMethods.Card, () =>
        {
            RuleFor(x => x.CardHolder).Cascade(CascadeMode.Stop)
                .NotEmpty().WithMessage("Escriba el nombre que aparece en la tarjeta.")
                .MaximumLength(120).WithMessage("El nombre admite hasta 120 caracteres.");
            RuleFor(x => x.CardBrand)
                .Must(b => b is not null && Brands.Contains(b)).WithMessage("La marca de la tarjeta no es válida.");
            // Nunca se recibe el numero completo: solo los ultimos 4 digitos
            RuleFor(x => x.CardLast4)
                .Matches("^[0-9]{4}$").WithMessage("Faltan los últimos 4 dígitos de la tarjeta.")
                .NotNull().WithMessage("Faltan los últimos 4 dígitos de la tarjeta.");
            RuleFor(x => x.CardExpMonth)
                .NotNull().WithMessage("Indique el mes de vencimiento.")
                .InclusiveBetween(1, 12).WithMessage("El mes de vencimiento va de 1 a 12.");
            RuleFor(x => x.CardExpYear)
                .NotNull().WithMessage("Indique el año de vencimiento.")
                .InclusiveBetween(2000, 2100).WithMessage("El año de vencimiento no es válido.");
            RuleFor(x => x)
                .Must(x => !BillingService.IsCardExpired(x.CardExpMonth, x.CardExpYear,
                    DateOnly.FromDateTime(DateTime.UtcNow.AddHours(-6))))
                .OverridePropertyName("CardExpYear")
                .WithMessage("La tarjeta ya está vencida.");
        });
    }
}

public class PaySubscriptionValidator : AbstractValidator<PaySubscriptionRequestDto>
{
    public PaySubscriptionValidator()
    {
        RuleFor(x => x.Reference).MaximumLength(60).WithMessage("La referencia admite hasta 60 caracteres.");
    }
}

public class ChangePlanValidator : AbstractValidator<ChangePlanRequestDto>
{
    public ChangePlanValidator()
    {
        RuleFor(x => x.PlanId).NotEmpty().WithMessage("Elija un plan.");
    }
}
