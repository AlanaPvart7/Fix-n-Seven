import { useState } from 'react'
import { Button } from '../../../shared/components/Button'
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { Pagination } from '../../../shared/components/Pagination'
import { inputClass } from '../../../shared/utils/styles'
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
        actions={<Button onClick={() => { setAviso(null); setCreating(true) }}>+ Nuevo cliente</Button>}
      />

      <div className="mb-4"><SuccessBanner message={aviso} /></div>

      <input
        type="search"
        placeholder="🔍 Buscar por nombre o teléfono..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={`${inputClass()} mb-6 sm:max-w-md`}
      />

      {loading && !data && <LoadingState text="Consultando clientes..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!error && data && data.items.length === 0 && (
        <EmptyState title={search ? 'Ningún cliente coincide con la búsqueda.' : 'Todavía no hay clientes.'}>
          {!search && 'Registre el primero con el botón “Nuevo cliente”.'}
        </EmptyState>
      )}

      {!error && data && data.items.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Teléfono</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Correo</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-slate-800 ${loading ? 'opacity-60' : ''}`}>
                {data.items.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium text-white">{c.fullName}</td>
                    <td className="px-4 py-3 text-slate-300">{c.phone}</td>
                    <td className="hidden px-4 py-3 text-slate-400 sm:table-cell">{c.email ?? '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" className="px-3 py-1.5 text-xs" onClick={() => { setAviso(null); setEditing(c) }}>
                        Editar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
