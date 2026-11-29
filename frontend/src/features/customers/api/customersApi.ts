import { apiClient } from '../../../shared/api/apiClient'
import type { PagedResponseDto } from '../../../shared/types/api.types'
import type { CreateCustomerRequestDto, CustomerResponseDto, UpdateCustomerRequestDto } from '../types/customer.types'

// GET /api/customers?search=&page=&pageSize=  (HU-05)
export const getCustomersAsync = async (search: string, page: number, pageSize = 20) =>
  (await apiClient.get<PagedResponseDto<CustomerResponseDto>>('/customers', {
    params: { search: search || undefined, page, pageSize },
  })).data

export const getCustomerAsync = async (id: string) =>
  (await apiClient.get<CustomerResponseDto>(`/customers/${id}`)).data

// POST /api/customers -> 201
export const createCustomerAsync = async (dto: CreateCustomerRequestDto) =>
  (await apiClient.post<CustomerResponseDto>('/customers', dto)).data

// PUT /api/customers/{id} -> 204
export const updateCustomerAsync = async (id: string, dto: UpdateCustomerRequestDto) => {
  await apiClient.put(`/customers/${id}`, dto)
}
