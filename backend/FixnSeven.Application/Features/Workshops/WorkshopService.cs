using FixnSeven.Application.Common;
using FixnSeven.Application.Common.Interfaces;
using FixnSeven.Application.Features.Workshops.DTOs;
namespace FixnSeven.Application.Features.Workshops;

// Catalogo de talleres: el Admin edita su perfil publico y cualquiera lo consulta sin cuenta
public class WorkshopService
{
    private readonly IWorkshopRepository _repository;
    private readonly ICurrentTenant _tenant;

    public WorkshopService(IWorkshopRepository repository, ICurrentTenant tenant)
    {
        _repository = repository;
        _tenant = tenant;
    }

    private Guid EnterpriseId => _tenant.EnterpriseId ?? throw new InvalidOperationException("No hay EnterpriseId en el token.");

    public Task<WorkshopProfileDto?> GetMyProfileAsync() => _repository.GetProfileAsync(EnterpriseId);

    public async Task<ServiceResult<bool>> UpdateMyProfileAsync(WorkshopProfileDto request)
    {
        static string? Clean(string? v) => string.IsNullOrWhiteSpace(v) ? null : v.Trim();
        var clean = request with
        {
            Description = Clean(request.Description),
            City = Clean(request.City),
            Address = Clean(request.Address),
            Phone = Clean(request.Phone),
            WhatsApp = Clean(request.WhatsApp),
            OpeningHours = Clean(request.OpeningHours),
            // 6 decimales = ~10 cm, suficiente para un local
            Latitude = request.Latitude is null ? null : Math.Round(request.Latitude.Value, 6),
            Longitude = request.Longitude is null ? null : Math.Round(request.Longitude.Value, 6),
        };
        return await _repository.UpdateProfileAsync(EnterpriseId, clean)
            ? ServiceResult<bool>.Ok(true, 204)
            : ServiceResult<bool>.Fail(404, "La empresa no existe.");
    }

    public Task<(List<PublicWorkshopResponseDto> Items, int Total)> GetPublicAsync(
        string? search, string? city, string? type, int page, int pageSize)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        return _repository.GetPublicPagedAsync(search?.Trim(), city?.Trim(), type?.Trim(), page, pageSize);
    }

    public Task<List<string>> GetCitiesAsync() => _repository.GetPublicCitiesAsync();

    public Task<PublicWorkshopDetailResponseDto?> GetPublicDetailAsync(Guid id) => _repository.GetPublicDetailAsync(id);
}
