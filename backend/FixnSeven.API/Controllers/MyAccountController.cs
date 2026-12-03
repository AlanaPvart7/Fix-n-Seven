using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixnSeven.Application.Features.CustomerDevices;
using FixnSeven.Application.Features.CustomerDevices.DTOs;
namespace FixnSeven.API.Controllers;

// "Mis datos" del comprador: nombre, telefono y contrasena. El correo no se cambia (es su usuario).
[ApiController]
[Route("api/me/account")]
[Authorize(Roles = "Customer")]
public class MyAccountController : ControllerBase
{
    private readonly CustomerAccountService _service;
    private readonly IValidator<UpdateCustomerProfileRequestDto> _profileValidator;
    private readonly IValidator<ChangeCustomerPasswordRequestDto> _passwordValidator;

    public MyAccountController(CustomerAccountService service,
        IValidator<UpdateCustomerProfileRequestDto> profileValidator,
        IValidator<ChangeCustomerPasswordRequestDto> passwordValidator)
    {
        _service = service;
        _profileValidator = profileValidator;
        _passwordValidator = passwordValidator;
    }

    // GET /api/me/account
    [HttpGet]
    [ProducesResponseType<CustomerProfileResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Get()
    {
        var profile = await _service.GetProfileAsync();
        return profile is null ? NotFound() : Ok(profile);
    }

    // PUT /api/me/account
    [HttpPut]
    [ProducesResponseType<CustomerProfileResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Update([FromBody] UpdateCustomerProfileRequestDto request)
    {
        await _profileValidator.ValidateAndThrowAsync(request);
        var result = await _service.UpdateProfileAsync(request);
        return result.IsSuccess ? Ok(result.Data) : Problem(detail: result.Error, statusCode: result.StatusCode);
    }

    // PUT /api/me/account/password
    [HttpPut("password")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ChangePassword([FromBody] ChangeCustomerPasswordRequestDto request)
    {
        await _passwordValidator.ValidateAndThrowAsync(request);
        var result = await _service.ChangePasswordAsync(request);
        return result.IsSuccess ? NoContent() : Problem(detail: result.Error, statusCode: result.StatusCode);
    }
}
