import { apiClient } from '../../../shared/api/apiClient'
import type {
  BillingSummaryResponseDto, SubscriptionPaymentResponseDto, UpdatePaymentMethodRequestDto,
} from '../types/billing.types'

// GET /api/billing (solo Admin)
export const getBillingAsync = async () =>
  (await apiClient.get<BillingSummaryResponseDto>('/billing')).data

// PUT /api/billing/payment-method -> 204. De la tarjeta solo viajan marca y ultimos 4 digitos
export const updatePaymentMethodAsync = async (dto: UpdatePaymentMethodRequestDto) => {
  await apiClient.put('/billing/payment-method', dto)
}

// POST /api/billing/pay -> 201 (modo demostracion: registra el pago del mes)
export const payCurrentMonthAsync = async (reference: string | null) =>
  (await apiClient.post<SubscriptionPaymentResponseDto>('/billing/pay', { reference })).data

// PUT /api/billing/plan -> 204
export const changePlanAsync = async (planId: string) => {
  await apiClient.put('/billing/plan', { planId })
}
