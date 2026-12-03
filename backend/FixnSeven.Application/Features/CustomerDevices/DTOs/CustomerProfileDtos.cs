namespace FixnSeven.Application.Features.CustomerDevices.DTOs;

public record CustomerProfileResponseDto(string FullName, string Email, string? Phone, DateTime CreatedAt);

public record UpdateCustomerProfileRequestDto(string FullName, string? Phone);

public record ChangeCustomerPasswordRequestDto(string CurrentPassword, string NewPassword);
