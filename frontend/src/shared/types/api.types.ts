// Espejo de FixnSeven.Application.Common.DTOs.PagedResponseDto<T>
export interface PagedResponseDto<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

// Error de FluentValidation (.NET ValidationFailure)
export interface FluentValidationError {
  propertyName: string
  errorMessage: string
  attemptedValue?: unknown
  errorCode?: string
}

// Roles que viajan en el JWT
export type Role = 'Admin' | 'Reception' | 'Technician' | 'Customer'
