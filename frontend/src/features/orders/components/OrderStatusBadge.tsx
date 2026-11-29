import { Badge, type BadgeTone } from '../../../shared/components/Badge'
import type { OrderStatus } from '../types/order.types'

const tone: Record<OrderStatus, BadgeTone> = { Recibida: 'sky', EnProceso: 'yellow', Cerrada: 'green' }
const label: Record<OrderStatus, string> = { Recibida: 'Recibida', EnProceso: 'En proceso', Cerrada: 'Cerrada' }

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={tone[status] ?? 'gray'}>{label[status] ?? status}</Badge>
}
