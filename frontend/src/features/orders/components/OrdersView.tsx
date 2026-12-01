import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { GLOSARIO } from '../../../shared/utils/glossary'
import { Pagination } from '../../../shared/components/Pagination'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearDinero, formatearFecha } from '../../../shared/utils/format'
import { cardClass, inputClass, selectClass, tableHeadClass, textLinkClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { getTechniciansAsync } from '../../employees/api/employeesApi'
import { useOrders } from '../hooks/useOrders'
import type { OrderStatus } from '../types/order.types'
import { CreateOrderForm } from './CreateOrderForm'
import { OrderStatusBadge } from './OrderStatusBadge'

const pestanas: { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'Todas' },
  { value: 'Recibida', label: 'Recibidas' },
  { value: 'EnProceso', label: 'En proceso' },
  { value: 'Cerrada', label: 'Cerradas' },
]

// HU-08 / HU-09: ordenes de servicio. ?nueva=<equipoId>&equipo=<descripcion> abre el formulario con el equipo puesto
export function OrdersView() {
  const { session } = useAuth()
  const esTecnico = session?.role === 'Technician'
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const equipoInicial = params.get('nueva')

  const estadoInicial = params.get('estado')
  const { filters, setFilter, clearFilters, hasFilters, page, setPage, data, loading, error, reload } = useOrders(
    estadoInicial === 'Recibida' || estadoInicial === 'EnProceso' || estadoInicial === 'Cerrada' ? estadoInicial : '',
  )
  const tecnicos = useFetch(esTecnico ? null : 'tecnicos', getTechniciansAsync)
  const creating = equipoInicial !== null

  const cerrar = () => setParams({})

  return (
    <div>
      <PageHeader
        title={esTecnico ? 'Mis órdenes' : 'Órdenes de servicio'}
        help={GLOSARIO.orden}
        subtitle={esTecnico ? 'Las órdenes que tiene asignadas.' : 'Cada equipo que entra al taller para revisión o reparación.'}
        actions={!esTecnico && (
          <Link to="/app/recibir" className="btn gap-2 bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white">
            <svg className="shrink-0 fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" /></svg>
            <span className="max-xs:sr-only">Recibir equipo</span>
          </Link>
        )}
      />

      {/* Filtros */}
      <div className="mb-5 space-y-3">
        <ul className="flex flex-wrap gap-2">
          {pestanas.map((p) => (
            <li key={p.label}>
              <button onClick={() => setFilter('status', p.value)}
                className={`btn-sm cursor-pointer rounded-full border px-3 ${filters.status === p.value
                  ? 'border-transparent bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-800'
                  : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-400 dark:hover:border-gray-600'}`}>
                {p.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-end gap-3">
          {!esTecnico && (
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Técnico
              <select value={filters.technicianId} onChange={(e) => setFilter('technicianId', e.target.value)}
                className={`${selectClass()} mt-1 min-w-48`}>
                <option value="">Todos</option>
                {tecnicos.data?.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
              </select>
            </label>
          )}
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Desde
            <input type="date" value={filters.from} max={filters.to || undefined}
              onChange={(e) => setFilter('from', e.target.value)} className={`${inputClass()} mt-1`} />
          </label>
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Hasta
            <input type="date" value={filters.to} min={filters.from || undefined}
              onChange={(e) => setFilter('to', e.target.value)} className={`${inputClass()} mt-1`} />
          </label>
          {hasFilters && (
            <button onClick={clearFilters} className={`mb-2.5 cursor-pointer text-sm ${textLinkClass}`}>Limpiar filtros</button>
          )}
        </div>
      </div>

      {loading && !data && <LoadingState text="Consultando órdenes..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!error && data && data.items.length === 0 && (
        <EmptyState title={hasFilters ? 'Ninguna orden coincide con los filtros.' : esTecnico ? 'No tiene órdenes asignadas.' : 'Todavía no hay órdenes.'}>
          {!hasFilters && !esTecnico && 'Abra la primera con el botón “Nueva orden”.'}
        </EmptyState>
      )}

      {!error && data && data.items.length > 0 && (
        <>
          <div className={cardClass}>
            <header className="px-5 py-4">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">
                Órdenes <span className="font-medium text-gray-400 dark:text-gray-500">{data.total}</span>
              </h2>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full table-auto dark:text-gray-300">
                <thead className={tableHeadClass}>
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Fecha</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Equipo</th>
                    <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold md:table-cell">Cliente</th>
                    <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold lg:table-cell">Técnico</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Estado</th>
                    <th className="hidden whitespace-nowrap px-5 py-3 text-right font-semibold sm:table-cell">Total</th>
                    <th className="whitespace-nowrap px-5 py-3"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody className={`divide-y divide-gray-100 text-sm dark:divide-gray-700/60 ${loading ? 'opacity-60' : ''}`}>
                  {data.items.map((o) => (
                    <tr key={o.id} onClick={() => navigate(`/app/ordenes/${o.id}`)}
                      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/20">
                      <td className="whitespace-nowrap px-5 py-3">{formatearFecha(o.createdAt)}</td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <div className="font-medium text-gray-800 dark:text-gray-100">{o.equipmentDescription}</div>
                        <div className="font-mono text-xs text-gray-400 dark:text-gray-500">{o.equipmentIdentifier}</div>
                      </td>
                      <td className="hidden whitespace-nowrap px-5 py-3 md:table-cell">{o.customerName ?? 'Del taller'}</td>
                      <td className="hidden whitespace-nowrap px-5 py-3 lg:table-cell">
                        {o.technicianName ?? <span className="text-gray-400 dark:text-gray-500">Sin asignar</span>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3"><OrderStatusBadge status={o.status} /></td>
                      <td className="hidden whitespace-nowrap px-5 py-3 text-right font-medium sm:table-cell">{formatearDinero(o.total)}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <Link to={`/app/ordenes/${o.id}`} onClick={(ev) => ev.stopPropagation()} className={textLinkClass}>Ver</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={setPage} />
        </>
      )}

      <Modal title="Nueva orden de servicio" open={creating} onClose={cerrar} wide>
        <CreateOrderForm
          initialEquipment={equipoInicial ? { id: equipoInicial, description: params.get('equipo') ?? 'Equipo seleccionado' } : null}
          onCancel={cerrar}
          onSaved={(o) => { cerrar(); navigate(`/app/ordenes/${o.id}`) }} />
      </Modal>
    </div>
  )
}
