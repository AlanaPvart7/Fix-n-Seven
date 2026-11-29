// Espejo de FixnSeven.Application.Features.Orders.DTOs
import type { CertificateResponseDto } from '../../certificates/types/certificate.types'
import type { EquipmentResponseDto } from '../../equipment/types/equipment.types'

export type OrderStatus = 'Recibida' | 'EnProceso' | 'Cerrada'
export type ServiceItemKind = 'Trabajo' | 'Repuesto'
export type PaymentMethod = 'Efectivo' | 'Tarjeta' | 'Transferencia'

export interface OrderSummaryResponseDto {
  id: string
  status: OrderStatus
  equipmentIdentifier: string
  equipmentDescription: string   // marca + modelo
  customerName: string | null
  technicianName: string | null
  total: number
  createdAt: string
}

export interface ServiceItemResponseDto {
  id: string
  kind: ServiceItemKind
  description: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface OrderDetailResponseDto {
  id: string
  status: OrderStatus
  equipment: EquipmentResponseDto
  customerName: string | null
  technicianId: string | null
  technicianName: string | null
  reportedIssue: string
  receivedCondition: string | null
  workDone: string | null
  notes: string | null
  items: ServiceItemResponseDto[]
  total: number
  paid: number
  balance: number
  createdAt: string
  closedAt: string | null
  certificate: CertificateResponseDto | null
}

export interface OrderFilters {
  status: OrderStatus | ''
  technicianId: string
  from: string   // yyyy-mm-dd
  to: string
}

export interface CreateOrderRequestDto {
  equipmentId: string
  technicianId: string | null
  reportedIssue: string
  receivedCondition: string | null
}

export interface AssignTechnicianRequestDto { technicianId: string }

export interface AddServiceItemRequestDto {
  kind: ServiceItemKind
  description: string
  quantity: number
  unitPrice: number
}

export interface CloseOrderRequestDto { workDone: string; notes: string | null }

export interface PaymentResponseDto {
  id: string
  serviceOrderId: string
  amount: number
  method: PaymentMethod
  reference: string | null
  receivedByName: string
  paidAt: string
  balanceAfter: number
}

export interface CreatePaymentRequestDto {
  amount: number
  method: PaymentMethod
  reference: string | null
}
