namespace FixnSeven.Application.Features.Workshops.DTOs;

// Perfil publico que edita el Admin en "Mi empresa" (GET y PUT /api/enterprises/me/profile)
public record WorkshopProfileDto(
    string? Description,
    string? City,
    string? Address,
    string? Phone,
    string? WhatsApp,
    string? OpeningHours,
    double? Latitude,
    double? Longitude,
    bool IsListed          // aparecer en el catalogo publico de talleres
);
