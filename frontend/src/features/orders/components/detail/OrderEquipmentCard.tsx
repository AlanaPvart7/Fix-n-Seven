import { Link } from 'react-router-dom'
import { DataItem } from '../../../../shared/components/DataItem'
import { cardClass, textLinkClass } from '../../../../shared/utils/styles'
import type { OrderDetailResponseDto } from '../../types/order.types'
import { sectionTitle } from './sectionStyles'

interface Props {
  order: OrderDetailResponseDto
  canAssign: boolean       // Admin o Recepcion, y la orden no esta cerrada
  onAssign: () => void
}

// Equipo, cliente y tecnico de la orden
export function OrderEquipmentCard({ order: o, canAssign, onAssign }: Props) {
  const eq = o.equipment
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className={`${sectionTitle} mb-4`}>Equipo</h2>
      <p className="font-medium text-gray-800 dark:text-gray-100">{eq.brand} {eq.model}</p>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        {eq.categoryName} · {eq.identifierLabel}: <span className="font-mono">{eq.identifier}</span>
      </p>
      <dl className="space-y-3">
        <DataItem label="Cliente">{o.customerName ?? 'Equipo del taller'}</DataItem>
        <DataItem label="Técnico">
          <span className="flex items-center justify-between">
            {o.technicianName ?? <span className="text-gray-400 dark:text-gray-500">Sin asignar</span>}
            {canAssign && (
              <button onClick={onAssign} className={`cursor-pointer text-sm ${textLinkClass}`}>
                {o.technicianId ? 'Cambiar' : 'Asignar'}
              </button>
            )}
          </span>
        </DataItem>
      </dl>
      <Link to={`/app/equipos/${eq.id}`} className={`mt-4 inline-block text-sm ${textLinkClass}`}>Ver ficha e historial del equipo</Link>
    </section>
  )
}
