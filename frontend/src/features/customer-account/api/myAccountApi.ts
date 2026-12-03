import { apiClient } from '../../../shared/api/apiClient'
import type {
  ChangeCustomerPasswordRequestDto, CustomerProfileResponseDto, UpdateCustomerProfileRequestDto,
} from '../types/device.types'

// GET /api/me/account
export const getMyProfileAsync = async () =>
  (await apiClient.get<CustomerProfileResponseDto>('/me/account')).data

// PUT /api/me/account -> 200 con los datos guardados
export const updateMyProfileAsync = async (dto: UpdateCustomerProfileRequestDto) =>
  (await apiClient.put<CustomerProfileResponseDto>('/me/account', dto)).data

// PUT /api/me/account/password -> 204
export const changeMyPasswordAsync = async (dto: ChangeCustomerPasswordRequestDto) => {
  await apiClient.put('/me/account/password', dto)
}
