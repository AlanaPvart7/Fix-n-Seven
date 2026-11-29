import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { Pagination } from '../../../shared/components/Pagination'
import { cardClass, inputClass, tableHeadClass, textLinkClass } from '../../../shared/utils/styles'
import { useEquipmentList } from '../hooks/useEquipmentList'
import type { EquipmentResponseDto } from '../types/equipment.types'
import { EquipmentForm } from './EquipmentForm'

// HU-06: equipos registrados en el taller. ?cliente=<id>&nombre=<nombre> filtra los de un cliente
export function EquipmentView() {
  const [params, setParams] = useSearchParams()
  const customerId = params.get('cliente')
  const customerName = params.get('nombre')
  const navigate = useNavigate()

  const { search, setSearch, page, setPage, data, loading, error, reload } = useEquipmentList(customerId)
  const [creating, setCreating] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)

  const guardado = (e: EquipmentResponseDto) => {
    setCreating(false)
    setAviso(`Se registró el equipo ${e.brand} ${e.model}.`)
    reload()
  }

  return (
    <div>
      <PageHeader
        title="Equipos"
        subtitle="Celulares, laptops y demás equipos que atiende el taller."
        actions={
          <Button onClick={() => { setAviso(null); setCreating(true) }}>
            <svg className="shrink-0 fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" /></svg>
            <span className="max-xs:sr-only">Nuevo equipo</span>
          </Button>
        }
      />

      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input type="search" placeholder="Buscar por IMEI o N° de serie…" value={search}
          onChange={(e) => setSearch(e.target.value)} className={`${inputClass()} sm:max-w-sm`} aria-label="Buscar equipos" />
        {customerId && (
          <span className="inline-flex items-center gap-2 rounded-full bg-violet-500/20 px-3 py-1 text-sm font-medium text-violet-700 dark:text-violet-400">
            Equipos de {customerName ?? 'un cliente'}
            <button onClick={() => setParams({})} aria-label="Quitar filtro" className="cursor-pointer">✕</button>
          </span>
        )}
      </div>

      {loading && !data && <LoadingState text="Consultando equipos..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!error && data && data.items.length === 0 && (
        <EmptyState title={search || customerId ? 'Ningún equipo coincide con la búsqueda.' : 'Todavía no hay equipos.'}>
          {!search && 'Registre el primero con el botón “Nuevo equipo”.'}
        </EmptyState>
      )}

      {!error && data && data.items.length > 0 && (
        <>
          <div className={cardClass}>
            <header className="px-5 py-4">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">
                Equipos <span className="font-medium text-gray-400 dark:text-gray-500">{data.total}</span>
              </h2>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full table-auto dark:text-gray-300">
                <thead className={tableHeadClass}>
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Equipo</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Identificador</th>
                    <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold md:table-cell">Categoría</th>
                    <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold sm:table-cell">Dueño</th>
                    <th className="whitespace-nowrap px-5 py-3"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody className={`divide-y divide-gray-100 text-sm dark:divide-gray-700/60 ${loading ? 'opacity-60' : ''}`}>
                  {data.items.map((e) => (
                    <tr key={e.id} onClick={() => navigate(`/app/equipos/${e.id}`)}
                      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/20">
                      <td className="whitespace-nowrap px-5 py-3 font-medium text-gray-800 dark:text-gray-100">{e.brand} {e.model}</td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <span className="text-xs text-gray-400 dark:text-gray-500">{e.identifierLabel} </span>
                        <span className="font-mono">{e.identifier}</span>
                      </td>
                      <td className="hidden whitespace-nowrap px-5 py-3 md:table-cell">{e.categoryName}</td>
                      <td className="hidden whitespace-nowrap px-5 py-3 sm:table-cell">
                        {e.customerName ?? <span className="text-gray-400 dark:text-gray-500">Del taller</span>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <Link to={`/app/equipos/${e.id}`} onClick={(ev) => ev.stopPropagation()} className={textLinkClass}>Ver</Link>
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

      <Modal title="Nuevo equipo" open={creating} onClose={() => setCreating(false)}>
        <EquipmentForm
          initialCustomer={customerId ? { id: customerId, name: customerName ?? 'Cliente' } : null}
          onSaved={guardado} onCancel={() => setCreating(false)} />
      </Modal>
    </div>
  )
}
