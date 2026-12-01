import { apiClient } from '../../../shared/api/apiClient'
import type { PagedResponseDto } from '../../../shared/types/api.types'
import type {
  CustomerDeviceFileResponseDto, CustomerDeviceResponseDto, LinkDeviceRequestDto, TransferCodeResponseDto,
  UpdateCustomerDeviceRequestDto,
} from '../types/device.types'

// POST /api/me/devices -> 201 (vincular con el codigo del QR + codigo del dueño o de transferencia)
export const linkDeviceAsync = async (dto: LinkDeviceRequestDto) =>
  (await apiClient.post<CustomerDeviceResponseDto>('/me/devices', dto)).data

export const getMyDevicesAsync = async (page: number, pageSize = 20) =>
  (await apiClient.get<PagedResponseDto<CustomerDeviceResponseDto>>('/me/devices', { params: { page, pageSize } })).data

export const getMyDeviceAsync = async (id: string) =>
  (await apiClient.get<CustomerDeviceResponseDto>(`/me/devices/${id}`)).data

// PUT /api/me/devices/{id} -> 200 con warnings
export const updateMyDeviceAsync = async (id: string, dto: UpdateCustomerDeviceRequestDto) =>
  (await apiClient.put<CustomerDeviceResponseDto>(`/me/devices/${id}`, dto)).data

// POST /api/me/devices/{id}/files  (multipart: "file" e "isPublic")
export const uploadDeviceFileAsync = async (id: string, file: File, isPublic: boolean) => {
  const form = new FormData()
  form.append('file', file)
  form.append('isPublic', String(isPublic))
  return (await apiClient.post<CustomerDeviceFileResponseDto>(`/me/devices/${id}/files`, form,
    { headers: { 'Content-Type': 'multipart/form-data' } })).data
}

export const deleteDeviceFileAsync = async (id: string, fileId: string) => {
  await apiClient.delete(`/me/devices/${id}/files/${fileId}`)
}

// POST /api/me/devices/{id}/transfer -> 201, el codigo se muestra UNA vez
export const createTransferCodeAsync = async (id: string) =>
  (await apiClient.post<TransferCodeResponseDto>(`/me/devices/${id}/transfer`)).data

// Foto publica del dueño (se ve sin token)
export const publicDeviceFileUrl = (fileId: string) =>
  `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/public/device-files/${fileId}`

// GET /api/me/devices/{id}/files/{fileId}: el dueño ve sus archivos (tambien privados) con su token
export const getMyDeviceFileBlobAsync = async (id: string, fileId: string) =>
  (await apiClient.get<Blob>(`/me/devices/${id}/files/${fileId}`, { responseType: 'blob' })).data
