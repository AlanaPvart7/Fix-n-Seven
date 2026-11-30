using Microsoft.EntityFrameworkCore;
using FixnSeven.Application.Features.Workshops;
using FixnSeven.Application.Features.Workshops.DTOs;
using FixnSeven.Domain.Entities;
using FixnSeven.Infrastructure.Data;
namespace FixnSeven.Infrastructure.Repositories;

public class WorkshopRepository : IWorkshopRepository
{
    private readonly FixnSevenDbContext _context;
    public WorkshopRepository(FixnSevenDbContext context) => _context = context;

    public Task<WorkshopProfileDto?> GetProfileAsync(Guid enterpriseId) =>
        _context.Enterprises.AsNoTracking()
            .Where(e => e.Id == enterpriseId)
            .Select(e => new WorkshopProfileDto(e.Description, e.City, e.Address, e.Phone, e.WhatsApp,
                e.OpeningHours, e.Latitude, e.Longitude, e.IsListed))
            .FirstOrDefaultAsync();

    public async Task<bool> UpdateProfileAsync(Guid enterpriseId, WorkshopProfileDto p)
    {
        var e = await _context.Enterprises.FirstOrDefaultAsync(x => x.Id == enterpriseId);
        if (e is null) return false;
        e.Description = p.Description;
        e.City = p.City;
        e.Address = p.Address;
        e.Phone = p.Phone;
        e.WhatsApp = p.WhatsApp;
        e.OpeningHours = p.OpeningHours;
        e.Latitude = p.Latitude;
        e.Longitude = p.Longitude;
        e.IsListed = p.IsListed;
        await _context.SaveChangesAsync();
        return true;
    }

    // Consulta publica: cruza empresas (sin filtro de inquilino, no son TenantEntity) con
    // certificados de TODAS las empresas, por eso IgnoreQueryFilters en Certificates.
    private IQueryable<PublicWorkshopResponseDto> PublicQuery(IQueryable<Enterprise> enterprises)
    {
        var now = DateTime.UtcNow;
        var certificates = _context.Certificates.IgnoreQueryFilters();
        return from e in enterprises
               join t in _context.EnterpriseTypes on e.EnterpriseTypeId equals t.Id
               let active = certificates.Count(c => c.EnterpriseId == e.Id && c.Status == CertificateStatus.Active && c.ExpiresAt >= now)
               orderby active descending, e.Name
               select new PublicWorkshopResponseDto(
                   e.Id, e.Name, t.Code, t.Name, e.Description, e.City!, e.Address!, e.Phone!, e.WhatsApp, e.OpeningHours,
                   e.Latitude!.Value, e.Longitude!.Value,
                   active,
                   certificates.Count(c => c.EnterpriseId == e.Id));
    }

    public async Task<(List<PublicWorkshopResponseDto> Items, int Total)> GetPublicPagedAsync(
        string? search, string? city, string? type, int page, int pageSize)
    {
        var enterprises = _context.Enterprises.AsNoTracking().Where(e => e.IsListed);
        if (!string.IsNullOrEmpty(search))
        {
            var pattern = $"%{search.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_")}%";
            enterprises = enterprises.Where(e => EF.Functions.ILike(e.Name, pattern)
                || (e.Description != null && EF.Functions.ILike(e.Description, pattern))
                || (e.Address != null && EF.Functions.ILike(e.Address, pattern)));
        }
        if (!string.IsNullOrEmpty(city))
            enterprises = enterprises.Where(e => e.City != null && EF.Functions.ILike(e.City, city));
        if (!string.IsNullOrEmpty(type))
            enterprises = enterprises.Where(e => _context.EnterpriseTypes.Any(t => t.Id == e.EnterpriseTypeId && t.Code == type));

        var total = await enterprises.CountAsync();
        var items = await PublicQuery(enterprises).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return (items, total);
    }

    public Task<List<string>> GetPublicCitiesAsync() =>
        _context.Enterprises.AsNoTracking()
            .Where(e => e.IsListed && e.City != null)
            .Select(e => e.City!)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync();

    public async Task<PublicWorkshopDetailResponseDto?> GetPublicDetailAsync(Guid id)
    {
        var workshop = await PublicQuery(_context.Enterprises.AsNoTracking().Where(e => e.Id == id && e.IsListed))
            .FirstOrDefaultAsync();
        if (workshop is null) return null;

        var categories = await _context.EquipmentCategories.IgnoreQueryFilters().AsNoTracking()
            .Where(c => c.EnterpriseId == id)
            .OrderBy(c => c.Name)
            .Select(c => c.Name)
            .ToListAsync();
        return new PublicWorkshopDetailResponseDto(workshop, categories);
    }
}
