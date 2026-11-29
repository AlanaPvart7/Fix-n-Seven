import { useState } from 'react'
import { Badge, type BadgeTone } from '../../../shared/components/Badge'
import { Button } from '../../../shared/components/Button'
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { Pagination } from '../../../shared/components/Pagination'
import { useFetch } from '../../../shared/hooks/useFetch'
import { ROLE_LABELS } from '../../../shared/utils/roles'
import { cardClass, selectClass, tableHeadClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { getEmployeesAsync } from '../api/employeesApi'
import type { EmployeeResponseDto, EmployeeRole } from '../types/employee.types'
import { CreateEmployeeForm, EditEmployeeForm } from './EmployeeForm'

const roleTone: Record<EmployeeRole, BadgeTone> = { Admin: 'violet', Reception: 'sky', Technician: 'green' }

// Equipo de trabajo del taller (solo Admin)
export function EmployeesView() {
  const { session } = useAuth()
  const [role, setRole] = useState<EmployeeRole | ''>('')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch(`empleados|${role}|${page}`, () => getEmployeesAsync(role, page))
  const [editing, setEditing] = useState<EmployeeResponseDto | null>(null)
  const [creating, setCreating] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)

  const cerrar = () => { setEditing(null); setCreating(false) }
  const guardado = (e: EmployeeResponseDto) => {
    setAviso(editing ? `Se actualizó a ${e.fullName}.` : `Se registró a ${e.fullName} como ${ROLE_LABELS[e.role].toLowerCase()}.`)
    cerrar()
    reload()
  }

  return (
    <div>
      <PageHeader
        title="Equipo de trabajo"
        subtitle="Las cuentas del personal: administradores, recepción y técnicos."
        actions={
          <Button onClick={() => { setAviso(null); setCreating(true) }}>
            <svg className="shrink-0 fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" /></svg>
            <span className="max-xs:sr-only">Nuevo empleado</span>
          </Button>
        }
      />

      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="mb-5">
        <select value={role} onChange={(e) => { setRole(e.target.value as EmployeeRole | ''); setPage(1) }}
          className={`${selectClass()} sm:max-w-56`} aria-label="Filtrar por rol">
          <option value="">Todos los roles</option>
          <option value="Admin">Administradores</option>
          <option value="Reception">Recepción</option>
          <option value="Technician">Técnicos</option>
        </select>
      </div>

      {loading && !data && <LoadingState text="Consultando empleados..." />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!error && data && data.items.length === 0 && <EmptyState title="No hay empleados con ese rol." />}

      {!error && data && data.items.length > 0 && (
        <>
          <div className={cardClass}>
            <div className="overflow-x-auto">
              <table className="w-full table-auto text-sm dark:text-gray-300">
                <thead className={tableHeadClass}>
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Nombre</th>
                    <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold sm:table-cell">Correo</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Rol</th>
                    <th className="whitespace-nowrap px-5 py-3"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody className={`divide-y divide-gray-100 dark:divide-gray-700/60 ${loading ? 'opacity-60' : ''}`}>
                  {data.items.map((e) => (
                    <tr key={e.id}>
                      <td className="whitespace-nowrap px-5 py-3">
                        <div className="flex items-center">
                          <span className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-600 dark:text-violet-400">
                            {e.fullName.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase()}
                          </span>
                          <span className="font-medium text-gray-800 dark:text-gray-100">
                            {e.fullName}
                            {e.email === session?.email && <span className="ml-2 text-xs font-normal text-gray-400">(usted)</span>}
                          </span>
                        </div>
                      </td>
                      <td className="hidden whitespace-nowrap px-5 py-3 sm:table-cell">{e.email}</td>
                      <td className="whitespace-nowrap px-5 py-3"><Badge tone={roleTone[e.role]}>{ROLE_LABELS[e.role]}</Badge></td>
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <button onClick={() => { setAviso(null); setEditing(e) }}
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

      <Modal title="Nuevo empleado" open={creating} onClose={cerrar}>
        <CreateEmployeeForm onSaved={guardado} onCancel={cerrar} />
      </Modal>
      <Modal title="Editar empleado" open={editing !== null} onClose={cerrar}>
        {editing && <EditEmployeeForm key={editing.id} employee={editing} onSaved={guardado} onCancel={cerrar} />}
      </Modal>
    </div>
  )
}
