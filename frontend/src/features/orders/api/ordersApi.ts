import { apiClient } from '../../../shared/api/apiClient'
import type { PagedResponseDto } from '../../../shared/types/api.types'
import type {
  AddServiceItemRequestDto, AssignTechnicianRequestDto, CloseOrderRequestDto, CreateOrderRequestDto,
  CreatePaymentRequestDto, OrderDetailResponseDto, OrderFilters, OrderSummaryResponseDto, PaymentResponseDto,
  ServiceItemResponseDto,
} from '../types/order.types'

// GET /api/orders?status=&technicianId=&from=&to=&page=&pageSize=  (HU-09: el tecnico solo ve las suyas)
export const getOrdersAsync = async (f: OrderFilters, page: number, pageSize = 20) =>
  (await apiClient.get<PagedResponseDto<OrderSummaryResponseDto>>('/orders', {
    params: {
      status: f.status || undefined,
      technicianId: f.technicianId || undefined,
      from: f.from || undefined,
      to: f.to ? `${f.to}T23:59:59` : undefined,   // incluye todo el dia final
      page,
      pageSize,
    },
  })).data

export const getOrderAsync = async (id: string) =>
  (await apiClient.get<OrderDetailResponseDto>(`/orders/${id}`)).data

// POST /api/orders -> 201  (HU-08)
export const createOrderAsync = async (dto: CreateOrderRequestDto) =>
  (await apiClient.post<OrderSummaryResponseDto>('/orders', dto)).data

// PUT /api/orders/{id}/assign -> 204
export const assignTechnicianAsync = async (id: string, dto: AssignTechnicianRequestDto) => {
  await apiClient.put(`/orders/${id}/assign`, dto)
}

// POST /api/orders/{id}/items -> 201  (HU-10)
export const addItemAsync = async (id: string, dto: AddServiceItemRequestDto) =>
  (await apiClient.post<ServiceItemResponseDto>(`/orders/${id}/items`, dto)).data

// PUT /api/orders/{id}/close -> 204
export const closeOrderAsync = async (id: string, dto: CloseOrderRequestDto) => {
  await apiClient.put(`/orders/${id}/close`, dto)
}

// GET /api/orders/{id}/pdf  (HU-12): se baja como Blob y se usa el nombre de Content-Disposition
export const downloadOrderPdfAsync = async (id: string) => {
  const res = await apiClient.get<Blob>(`/orders/${id}/pdf`, { responseType: 'blob' })
  const header = String(res.headers['content-disposition'] ?? '')
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header)
  const fileName = match ? decodeURIComponent(match[1]) : `orden-${id.slice(-8)}.pdf`

  const url = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

// ---- Pagos (HU-13, solo Admin y Recepcion) ----
export const getPaymentsAsync = async (orderId: string) =>
  (await apiClient.get<PaymentResponseDto[]>(`/orders/${orderId}/payments`)).data

export const createPaymentAsync = async (orderId: string, dto: CreatePaymentRequestDto) =>
  (await apiClient.post<PaymentResponseDto>(`/orders/${orderId}/payments`, dto)).data
