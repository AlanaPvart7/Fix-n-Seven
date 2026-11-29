import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { ErrorState, LoadingState, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearDinero, formatearFecha } from '../../../shared/utils/format'
import { cardClass, linkButtonSecondaryClass, tableHeadClass, textLinkClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { CertificateStatusBadge, GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import { RevokeCertificateForm } from '../../certificates/components/RevokeCertificateForm'
import type { CertificateResponseDto } from '../../certificates/types/certificate.types'
import { OrderStatusBadge } from '../../orders/components/OrderStatusBadge'
import { ReminderForm } from '../../reminders/components/ReminderForm'
import { getCategoriesAsync, getEquipmentCertificatesAsync, getEquipmentDetailAsync } from '../api/equipmentApi'
import { EquipmentForm } from './EquipmentForm'

function Dato({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm text-gray-800 dark:text-gray-100">{children}</dd>
    </div>
  )
}

// HU-07: ficha del equipo con su historial de ordenes y certificados
export function EquipmentDetailView() {
  const { id = '' } = useParams()
  const { session } = useAuth()
  const role = session?.role
  const puedeEditar = role === 'Admin' || role === 'Reception'
  const puedeRevocar = role === 'Admin' || role === 'Technician'

  const detalle = useFetch(`equipo|${id}`, () => getEquipmentDetailAsync(id))
  const certificados = useFetch(`certs|${id}`, () => getEquipmentCertificatesAsync(id))
  const [editing, setEditing] = useState(false)
  const [recordando, setRecordando] = useState(false)
  const categorias = useFetch(puedeEditar ? 'categorias' : null, getCategoriesAsync)
  const [revoking, setRevoking] = useState<CertificateResponseDto | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const recargar = () => { detalle.reload(); certificados.reload() }

  if (detalle.loading && !detalle.data) return <LoadingState text="Cargando equipo..." />
  if (detalle.error) return <ErrorState message={detalle.error} onRetry={detalle.reload} />
  if (!detalle.data) return null

  const { equipment: eq, orders, activeCertificate: cert } = detalle.data

  return (
    <div>
      <div className="mb-3">
        <Link to={puedeEditar ? '/app/equipos' : '/app'} className={`text-sm ${textLinkClass}`}>← Volver</Link>
      </div>
      <PageHeader
        title={`${eq.brand} ${eq.model}`}
        subtitle={`${eq.categoryName} · ${eq.identifierLabel}: ${eq.identifier}`}
        actions={puedeEditar && (
          <>
            <Button variant="secondary" onClick={() => { setAviso(null); setEditing(true) }}>Editar equipo</Button>
            <Button variant="secondary" onClick={() => { setAviso(null); setRecordando(true) }}>Recordatorio</Button>
            <Link className="btn bg-violet-500 text-white hover:bg-violet-600"
              to={`/app/ordenes?nueva=${eq.id}&equipo=${encodeURIComponent(`${eq.brand} ${eq.model} · ${eq.identifier}`)}`}>
              Abrir orden
            </Link>
          </>
        )}
      />

      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Datos */}
        <section className={`${cardClass} p-5`}>
          <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">Datos del equipo</h2>
          <dl className="grid grid-cols-2 gap-4">
            <Dato label="Dueño">{eq.customerName ?? 'Del taller'}</Dato>
            <Dato label="Categoría">{eq.categoryName}</Dato>
            <Dato label={eq.identifierLabel}><span className="font-mono">{eq.identifier}</span></Dato>
            <Dato label="Uso actual">{eq.currentUsage !== null ? `${eq.currentUsage} h` : '—'}</Dato>
          </dl>
          {puedeEditar && eq.customerId && (
            <Link to={`/app/equipos?cliente=${eq.customerId}&nombre=${encodeURIComponent(eq.customerName ?? '')}`}
              className={`mt-5 inline-block text-sm ${textLinkClass}`}>
              Ver otros equipos de este cliente
            </Link>
          )}
        </section>

        {/* Certificado activo */}
        <section className={`${cardClass} p-5 lg:col-span-2 ${cert ? `border-l-4 ${cert.status === 'Vigente' ? 'border-green-500' : 'border-yellow-500'}` : ''}`}>
          <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">Certificado de estado</h2>
          {!cert ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Este equipo no tiene un certificado activo. Se emite desde una orden de servicio cerrada.
            </p>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <GradeBadge grade={cert.grade} score={cert.score} />
                <CertificateStatusBadge status={cert.status} />
              </div>
              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Dato label="Código"><span className="font-mono">{cert.verificationCode}</span></Dato>
                <Dato label="Técnico">{cert.technicianName}</Dato>
                <Dato label="Emitido">{formatearFecha(cert.issuedAt)}</Dato>
                <Dato label="Vence">{formatearFecha(cert.expiresAt)}</Dato>
              </dl>
              {cert.publicSummary && <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">{cert.publicSummary}</p>}
              <div className="mt-5 flex flex-wrap gap-2">
                <a href={`/verificar/${cert.verificationCode}`} target="_blank" rel="noreferrer" className={linkButtonSecondaryClass}>
                  Ver página del QR ↗
                </a>
                {puedeRevocar && (
                  <Button variant="danger" onClick={() => { setAviso(null); setRevoking(cert) }}>Revocar</Button>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Historial de ordenes */}
      <section className={`${cardClass} mt-6`}>
        <header className="px-5 py-4">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">
            Historial de órdenes <span className="font-medium text-gray-400 dark:text-gray-500">{orders.length}</span>
          </h2>
        </header>
        {orders.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-gray-500 dark:text-gray-400">Todavía no hay órdenes de servicio para este equipo.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto text-sm dark:text-gray-300">
              <thead className={tableHeadClass}>
                <tr>
                  <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Fecha</th>
                  <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Estado</th>
                  <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold sm:table-cell">Técnico</th>
                  <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="whitespace-nowrap px-5 py-3">
                      <Link to={`/app/ordenes/${o.id}`} className={textLinkClass}>{formatearFecha(o.createdAt)}</Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3"><OrderStatusBadge status={o.status} /></td>
                    <td className="hidden whitespace-nowrap px-5 py-3 sm:table-cell">{o.technicianName ?? 'Sin asignar'}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-medium">{formatearDinero(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Historial de certificados */}
      <section className={`${cardClass} mt-6`}>
        <header className="px-5 py-4">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">Historial de certificados</h2>
        </header>
        {certificados.error && <div className="px-5 pb-5"><ErrorState message={certificados.error} onRetry={certificados.reload} /></div>}
        {certificados.data && certificados.data.length === 0 && (
          <p className="px-5 pb-5 text-sm text-gray-500 dark:text-gray-400">No se han emitido certificados para este equipo.</p>
        )}
        {certificados.data && certificados.data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full table-auto text-sm dark:text-gray-300">
              <thead className={tableHeadClass}>
                <tr>
                  <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Código</th>
                  <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Nivel</th>
                  <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Estado</th>
                  <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold md:table-cell">Emitido</th>
                  <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold md:table-cell">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {certificados.data.map((c) => (
                  <tr key={c.id}>
                    <td className="whitespace-nowrap px-5 py-3 font-mono">{c.verificationCode}</td>
                    <td className="whitespace-nowrap px-5 py-3"><GradeBadge grade={c.grade} score={c.score} /></td>
                    <td className="whitespace-nowrap px-5 py-3"><CertificateStatusBadge status={c.status} /></td>
                    <td className="hidden whitespace-nowrap px-5 py-3 md:table-cell">{formatearFecha(c.issuedAt)}</td>
                    <td className="hidden px-5 py-3 text-gray-500 md:table-cell dark:text-gray-400">
                      {c.status === 'Revocado' ? `Revocado: ${c.revocationReason ?? ''}` : `Vence ${formatearFecha(c.expiresAt)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!certificados.data && !certificados.error && <p className="px-5 pb-5 text-sm text-gray-500">Cargando…</p>}
      </section>

      <Modal title="Editar equipo" open={editing} onClose={() => setEditing(false)}>
        <EquipmentForm equipment={eq} onCancel={() => setEditing(false)}
          onSaved={() => { setEditing(false); setAviso('Se guardaron los cambios del equipo.'); recargar() }} />
      </Modal>

      <Modal title="Programar recordatorio" open={recordando} onClose={() => setRecordando(false)}>
        <ReminderForm
          initialEquipment={{ id: eq.id, description: `${eq.brand} ${eq.model} · ${eq.identifier}` }}
          measuresHours={categorias.data?.find((c) => c.id === eq.categoryId)?.usageUnit === 'Horas'}
          onCancel={() => setRecordando(false)}
          onSaved={() => { setRecordando(false); setAviso('Se programó el recordatorio. Aparecerá en “Recordatorios”.') }} />
      </Modal>

      <Modal title="Revocar certificado" open={revoking !== null} onClose={() => setRevoking(null)}>
        {revoking && (
          <RevokeCertificateForm certificateId={revoking.id} verificationCode={revoking.verificationCode}
            onCancel={() => setRevoking(null)}
            onRevoked={() => { setRevoking(null); setAviso('El certificado fue revocado.'); recargar() }} />
        )}
      </Modal>
    </div>
  )
}
