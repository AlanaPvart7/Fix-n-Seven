using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixnSeven.Application.Common.DTOs;
using FixnSeven.Application.Features.Workshops;
using FixnSeven.Application.Features.Workshops.DTOs;
namespace FixnSeven.API.Controllers;

// Catalogo publico de talleres (sin cuenta): solo los que activaron "Aparecer en el catalogo"
[ApiController]
[AllowAnonymous]
[Route("api/public/workshops")]
public class PublicWorkshopsController : ControllerBase
{
    private readonly WorkshopService _service;
    public PublicWorkshopsController(WorkshopService service) => _service = service;

    // GET /api/public/workshops?search=&city=&type=&page=1&pageSize=20
    [HttpGet]
    [ProducesResponseType<PagedResponseDto<PublicWorkshopResponseDto>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetWorkshops([FromQuery] string? search, [FromQuery] string? city,
        [FromQuery] string? type, int page = 1, int pageSize = 20)
    {
        var (items, total) = await _service.GetPublicAsync(search, city, type, page, pageSize);
        return Ok(new PagedResponseDto<PublicWorkshopResponseDto>(items, total, Math.Max(1, page), Math.Clamp(pageSize, 1, 100)));
    }

    // GET /api/public/workshops/cities  (para el filtro)
    [HttpGet("cities")]
    [ProducesResponseType<List<string>>(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetCities() => Ok(await _service.GetCitiesAsync());

    // GET /api/public/workshops/{id}
    [HttpGet("{id:guid}")]
    [ProducesResponseType<PublicWorkshopDetailResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetWorkshop(Guid id)
    {
        var workshop = await _service.GetPublicDetailAsync(id);
        return workshop is null ? NotFound() : Ok(workshop);
    }
}
