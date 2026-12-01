import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../../shared/components/Badge'
import { Button } from '../../../shared/components/Button'
import { EmptyState, ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { GLOSARIO } from '../../../shared/utils/glossary'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFechaSola } from '../../../shared/utils/format'
import { cardClass, selectClass, textLinkClass } from '../../../shared/utils/styles'
import { deleteReminderAsync, getUpcomingRemindersAsync } from '../api/remindersApi'
import type { ReminderResponseDto } from '../types/reminder.types'
import { ReminderForm } from './ReminderForm'

function Cuando({ r }: { r: ReminderResponseDto }) {
  if (r.daysLeft === null) {
    return <Badge tone={r.isOverdue ? 'red' : 'sky'}>{r.isOverdue ? 'Alcanzó las horas' : 'Por horas de uso'}</Badge>
  }
  if (r.daysLeft < 0) return <Badge tone="red">Venció hace {-r.daysLeft} {r.daysLeft === -1 ? 'día' : 'días'}</Badge>
  if (r.daysLeft === 0) return <Badge tone="yellow">Hoy</Badge>
  return <Badge tone={r.daysLeft <= 7 ? 'yellow' : 'gray'}>En {r.daysLeft} {r.daysLeft === 1 ? 'día' : 'días'}</Badge>
}

// HU-17: a quien hay que llamar para su proximo mantenimiento
export function RemindersView() {
  const [days, setDays] = useState(30)
  const { data, loading, error, reload } = useFetch(`recordatorios|${days}`, () => getUpcomingRemindersAsync(days))
  const [creating, setCreating] = useState(false)
  const [quitando, setQuitando] = useState<ReminderResponseDto | null>(null)
  const [estadoQuitar, setEstadoQuitar] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })
  const [aviso, setAviso] = useState<string | null>(null)

  const quitar = async () => {
    if (!quitando) return
    setEstadoQuitar({ loading: true, error: null })
    try {
      await deleteReminderAsync(quitando.id)
      setAviso(`Listo: se quitó el recordatorio de ${quitando.customerName ?? quitando.equipmentDescription}.`)
      setQuitando(null)
      setEstadoQuitar({ loading: false, error: null })
      reload()
    } catch (e) {
      setEstadoQuitar({ loading: false, error: extraerMensajeErrorBackend(e) })
    }
  }

  return (
    <div>
      <PageHeader
        title="Recordatorios"
        help={GLOSARIO.recordatorio}
        subtitle="Clientes a quienes llamar para el próximo mantenimiento. Los vencidos aparecen primero."
        actions={
          <Button onClick={() => { setAviso(null); setCreating(true) }}>
            <svg className="shrink-0 fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z" /></svg>
            <span className="max-xs:sr-only">Nuevo recordatorio</span>
          </Button>
        }
      />

      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="mb-5">
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className={`${selectClass()} sm:max-w-64`}
          aria-label="Ventana de días">
          <option value={7}>Próximos 7 días</option>
          <option value={30}>Próximos 30 días</option>
          <option value={90}>Próximos 90 días</option>
          <option value={365}>Próximo año</option>
        </select>
      </div>

      {loading && !data && <LoadingState text="Consultando recordatorios..." />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!error && data && data.length === 0 && (
        <EmptyState title="No hay llamadas pendientes en ese periodo.">Programe uno con “Nuevo recordatorio” o desde la ficha de un equipo.</EmptyState>
      )}

      {!error && data && data.length > 0 && (
        <div className={`grid gap-4 md:grid-cols-2 xl:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
          {data.map((r) => (
            <article key={r.id} className={`${cardClass} flex flex-col p-5 ${r.isOverdue ? 'border-l-4 border-red-500' : ''}`}>
              <div className="mb-3 flex items-start justify-between gap-2">
                <Cuando r={r} />
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {r.dueDate ? formatearFechaSola(r.dueDate) : `${r.currentUsage ?? 0} / ${r.dueUsage} h`}
                </span>
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">{r.reason}</h3>
              <Link to={`/app/equipos/${r.equipmentId}`} className={`mt-1 text-sm ${textLinkClass}`}>
                {r.equipmentDescription} <span className="font-mono text-xs">· {r.identifier}</span>
              </Link>
              <div className="mt-4 flex-1 text-sm">
                {r.customerName ? (
                  <>
                    <p className="font-medium text-gray-800 dark:text-gray-100">{r.customerName}</p>
                    {r.customerPhone && (
                      <a href={`tel:${r.customerPhone}`} className="text-gray-500 hover:text-violet-500 dark:text-gray-400">📞 {r.customerPhone}</a>
                    )}
                  </>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">Equipo del taller</p>
                )}
              </div>
              <div className="mt-4 border-t border-gray-100 pt-3 text-right dark:border-gray-700/60">
                <button onClick={() => { setAviso(null); setEstadoQuitar({ loading: false, error: null }); setQuitando(r) }}
                  className={`cursor-pointer text-sm ${textLinkClass}`}>
                  ✓ Ya se llamó
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal title="Nuevo recordatorio" open={creating} onClose={() => setCreating(false)} wide>
        <ReminderForm onCancel={() => setCreating(false)}
          onSaved={() => { setCreating(false); setAviso('Se programó el recordatorio.'); reload() }} />
      </Modal>

      <Modal title="¿Ya se llamó al cliente?" open={quitando !== null} onClose={() => setQuitando(null)}>
        {quitando && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Se quitará el recordatorio “{quitando.reason}” de {quitando.customerName ?? 'este equipo'}. Si hace falta otro, prográmelo de nuevo.
            </p>
            <ServerErrorBanner message={estadoQuitar.error} />
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
              <Button variant="secondary" onClick={() => setQuitando(null)} disabled={estadoQuitar.loading}>Cancelar</Button>
              <Button variant="accent" onClick={quitar} loading={estadoQuitar.loading}>Sí, quitar</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
