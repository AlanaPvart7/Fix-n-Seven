// Espejo de FixnSeven.Application.Features.Customers.DTOs
export interface CustomerResponseDto {
  id: string
  fullName: string
  phone: string
  email: string | null
}

export interface CreateCustomerRequestDto {
  fullName: string
  phone: string
  email: string | null
}

export type UpdateCustomerRequestDto = CreateCustomerRequestDto
