using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using FixnSeven.Application.Features.Billing;
using FixnSeven.Application.Features.Billing.DTOs;
namespace FixnSeven.API.Controllers;

// Mensualidad del taller: plan, estado del mes, metodo de pago e historial. Solo el Admin.
[ApiController]
[Route("api/billing")]
[Authorize(Roles = "Admin")]
public class BillingController : ControllerBase
{
    private readonly BillingService _service;
    private readonly IValidator<UpdatePaymentMethodRequestDto> _methodValidator;
    private readonly IValidator<PaySubscriptionRequestDto> _payValidator;
    private readonly IValidator<ChangePlanRequestDto> _planValidator;

    public BillingController(BillingService service,
        IValidator<UpdatePaymentMethodRequestDto> methodValidator,
        IValidator<PaySubscriptionRequestDto> payValidator,
        IValidator<ChangePlanRequestDto> planValidator)
    {
        _service = service;
        _methodValidator = methodValidator;
        _payValidator = payValidator;
        _planValidator = planValidator;
    }

    // GET /api/billing
    [HttpGet]
    [ProducesResponseType<BillingSummaryResponseDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetSummary()
    {
        var summary = await _service.GetSummaryAsync();
        return summary is null ? NotFound() : Ok(summary);
    }

    // PUT /api/billing/payment-method
    [HttpPut("payment-method")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> UpdatePaymentMethod([FromBody] UpdatePaymentMethodRequestDto request)
    {
        await _methodValidator.ValidateAndThrowAsync(request);
        var result = await _service.UpdatePaymentMethodAsync(request);
        return result.IsSuccess ? NoContent() : Problem(detail: result.Error, statusCode: result.StatusCode);
    }

    // POST /api/billing/pay  (paga el mes actual con el metodo guardado; modo demostracion)
    [HttpPost("pay")]
    [ProducesResponseType<SubscriptionPaymentResponseDto>(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Pay([FromBody] PaySubscriptionRequestDto request)
    {
        await _payValidator.ValidateAndThrowAsync(request);
        var result = await _service.PayCurrentMonthAsync(request);
        return result.IsSuccess
            ? StatusCode(StatusCodes.Status201Created, result.Data)
            : Problem(detail: result.Error, statusCode: result.StatusCode);
    }

    // PUT /api/billing/plan
    [HttpPut("plan")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangePlan([FromBody] ChangePlanRequestDto request)
    {
        await _planValidator.ValidateAndThrowAsync(request);
        var result = await _service.ChangePlanAsync(request);
        return result.IsSuccess ? NoContent() : Problem(detail: result.Error, statusCode: result.StatusCode);
    }
}
