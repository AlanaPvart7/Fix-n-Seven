import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFechaHora } from '../../../shared/utils/format'
import { cardClass, inputClass } from '../../../shared/utils/styles'
import { getPublicReportStatusAsync } from '../api/reportsApi'
import { AttachmentUploader } from './AttachmentUploader'
import { ReportStatusBadge } from './ReportStatusBadge'

// Consulta sin cuenta: /seguimiento (buscar) y /seguimiento/:trackingCode (estado)
export function PublicReportStatusView() {
  const { trackingCode } = useParams()
  const navigate = useNavigate()
  const [codigo, setCodigo] = useState(trackingCode ?? '')
  const estado = useFetch(trackingCode ? `seguimiento|${trackingCode}` : null, () => getPublicReportStatusAsync(trackingCode ?? ''))

  const buscar = (e: FormEvent) => {
    e.preventDefault()
    const limpio = codigo.trim().toUpperCase()
    if (limpio) navigate(`/seguimiento/${encodeURIComponent(limpio)}`)
  }

  const r = estado.data
  const resuelto = r?.status === 'Aceptado' || r?.status === 'Rechazado'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Seguimiento de reporte</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Escriba el código que recibió al reportar un certificado.</p>
      </div>
      <form onSubmit={buscar} className="flex gap-2">
        <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código de seguimiento"
          className={`${inputClass()} font-mono uppercase`} aria-label="Código de seguimiento" />
        <Button type="submit" variant="accent" disabled={!codigo.trim()}>Consultar</Button>
      </form>

      {estado.loading && <LoadingState text="Consultando..." />}
      {estado.error && (
        <ErrorState message={estado.error.includes('No se encontró') ? `No existe un reporte con el código ${trackingCode}.` : estado.error} />
      )}
      {r && !estado.loading && (
        <>
          <div className={`${cardClass} p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-lg font-semibold text-gray-800 dark:text-gray-100">{r.trackingCode}</p>
              <ReportStatusBadge status={r.status} />
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Enviado el {formatearFechaHora(r.createdAt)} · {r.attachmentCount} archivo(s) adjunto(s)
            </p>
            {resuelto ? (
              <div className="mt-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-900/30">
                <p className="text-xs font-semibold uppercase text-gray-400">Respuesta del taller · {formatearFechaHora(r.resolvedAt)}</p>
                <p className="mt-1 whitespace-pre-line text-sm text-gray-800 dark:text-gray-100">{r.resolution}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">El taller todavía está revisando su reporte.</p>
            )}
          </div>
          {!resuelto && (
            <div className={`${cardClass} p-5`}>
              <h2 className="mb-3 font-semibold text-gray-800 dark:text-gray-100">Agregar más pruebas</h2>
              <AttachmentUploader trackingCode={r.trackingCode} alreadyUploaded={r.attachmentCount} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
