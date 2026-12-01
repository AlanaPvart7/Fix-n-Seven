import { useState } from 'react'
import { Badge } from '../../../shared/components/Badge'
import { Button } from '../../../shared/components/Button'
import { EmptyState, ErrorState, LoadingState, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { useFetch } from '../../../shared/hooks/useFetch'
import { cardClass, tableHeadClass } from '../../../shared/utils/styles'
import { getCategoriesAsync } from '../api/equipmentApi'
import type { EquipmentCategoryResponseDto } from '../types/equipment.types'
import { CategoryForm } from './CategoryForm'

// Rubros de equipos que atiende el taller (solo Admin)
export function CategoriesView() {
  const { data, loading, error, reload } = useFetch('categorias', getCategoriesAsync)
  const [editing, setEditing] = useState<EquipmentCategoryResponseDto | null>(null)
  const [creating, setCreating] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)

  const cerrar = () => { setEditing(null); setCreating(false) }
  const guardado = (c: EquipmentCategoryResponseDto) => {
    setAviso(editing ? `Se actualizó la categoría ${c.name}.` : `Se creó la categoría ${c.name}.`)
    cerrar()
    reload()
  }

  return (
    <div>
      <PageHeader
        title="Tipos de equipo"
        subtitle="Celular, laptop, consola… y cómo se identifica cada uno (IMEI, N° de serie). Aparecen al recibir un equipo."
        actions={
          <Button onClick={() => { setAviso(null); setCreating(true) }}>
            <svg className="shrink-0 fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" /></svg>
            <span className="max-xs:sr-only">Nueva categoría</span>
          </Button>
        }
      />

      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}
      {loading && !data && <LoadingState text="Consultando categorías..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!error && data && data.length === 0 && (
        <EmptyState title="Todavía no hay categorías.">Cree la primera (por ejemplo “Celular” con IMEI).</EmptyState>
      )}

      {!error && data && data.length > 0 && (
        <div className={cardClass}>
          <div className="overflow-x-auto">
            <table className="w-full table-auto text-sm dark:text-gray-300">
              <thead className={tableHeadClass}>
                <tr>
                  <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Nombre</th>
                  <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Identificador</th>
                  <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Medida de uso</th>
                  <th className="whitespace-nowrap px-5 py-3"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-gray-100 dark:divide-gray-700/60 ${loading ? 'opacity-60' : ''}`}>
                {data.map((c) => (
                  <tr key={c.id}>
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-gray-800 dark:text-gray-100">{c.name}</td>
                    <td className="whitespace-nowrap px-5 py-3">{c.identifierLabel}</td>
                    <td className="whitespace-nowrap px-5 py-3"><Badge tone={c.usageUnit === 'Horas' ? 'sky' : 'gray'}>{c.usageUnit}</Badge></td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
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
      )}

      <Modal title={editing ? 'Editar categoría' : 'Nueva categoría'} open={creating || editing !== null} onClose={cerrar}>
        <CategoryForm key={editing?.id ?? 'nueva'} category={editing ?? undefined} onSaved={guardado} onCancel={cerrar} />
      </Modal>
    </div>
  )
}
