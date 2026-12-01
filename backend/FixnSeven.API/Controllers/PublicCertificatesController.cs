using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixnSeven.Application.Features.Certificates;
using FixnSeven.Application.Features.Certificates.DTOs;
using FixnSeven.Application.Common.Interfaces;
namespace FixnSeven.API.Controllers;

// HU-16: lo que ve cualquiera que escanea el QR, SIN cuenta y SIN datos personales
[ApiController]
[Route("api/public/certificates")]
[AllowAnonymous]
public class PublicCertificatesController : ControllerBase
{
    private readonly CertificateService _service;
    private readonly IQrCodeGenerator _qr;
    private readonly IConfiguration _configuration;

    public PublicCertificatesController(CertificateService service, IQrCodeGenerator qr, IConfiguration configuration)
    {
        _service = service;
        _qr = qr;
        _configuration = configuration;
    }

    // GET /api/public/certificates/{code}
    [HttpGet("{code}")]
    [ProducesResponseType<PublicCertificateResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetPublicCertificate(string code)
    {
        var certificate = await _service.GetPublicAsync(code);
        return certificate is null ? NotFound() : Ok(certificate);
    }

    // GET /api/public/certificates/{code}/qr  -> PNG del QR (la misma URL que va en el PDF), para compartirlo
    [HttpGet("{code}/qr")]
    [Produces("image/png")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetQr(string code)
    {
        var certificate = await _service.GetPublicAsync(code);
        if (certificate is null) return NotFound();
        var verifyBaseUrl = (_configuration["App:PublicVerifyUrl"] ?? "http://localhost:5173/verificar").TrimEnd('/');
        var png = _qr.Png($"{verifyBaseUrl}/{certificate.VerificationCode}");
        return File(png, "image/png", $"certificado-{certificate.VerificationCode}.png");
    }
}
