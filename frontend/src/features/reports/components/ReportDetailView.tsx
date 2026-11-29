import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFecha, formatearFechaHora } from '../../../shared/utils/format'
import { cardClass, linkButtonSecondaryClass, textLinkClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { CertificateStatusBadge, GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import { downloadAttachmentAsync, getReportAsync, reviewReportAsync } from '../api/reportsApi'
import { REPORT_REASON_LABELS, type AttachmentResponseDto } from '../types/report.types'
import { ReportStatusBadge } from './ReportStatusBadge'
import { ResolveReportForm } from './ResolveReportForm'

function Dato({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm text-gray-800 dark:text-gray-100">{children}</dd>
    </div>
  )
}

const tamano = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

const icono: Record<string, string> = { Foto: '🖼️', PDF: '📄', Video: '🎬', Documento: '📝' }

export function ReportDetailView() {
  const { id = '' } = useParams()
  const { session } = useAuth()
  const esAdmin = session?.role === 'Admin'
  const reporte = useFetch(`reporte|${id}`, () => getReportAsync(id))
  const [resolviendo, setResolviendo] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [accion, setAccion] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })
  const [bajando, setBajando] = useState<string | null>(null)

  const pasarARevision = async () => {
    setAccion({ loading: true, error: null })
    try {
      await reviewReportAsync(id)
      setAccion({ loading: false, error: null })
      setAviso('El reporte está en revisión.')
      reporte.reload()
    } catch (e) {
      setAccion({ loading: false, error: extraerMensajeErrorBackend(e) })
    }
  }

  const bajar = async (a: AttachmentResponseDto) => {
    setBajando(a.id)
    setAccion((s) => ({ ...s, error: null }))
    try {
      await downloadAttachmentAsync(id, a)
    } catch (e) {
      setAccion((s) => ({ ...s, error: extraerMensajeErrorBackend(e) }))
    } finally {
      setBajando(null)
    }
  }

  if (reporte.loading && !reporte.data) return <LoadingState text="Cargando reporte..." />
  if (reporte.error) return <ErrorState message={reporte.error} onRetry={reporte.reload} />
  if (!reporte.data) return null

  const r = reporte.data
  const c = r.certificate
  const resuelto = r.status === 'Aceptado' || r.status === 'Rechazado'

  return (
    <div>
      {esAdmin && <div className="mb-3"><Link to="/app/reportes" className={`text-sm ${textLinkClass}`}>← Reportes</Link></div>}

      <div className="mb-8 sm:flex sm:items-start sm:justify-between">
        <div className="mb-4 sm:mb-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
              Reporte <span className="font-mono text-gray-400 dark:text-gray-500">{r.trackingCode}</span>
            </h1>
            <ReportStatusBadge status={r.status} />
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Recibido el {formatearFechaHora(r.createdAt)}</p>
        </div>
        {esAdmin && !resuelto && (
          <div className="flex flex-wrap gap-2">
            {r.status === 'Recibido' && (
              <Button variant="secondary" onClick={pasarARevision} loading={accion.loading}>Pasar a revisión</Button>
            )}
            <Button variant="accent" onClick={() => { setAviso(null); setResolviendo(true) }}>Resolver</Button>
          </div>
        )}
      </div>

      {accion.error && <div className="mb-4"><ServerErrorBanner message={accion.error} /></div>}
      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className={`${cardClass} p-5`}>
            <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">{REPORT_REASON_LABELS[r.reason] ?? r.reason}</h2>
            <p className="whitespace-pre-line text-sm text-gray-700 dark:text-gray-300">{r.description}</p>
          </section>

          <section className={`${cardClass} p-5`}>
            <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">Pruebas adjuntas <span className="text-gray-400">{r.attachments.length}</span></h2>
            {r.attachments.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">No adjuntaron archivos.</p>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {r.attachments.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="min-w-0 truncate">
                      <span className="mr-2">{icono[a.fileKind] ?? '📎'}</span>
                      <span className="font-medium text-gray-800 dark:text-gray-100">{a.fileName}</span>
                      <span className="ml-2 text-xs text-gray-400">{a.fileKind} · {tamano(a.sizeBytes)}</span>
                    </span>
                    <button onClick={() => bajar(a)} disabled={bajando === a.id} className={`shrink-0 cursor-pointer ${textLinkClass}`}>
                      {bajando === a.id ? 'Bajando…' : 'Descargar'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {resuelto && (
            <section className={`${cardClass} border-l-4 p-5 ${r.status === 'Aceptado' ? 'border-green-500' : 'border-gray-400'}`}>
              <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">Decisión</h2>
              <dl className="space-y-3">
                <Dato label="Explicación">{r.resolution ?? '—'}</Dato>
                <Dato label="Resuelto por">{r.resolvedByName ?? '—'} · {formatearFechaHora(r.resolvedAt)}</Dato>
              </dl>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className={`${cardClass} p-5`}>
            <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">Quién reporta</h2>
            <dl className="space-y-3">
              <Dato label="Nombre">{r.reporterName} <span className="text-xs text-gray-400">({r.reporterType})</span></Dato>
              <Dato label="Correo"><a href={`mailto:${r.reporterEmail}`} className={textLinkClass}>{r.reporterEmail}</a></Dato>
              {r.reporterPhone && <Dato label="Teléfono">{r.reporterPhone}</Dato>}
            </dl>
          </section>

          <section className={`${cardClass} p-5`}>
            <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">Certificado reportado</h2>
            <div className="mb-3 flex flex-wrap gap-2">
              <GradeBadge grade={c.grade} score={c.score} />
              <CertificateStatusBadge status={c.status} />
            </div>
            <dl className="space-y-3">
              <Dato label="Código"><span className="font-mono">{c.verificationCode}</span></Dato>
              <Dato label="Técnico">{c.technicianName}</Dato>
              <Dato label="Emitido">{formatearFecha(c.issuedAt)}</Dato>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`/verificar/${c.verificationCode}`} target="_blank" rel="noreferrer" className={linkButtonSecondaryClass}>QR ↗</a>
              <Link to={`/app/equipos/${c.equipmentId}`} className={linkButtonSecondaryClass}>Ficha del equipo</Link>
            </div>
          </section>
        </div>
      </div>

      <Modal title="Resolver reporte" open={resolviendo} onClose={() => setResolviendo(false)} wide>
        <ResolveReportForm reportId={r.id} certificateIsRevoked={c.status === 'Revocado'} onCancel={() => setResolviendo(false)}
          onSaved={() => { setResolviendo(false); setAviso('Se guardó la decisión.'); reporte.reload() }} />
      </Modal>
    </div>
  )
}
