// Espejo de FixnSeven.Application.Features.Workshops.DTOs
export interface WorkshopProfileDto {
  description: string | null
  city: string | null
  address: string | null
  phone: string | null
  whatsApp: string | null
  openingHours: string | null
  latitude: number | null
  longitude: number | null
  isListed: boolean
}

export interface PublicWorkshopResponseDto {
  id: string
  name: string
  enterpriseTypeCode: string
  enterpriseType: string
  description: string | null
  city: string
  address: string
  phone: string
  whatsApp: string | null
  openingHours: string | null
  latitude: number
  longitude: number
  activeCertificates: number
  totalCertificates: number
}

export interface PublicWorkshopDetailResponseDto {
  workshop: PublicWorkshopResponseDto
  categories: string[]
}

export interface WorkshopFilters {
  search: string
  city: string
  type: string
}
