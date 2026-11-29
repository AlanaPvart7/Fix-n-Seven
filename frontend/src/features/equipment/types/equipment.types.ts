// Espejo de FixnSeven.Application.Features.Equipment.DTOs
import type { CertificateResponseDto } from '../../certificates/types/certificate.types'
import type { OrderSummaryResponseDto } from '../../orders/types/order.types'

export type UsageUnit = 'Fechas' | 'Horas'

export interface EquipmentCategoryResponseDto {
  id: string
  name: string              // Celular, Laptop...
  identifierLabel: string   // IMEI, N° de serie...
  usageUnit: UsageUnit
}

export interface CreateEquipmentCategoryRequestDto {
  name: string
  identifierLabel: string
  usageUnit: UsageUnit
}

export type UpdateEquipmentCategoryRequestDto = CreateEquipmentCategoryRequestDto

export interface EquipmentResponseDto {
  id: string
  customerId: string | null
  customerName: string | null
  categoryId: string
  categoryName: string
  identifierLabel: string
  identifier: string
  brand: string
  model: string
  currentUsage: number | null
}

export interface CreateEquipmentRequestDto {
  customerId: string | null    // null = equipo propio del taller
  categoryId: string
  identifier: string
  brand: string
  model: string
  currentUsage: number | null
}

export type UpdateEquipmentRequestDto = CreateEquipmentRequestDto

// HU-07: historial del equipo
export interface EquipmentDetailResponseDto {
  equipment: EquipmentResponseDto
  orders: OrderSummaryResponseDto[]
  activeCertificate: CertificateResponseDto | null
}
