using FixnSeven.Application.Features.Workshops.DTOs;
namespace FixnSeven.Application.Features.Workshops;

public interface IWorkshopRepository
{
    Task<WorkshopProfileDto?> GetProfileAsync(Guid enterpriseId);
    Task<bool> UpdateProfileAsync(Guid enterpriseId, WorkshopProfileDto profile);
    Task<(List<PublicWorkshopResponseDto> Items, int Total)> GetPublicPagedAsync(
        string? search, string? city, string? type, int page, int pageSize);
    Task<List<string>> GetPublicCitiesAsync();
    Task<PublicWorkshopDetailResponseDto?> GetPublicDetailAsync(Guid id);
}
