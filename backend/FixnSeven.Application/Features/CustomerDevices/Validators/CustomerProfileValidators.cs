using FluentValidation;
using FixnSeven.Application.Features.CustomerDevices.DTOs;
namespace FixnSeven.Application.Features.CustomerDevices.Validators;

public class UpdateCustomerProfileValidator : AbstractValidator<UpdateCustomerProfileRequestDto>
{
    public UpdateCustomerProfileValidator()
    {
        RuleFor(x => x.FullName).Cascade(CascadeMode.Stop)
            .NotEmpty().WithMessage("El nombre es obligatorio.")
            .MaximumLength(120).WithMessage("El nombre admite hasta 120 caracteres.");
        RuleFor(x => x.Phone).MaximumLength(30).WithMessage("El teléfono admite hasta 30 caracteres.");
    }
}

public class ChangeCustomerPasswordValidator : AbstractValidator<ChangeCustomerPasswordRequestDto>
{
    public ChangeCustomerPasswordValidator()
    {
        RuleFor(x => x.CurrentPassword).NotEmpty().WithMessage("Escriba su contraseña actual.");
        // Mismas reglas que al registrarse
        RuleFor(x => x.NewPassword).Cascade(CascadeMode.Stop)
            .NotEmpty().WithMessage("La contraseña nueva es obligatoria.")
            .MinimumLength(8).WithMessage("La contraseña debe tener al menos 8 caracteres.")
            .Matches("[A-Z]").WithMessage("La contraseña debe tener al menos una mayúscula.")
            .Matches("[0-9]").WithMessage("La contraseña debe tener al menos un número.")
            .NotEqual(x => x.CurrentPassword).WithMessage("La contraseña nueva debe ser distinta a la actual.");
    }
}
