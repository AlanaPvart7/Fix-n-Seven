import { DataItem } from '../../../../shared/components/DataItem'
import { useFetch } from '../../../../shared/hooks/useFetch'
import { formatearDinero, formatearFechaHora } from '../../../../shared/utils/format'
import { cardClass, textLinkClass } from '../../../../shared/utils/styles'
import { getPaymentsAsync } from '../../api/ordersApi'
import type { OrderDetailResponseDto } from '../../types/order.types'
import { sectionTitle } from './sectionStyles'

interface Props {
  order: OrderDetailResponseDto
  version: number          // cambia cuando la vista registra un pago: vuelve a consultar
  onAdd: () => void
}

// HU-13: total, pagado, saldo e historial de pagos (solo Admin y Recepcion)
export function OrderPaymentsSection({ order: o, version, onAdd }: Props) {
  const pagos = useFetch(`pagos|${o.id}|${version}`, () => getPaymentsAsync(o.id))

  return (
    <section className={cardClass}>
      <header className="flex items-center justify-between px-5 py-4">
        <h2 className={sectionTitle}>Pagos</h2>
        {o.balance > 0 && <button onClick={onAdd} className={`cursor-pointer text-sm ${textLinkClass}`}>+ Registrar pago</button>}
      </header>
      <dl className="grid grid-cols-3 gap-4 border-y border-gray-100 px-5 py-4 dark:border-gray-700/60">
        <DataItem label="Total">{formatearDinero(o.total)}</DataItem>
        <DataItem label="Pagado"><span className="text-green-600 dark:text-green-400">{formatearDinero(o.paid)}</span></DataItem>
        <DataItem label="Saldo">
          <span className={o.balance > 0 ? 'font-semibold text-yellow-600 dark:text-yellow-400' : 'text-green-600 dark:text-green-400'}>
            {o.balance > 0 ? formatearDinero(o.balance) : o.total > 0 ? 'Pagado ✓' : formatearDinero(0)}
          </span>
        </DataItem>
      </dl>
      {pagos.error && <p className="px-5 py-4 text-sm text-red-500">{pagos.error}</p>}
      {pagos.data && pagos.data.length === 0 && (
        <p className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400">No se han registrado pagos.</p>
      )}
      {pagos.data && pagos.data.length > 0 && (
        <ul className="divide-y divide-gray-100 text-sm dark:divide-gray-700/60">
          {pagos.data.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
              <div>
                <span className="font-medium text-gray-800 dark:text-gray-100">{formatearDinero(p.amount)}</span>
                <span className="ml-2 text-gray-500 dark:text-gray-400">{p.method}{p.reference && ` · ${p.reference}`}</span>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{formatearFechaHora(p.paidAt)} · {p.receivedByName}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
