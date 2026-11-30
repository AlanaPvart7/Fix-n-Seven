namespace FixnSeven.Application.Features.Workshops.DTOs;

// Catalogo publico (sin cuenta): solo talleres con IsListed = true. Nunca datos internos.
public record PublicWorkshopResponseDto(
    Guid Id,
    string Name,
    string EnterpriseTypeCode,
    string EnterpriseType,
    string? Description,
    string City,
    string Address,
    string Phone,
    string? WhatsApp,
    string? OpeningHours,
    double Latitude,
    double Longitude,
    int ActiveCertificates,    // certificados vigentes hoy (se calcula)
    int TotalCertificates      // emitidos en total, incluidos vencidos y revocados
);

// Detalle de un taller: lo mismo + que tipos de equipo atiende
public record PublicWorkshopDetailResponseDto(
    PublicWorkshopResponseDto Workshop,
    List<string> Categories
);
