import { apiClient } from '../../../shared/api/apiClient'
import type { PagedResponseDto } from '../../../shared/types/api.types'
import type {
  PublicWorkshopDetailResponseDto, PublicWorkshopResponseDto, WorkshopFilters, WorkshopProfileDto,
} from '../types/workshop.types'

// ---- Publico, sin cuenta ----

// GET /api/public/workshops?search=&city=&type=&page=&pageSize=
export const getWorkshopsAsync = async (f: WorkshopFilters, page: number, pageSize = 12) =>
  (await apiClient.get<PagedResponseDto<PublicWorkshopResponseDto>>('/public/workshops', {
    params: { search: f.search || undefined, city: f.city || undefined, type: f.type || undefined, page, pageSize },
  })).data

export const getWorkshopCitiesAsync = async () =>
  (await apiClient.get<string[]>('/public/workshops/cities')).data

export const getWorkshopAsync = async (id: string) =>
  (await apiClient.get<PublicWorkshopDetailResponseDto>(`/public/workshops/${id}`)).data

// ---- Admin: su perfil publico ----

export const getMyWorkshopProfileAsync = async () =>
  (await apiClient.get<WorkshopProfileDto>('/enterprises/me/profile')).data

// PUT /api/enterprises/me/profile -> 204
export const updateMyWorkshopProfileAsync = async (dto: WorkshopProfileDto) => {
  await apiClient.put('/enterprises/me/profile', dto)
}

// Enlaces de contacto
export const whatsAppUrl = (numero: string, mensaje?: string) => {
  let digitos = numero.replace(/\D/g, '')
  if (digitos.length === 8) digitos = `504${digitos}`   // numero local de Honduras sin codigo de pais
  return `https://wa.me/${digitos}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}`
}

export const directionsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

// "Col. Kennedy, Tegucigalpa" + ciudad: no repetir la ciudad si ya viene en la direccion
export const direccionCompleta = (address: string, city: string) =>
  address.toLowerCase().includes(city.trim().toLowerCase()) ? address : `${address}, ${city}`
