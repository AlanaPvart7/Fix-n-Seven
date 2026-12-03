// Espejo de FixnSeven.Application.Features.Billing.DTOs
import type { PlanResponseDto } from '../../auth/types/auth.types'

export type BillingMethod = 'Tarjeta' | 'Transferencia'
export type BillingStatus = 'Pagado' | 'Pendiente' | 'Vencido'

export interface BillingPaymentMethodDto {
  method: BillingMethod
  cardHolder: string | null
  cardBrand: string | null
  cardLast4: string | null
  cardExpMonth: number | null
  cardExpYear: number | null
}

export type UpdatePaymentMethodRequestDto = BillingPaymentMethodDto

export interface SubscriptionPaymentResponseDto {
  id: string
  period: string          // yyyy-MM
  planName: string
  amountUsd: number
  method: BillingMethod
  cardBrand: string | null
  cardLast4: string | null
  reference: string | null
  paidAt: string
}

export interface BillingSummaryResponseDto {
  plan: PlanResponseDto
  period: string
  dueDate: string          // DateOnly
  status: BillingStatus
  amountDue: number
  paidAt: string | null
  nextChargeDate: string   // DateOnly
  paymentMethod: BillingPaymentMethodDto | null
  cardExpired: boolean
  usersUsed: number
  ordersThisMonth: number
  memberSince: string
  history: SubscriptionPaymentResponseDto[]
}
