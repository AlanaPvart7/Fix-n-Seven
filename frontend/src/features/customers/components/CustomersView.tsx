import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { Pagination } from '../../../shared/components/Pagination'
import { cardClass, inputClass, tableHeadClass } from '../../../shared/utils/styles'
import { useCustomers } from '../hooks/useCustomers'
import type { CustomerResponseDto } from '../types/customer.types'
import { CustomerForm } from './CustomerForm'

// HU-05: fichas de clientes del taller
export function CustomersView() {
  const { search, setSearch, page, setPage, data, loading, error, reload } = useCustomers()
  const [editing, setEditing] = useState<CustomerResponseDto | null>(null)
  const [creating, setCreating] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)

  const cerrar = () => { setEditing(null); setCreating(false) }
  const guardado = (c: CustomerResponseDto) => {
    setAviso(editing ? `Se actualizó a ${c.fullName}.` : `Se registró a ${c.fullName}.`)
    cerrar()
    reload()
  }

  return (
    <div>
      <PageHeader
        title="Clientes"
        subtitle="Las personas que traen equipos al taller."
        actions={
          <Button onClick={() => { setAviso(null); setCreating(true) }}>
            <svg className="shrink-0 fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" /></svg>
            <span className="max-xs:sr-only">Nuevo cliente</span>
          </Button>
        }
      />

      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="mb-5">
        <input type="search" placeholder="Buscar por nombre o teléfono…" value={search}
          onChange={(e) => setSearch(e.target.value)} className={`${inputClass()} sm:max-w-sm`} aria-label="Buscar clientes" />
      </div>

      {loading && !data && <LoadingState text="Consultando clientes..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!error && data && data.items.length === 0 && (
        <EmptyState title={search ? 'Ningún cliente coincide con la búsqueda.' : 'Todavía no hay clientes.'}>
          {!search && 'Registre el primero con el botón “Nuevo cliente”.'}
        </EmptyState>
      )}

      {!error && data && data.items.length > 0 && (
        <>
          <div className={`${cardClass} relative`}>
            <header className="px-5 py-4">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">
                Todos los clientes <span className="font-medium text-gray-400 dark:text-gray-500">{data.total}</span>
              </h2>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full table-auto dark:text-gray-300">
                <thead className={tableHeadClass}>
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Nombre</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Teléfono</th>
                    <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold sm:table-cell">Correo</th>
                    <th className="whitespace-nowrap px-5 py-3"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody className={`divide-y divide-gray-100 text-sm dark:divide-gray-700/60 ${loading ? 'opacity-60' : ''}`}>
                  {data.items.map((c) => (
                    <tr key={c.id}>
                      <td className="whitespace-nowrap px-5 py-3">
                        <div className="flex items-center">
                          <span className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-600 dark:text-violet-400">
                            {c.fullName.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase()}
                          </span>
                          <span className="font-medium text-gray-800 dark:text-gray-100">{c.fullName}</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">{c.phone}</td>
                      <td className="hidden whitespace-nowrap px-5 py-3 sm:table-cell">{c.email ?? '—'}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <Link to={`/app/equipos?cliente=${c.id}&nombre=${encodeURIComponent(c.fullName)}`}
                          className="mr-4 font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                          Equipos
                        </Link>
                        <button onClick={() => { setAviso(null); setEditing(c) }}
                          className="cursor-pointer font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400">
                          Editar
                        </button>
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

      <Modal title={editing ? 'Editar cliente' : 'Nuevo cliente'} open={creating || editing !== null} onClose={cerrar}>
        <CustomerForm key={editing?.id ?? 'nuevo'} customer={editing ?? undefined} onSaved={guardado} onCancel={cerrar} />
      </Modal>
    </div>
  )
}
