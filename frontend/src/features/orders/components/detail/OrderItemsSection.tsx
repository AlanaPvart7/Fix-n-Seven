import { formatearDinero } from '../../../../shared/utils/format'
import { cardClass, tableHeadClass, textLinkClass } from '../../../../shared/utils/styles'
import type { OrderDetailResponseDto } from '../../types/order.types'
import { sectionTitle } from './sectionStyles'

interface Props {
  order: OrderDetailResponseDto
  canAdd: boolean          // Admin o Tecnico, y la orden no esta cerrada
  onAdd: () => void
}

// HU-10: trabajos (mano de obra) y repuestos de la orden, con su total
export function OrderItemsSection({ order: o, canAdd, onAdd }: Props) {
  return (
    <section className={cardClass}>
      <header className="flex items-center justify-between px-5 py-4">
        <h2 className={sectionTitle}>Trabajos y repuestos</h2>
        {canAdd && <button onClick={onAdd} className={`cursor-pointer text-sm ${textLinkClass}`}>+ Agregar</button>}
      </header>
      {o.items.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-gray-500 dark:text-gray-400">
          {o.status === 'Cerrada' ? 'La orden se cerró sin cargos.' : 'Todavía no se han registrado trabajos ni repuestos.'}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto text-sm dark:text-gray-300">
            <thead className={tableHeadClass}>
              <tr>
                <th className="px-5 py-3 text-left font-semibold">Descripción</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">Cant.</th>
                <th className="hidden whitespace-nowrap px-5 py-3 text-right font-semibold sm:table-cell">Precio</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
              {o.items.map((i) => (
                <tr key={i.id}>
                  <td className="px-5 py-3">
                    <span className={`mr-2 text-xs font-semibold uppercase ${i.kind === 'Trabajo' ? 'text-violet-500' : 'text-sky-500'}`}>{i.kind}</span>
                    <span className="text-gray-800 dark:text-gray-100">{i.description}</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">{i.quantity}</td>
                  <td className="hidden whitespace-nowrap px-5 py-3 text-right sm:table-cell">{formatearDinero(i.unitPrice)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-medium">{formatearDinero(i.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-gray-100 dark:border-gray-700/60">
              <tr>
                <td colSpan={3} className="hidden px-5 py-3 text-right font-semibold text-gray-800 sm:table-cell dark:text-gray-100">Total</td>
                <td colSpan={2} className="px-5 py-3 text-right font-semibold text-gray-800 sm:hidden dark:text-gray-100">Total</td>
                <td className="whitespace-nowrap px-5 py-3 text-right text-base font-bold text-gray-800 dark:text-gray-100">{formatearDinero(o.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  )
}
