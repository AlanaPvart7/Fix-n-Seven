import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { PageHeader } from '../../../shared/components/PageHeader'
import { GLOSARIO } from '../../../shared/utils/glossary'
import { Pagination } from '../../../shared/components/Pagination'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFecha } from '../../../shared/utils/format'
import { cardClass, tableHeadClass, textLinkClass } from '../../../shared/utils/styles'
import { getReportsAsync } from '../api/reportsApi'
import { REPORT_REASON_LABELS, type ReportStatus } from '../types/report.types'
import { ReportStatusBadge } from './ReportStatusBadge'

const pestanas: { value: ReportStatus | ''; label: string }[] = [
  { value: '', label: 'Todos' },
  { value: 'Recibido', label: 'Recibidos' },
  { value: 'EnRevision', label: 'En revisión' },
  { value: 'Aceptado', label: 'Aceptados' },
  { value: 'Rechazado', label: 'Rechazados' },
]

// Reportes que compradores o distribuidores hicieron sobre los certificados del taller
export function ReportsView() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<ReportStatus | ''>('')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch(`reportes|${status}|${page}`, () => getReportsAsync(status, page))

  return (
    <div>
      <PageHeader title="Reportes de certificados" help={GLOSARIO.reporte} subtitle="Avisos de compradores o distribuidores que dicen que un certificado no coincide con el equipo." />

      <ul className="mb-5 flex flex-wrap gap-2">
        {pestanas.map((p) => (
          <li key={p.label}>
            <button onClick={() => { setStatus(p.value); setPage(1) }}
              className={`btn-sm cursor-pointer rounded-full border px-3 ${status === p.value
                ? 'border-transparent bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-800'
                : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-400 dark:hover:border-gray-600'}`}>
              {p.label}
            </button>
          </li>
        ))}
      </ul>

      {loading && !data && <LoadingState text="Consultando reportes..." />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!error && data && data.items.length === 0 && (
        <EmptyState title={status ? 'No hay reportes con ese estado.' : 'No han reportado ningún certificado.'}>
          {!status && 'Cuando alguien reporte un problema desde la página del QR aparecerá aquí.'}
        </EmptyState>
      )}

      {!error && data && data.items.length > 0 && (
        <>
          <div className={cardClass}>
            <div className="overflow-x-auto">
              <table className="w-full table-auto text-sm dark:text-gray-300">
                <thead className={tableHeadClass}>
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Fecha</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Certificado</th>
                    <th className="hidden px-5 py-3 text-left font-semibold md:table-cell">Motivo</th>
                    <th className="hidden whitespace-nowrap px-5 py-3 text-left font-semibold sm:table-cell">Reportado por</th>
                    <th className="whitespace-nowrap px-5 py-3 text-left font-semibold">Estado</th>
                    <th className="whitespace-nowrap px-5 py-3"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody className={`divide-y divide-gray-100 dark:divide-gray-700/60 ${loading ? 'opacity-60' : ''}`}>
                  {data.items.map((r) => (
                    <tr key={r.id} onClick={() => navigate(`/app/reportes/${r.id}`)} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/20">
                      <td className="whitespace-nowrap px-5 py-3">{formatearFecha(r.createdAt)}</td>
                      <td className="whitespace-nowrap px-5 py-3 font-mono">{r.verificationCode}</td>
                      <td className="hidden px-5 py-3 md:table-cell">{REPORT_REASON_LABELS[r.reason] ?? r.reason}</td>
                      <td className="hidden whitespace-nowrap px-5 py-3 sm:table-cell">
                        {r.reporterName} <span className="text-xs text-gray-400">({r.reporterType})</span>
                        {r.attachmentCount > 0 && <span className="ml-2 text-xs text-gray-400">📎 {r.attachmentCount}</span>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3"><ReportStatusBadge status={r.status} /></td>
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <Link to={`/app/reportes/${r.id}`} onClick={(e) => e.stopPropagation()} className={textLinkClass}>Ver</Link>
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
    </div>
  )
}
