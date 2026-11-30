using FixnSeven.Domain.Common;
namespace FixnSeven.Domain.Entities;

public class Enterprise : BaseEntity   // el inquilino: NO lleva EnterpriseId
{
    public Guid EnterpriseTypeId { get; set; }
    public Guid PlanId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? LogoUrl { get; set; }
    public int CertificateValidityDays { get; set; } = 30;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Perfil publico para el catalogo de talleres. Solo se muestra si IsListed = true
    public string? Description { get; set; }
    public string? City { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? WhatsApp { get; set; }
    public string? OpeningHours { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public bool IsListed { get; set; }
}