import { apiClient } from '../../../shared/api/apiClient'
import type { PagedResponseDto } from '../../../shared/types/api.types'
import type { CertificateResponseDto } from '../../certificates/types/certificate.types'
import type {
  CreateEquipmentCategoryRequestDto, CreateEquipmentRequestDto, EquipmentCategoryResponseDto,
  EquipmentDetailResponseDto, EquipmentResponseDto, UpdateEquipmentCategoryRequestDto, UpdateEquipmentRequestDto,
} from '../types/equipment.types'

// ---- Equipos (HU-06 / HU-07) ----

// GET /api/equipment?identifier=&customerId=&page=&pageSize=
export const getEquipmentListAsync = async (identifier: string, customerId: string | null, page: number, pageSize = 20) =>
  (await apiClient.get<PagedResponseDto<EquipmentResponseDto>>('/equipment', {
    params: { identifier: identifier || undefined, customerId: customerId || undefined, page, pageSize },
  })).data

// GET /api/equipment/{id} -> equipo + historial de ordenes + certificado activo
export const getEquipmentDetailAsync = async (id: string) =>
  (await apiClient.get<EquipmentDetailResponseDto>(`/equipment/${id}`)).data

// GET /api/equipment/{id}/certificates -> vigentes, vencidos y revocados
export const getEquipmentCertificatesAsync = async (id: string) =>
  (await apiClient.get<CertificateResponseDto[]>(`/equipment/${id}/certificates`)).data

// POST /api/equipment -> 201
export const createEquipmentAsync = async (dto: CreateEquipmentRequestDto) =>
  (await apiClient.post<EquipmentResponseDto>('/equipment', dto)).data

// PUT /api/equipment/{id} -> 204
export const updateEquipmentAsync = async (id: string, dto: UpdateEquipmentRequestDto) => {
  await apiClient.put(`/equipment/${id}`, dto)
}

// ---- Categorias (rubros) ----

export const getCategoriesAsync = async () =>
  (await apiClient.get<EquipmentCategoryResponseDto[]>('/equipment-categories')).data

// POST /api/equipment-categories -> 201 (solo Admin)
export const createCategoryAsync = async (dto: CreateEquipmentCategoryRequestDto) =>
  (await apiClient.post<EquipmentCategoryResponseDto>('/equipment-categories', dto)).data

// PUT /api/equipment-categories/{id} -> 204 (solo Admin)
export const updateCategoryAsync = async (id: string, dto: UpdateEquipmentCategoryRequestDto) => {
  await apiClient.put(`/equipment-categories/${id}`, dto)
}
