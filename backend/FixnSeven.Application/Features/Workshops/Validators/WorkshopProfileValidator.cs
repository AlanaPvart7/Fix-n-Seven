using FluentValidation;
using FixnSeven.Application.Features.Workshops.DTOs;
namespace FixnSeven.Application.Features.Workshops.Validators;

public class WorkshopProfileValidator : AbstractValidator<WorkshopProfileDto>
{
    public WorkshopProfileValidator()
    {
        RuleFor(x => x.Description).MaximumLength(500).WithMessage("La descripción admite hasta 500 caracteres.");
        RuleFor(x => x.City).MaximumLength(80).WithMessage("La ciudad admite hasta 80 caracteres.");
        RuleFor(x => x.Address).MaximumLength(200).WithMessage("La dirección admite hasta 200 caracteres.");
        RuleFor(x => x.Phone).MaximumLength(20).WithMessage("El teléfono admite hasta 20 caracteres.");
        RuleFor(x => x.WhatsApp)
            .MaximumLength(20).WithMessage("El WhatsApp admite hasta 20 caracteres.")
            .Matches(@"^\+?[0-9 \-]{8,20}$").When(x => !string.IsNullOrWhiteSpace(x.WhatsApp))
            .WithMessage("El WhatsApp solo lleva números (puede empezar con + y el código de país).");
        RuleFor(x => x.OpeningHours).MaximumLength(120).WithMessage("El horario admite hasta 120 caracteres.");

        RuleFor(x => x.Latitude).InclusiveBetween(-90, 90).When(x => x.Latitude is not null)
            .WithMessage("La latitud debe estar entre -90 y 90.");
        RuleFor(x => x.Longitude).InclusiveBetween(-180, 180).When(x => x.Longitude is not null)
            .WithMessage("La longitud debe estar entre -180 y 180.");
        RuleFor(x => x.Latitude)
            .Must((x, lat) => (lat is null) == (x.Longitude is null))
            .WithMessage("Marque la ubicación en el mapa (latitud y longitud van juntas).");

        // Para aparecer en el catalogo el perfil debe estar completo
        When(x => x.IsListed, () =>
        {
            RuleFor(x => x.City).NotEmpty().WithMessage("Para aparecer en el catálogo indique la ciudad.");
            RuleFor(x => x.Address).NotEmpty().WithMessage("Para aparecer en el catálogo indique la dirección.");
            RuleFor(x => x.Phone).NotEmpty().WithMessage("Para aparecer en el catálogo indique un teléfono.");
            RuleFor(x => x.Latitude).NotNull().WithMessage("Para aparecer en el catálogo marque la ubicación en el mapa.");
        });
    }
}
