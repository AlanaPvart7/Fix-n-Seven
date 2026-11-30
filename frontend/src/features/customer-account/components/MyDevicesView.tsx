import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { EmptyState, ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { Pagination } from '../../../shared/components/Pagination'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFecha } from '../../../shared/utils/format'
import { cardClass } from '../../../shared/utils/styles'
import { CertificateStatusBadge, GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import { getMyDevicesAsync } from '../api/myDevicesApi'
import { LinkDeviceForm } from './LinkDeviceForm'

// Mis equipos: los que el comprador vinculo con el codigo del dueño
export function MyDevicesView() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch(`mis-equipos|${page}`, () => getMyDevicesAsync(page))
  const [linking, setLinking] = useState(false)

  return (
    <div>
      <PageHeader title="Mis equipos" subtitle="Sus equipos certificados: información, fotos y transferencia al venderlos."
        actions={<Button variant="accent" onClick={() => setLinking(true)}>+ Vincular equipo</Button>} />

      {loading && !data && <LoadingState text="Cargando sus equipos..." />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!error && data && data.items.length === 0 && (
        <EmptyState title="Todavía no tiene equipos vinculados.">
          Use el código del certificado y el código privado que le dio el taller (o el de transferencia del dueño anterior).
        </EmptyState>
      )}

      {!error && data && data.items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.items.map((d) => {
              const c = d.certificate
              return (
                <Link key={d.id} to={`/mi-cuenta/equipos/${d.id}`}
                  className={`${cardClass} block p-5 transition hover:shadow-md ${c ? `border-l-4 ${c.status === 'Vigente' ? 'border-green-500' : 'border-red-500'}` : ''}`}>
                  <p className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">{d.equipmentType}</p>
                  <h2 className="mt-1 text-lg font-bold text-gray-800 dark:text-gray-100">{d.alias ?? `${d.brand} ${d.model}`}</h2>
                  {d.alias && <p className="text-sm text-gray-500 dark:text-gray-400">{d.brand} {d.model}</p>}
                  {c ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <CertificateStatusBadge status={c.status} />
                      <GradeBadge grade={c.grade} score={c.score} />
                      <span className="text-xs text-gray-500 dark:text-gray-400">vence {formatearFecha(c.expiresAt)}</span>
                    </div>
                  ) : <p className="mt-3 text-sm text-gray-500">Sin certificado.</p>}
                  <p className="mt-3 text-xs text-gray-400">{d.files.length} archivo(s){d.showInPublicView && ' · visible en el QR'}</p>
                </Link>
              )
            })}
          </div>
          <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={setPage} />
        </>
      )}

      <Modal title="Vincular un equipo" open={linking} onClose={() => setLinking(false)}>
        <LinkDeviceForm onCancel={() => setLinking(false)} onSaved={(d) => { setLinking(false); navigate(`/mi-cuenta/equipos/${d.id}`) }} />
      </Modal>
    </div>
  )
}
