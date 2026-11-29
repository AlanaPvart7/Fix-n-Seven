import { apiClient } from '../../../shared/api/apiClient'
import type { PagedResponseDto } from '../../../shared/types/api.types'
import type {
  CreateEmployeeRequestDto, EmployeeResponseDto, EmployeeRole, UpdateEmployeeRequestDto,
} from '../types/employee.types'

// GET /api/employees?role=&page=&pageSize=  (Admin y Recepcion)
export const getEmployeesAsync = async (role: EmployeeRole | '', page: number, pageSize = 20) =>
  (await apiClient.get<PagedResponseDto<EmployeeResponseDto>>('/employees', {
    params: { role: role || undefined, page, pageSize },
  })).data

// Lista corta de tecnicos para los selectores de ordenes
export const getTechniciansAsync = async () => (await getEmployeesAsync('Technician', 1, 100)).items

// POST /api/employees -> 201 (solo Admin)
export const createEmployeeAsync = async (dto: CreateEmployeeRequestDto) =>
  (await apiClient.post<EmployeeResponseDto>('/employees', dto)).data

// PUT /api/employees/{id} -> 204 (solo Admin)
export const updateEmployeeAsync = async (id: string, dto: UpdateEmployeeRequestDto) => {
  await apiClient.put(`/employees/${id}`, dto)
}
