// Espejo de FixnSeven.Application.Features.Employees.DTOs
export type EmployeeRole = 'Admin' | 'Reception' | 'Technician'

export interface EmployeeResponseDto {
  id: string
  fullName: string
  email: string
  role: EmployeeRole
}

export interface CreateEmployeeRequestDto {
  fullName: string
  email: string
  password: string
  role: EmployeeRole
}

export interface UpdateEmployeeRequestDto {
  fullName: string
  role: EmployeeRole
}
