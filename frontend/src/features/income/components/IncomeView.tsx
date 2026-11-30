import { useState } from 'react'
import { EmptyState, ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { PageHeader } from '../../../shared/components/PageHeader'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearDinero, formatearFechaSola, hoyHonduras } from '../../../shared/utils/format'
import { cardClass, inputClass, selectClass, tableHeadClass } from '../../../shared/utils/styles'
import { getIncomeReportAsync } from '../api/incomeApi'
import type { IncomeGroupBy } from '../types/income.types'

const haceDias = (dias: number) => {
  const [y, m, d] = hoyHonduras().split('-').map(Number)
  const f = new Date(y, m - 1, d - dias)
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
}

const etiquetaPeriodo = (iso: string, groupBy: IncomeGroupBy) => {
  if (groupBy === 'day') return formatearFechaSola(iso)
  const [y, m] = iso.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('es-HN', { month: 'short', year: 'numeric' })
}

function Kpi({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className={`${cardClass} p-5`}>
      <p className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tone}`}>{value}</p>
    </div>
  )
}

// HU-21: ingresos calculados a partir de ordenes cerradas y pagos (no se guardan)
export function IncomeView() {
  const [from, setFrom] = useState(haceDias(29))
  const [to, setTo] = useState(hoyHonduras())
  const [groupBy, setGroupBy] = useState<IncomeGroupBy>('day')
  const { data, loading, error, reload } = useFetch(`ingresos|${from}|${to}|${groupBy}`, () => getIncomeReportAsync(from, to, groupBy))

  const maximo = (data?.byPeriod ?? []).reduce((m, p) => Math.max(m, p.revenue, p.collected), 1)
  const pendiente = data ? Math.max(0, data.totalRevenue - data.totalCollected) : 0

  return (
    <div>
      <PageHeader title="Ingresos" subtitle="Lo facturado en órdenes cerradas y lo cobrado en pagos, por periodo y por técnico." />

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
          Desde
          <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className={`${inputClass()} mt-1`} />
        </label>
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
          Hasta
          <input type="date" value={to} min={from} max={hoyHonduras()} onChange={(e) => setTo(e.target.value)} className={`${inputClass()} mt-1`} />
        </label>
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">
          Agrupar por
          <select value={groupBy} onChange={(e) => setGroupBy(e.target.value as IncomeGroupBy)} className={`${selectClass()} mt-1`}>
            <option value="day">Día</option>
            <option value="month">Mes</option>
          </select>
        </label>
        <div className="flex gap-2 pb-0.5">
          {[{ l: '7 días', d: 6 }, { l: '30 días', d: 29 }, { l: '1 año', d: 364 }].map((r) => (
            <button key={r.l} onClick={() => { setFrom(haceDias(r.d)); setTo(hoyHonduras()); setGroupBy(r.d > 60 ? 'month' : 'day') }}
              className="btn-sm cursor-pointer rounded-full border border-gray-200 bg-white px-3 text-gray-500 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-400">
              {r.l}
            </button>
          ))}
        </div>
      </div>

      {loading && !data && <LoadingState text="Calculando ingresos..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!error && data && (
        <div className={`space-y-6 ${loading ? 'opacity-60' : ''}`}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="Facturado" value={formatearDinero(data.totalRevenue)} tone="text-gray-800 dark:text-gray-100" />
            <Kpi label="Cobrado" value={formatearDinero(data.totalCollected)} tone="text-green-600 dark:text-green-400" />
            <Kpi label="Por cobrar" value={formatearDinero(pendiente)} tone={pendiente > 0 ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-800 dark:text-gray-100'} />
            <Kpi label="Órdenes cerradas" value={String(data.closedOrders)} tone="text-violet-600 dark:text-violet-400" />
          </div>

          {data.byPeriod.length === 0 ? (
            <EmptyState title="No hubo órdenes cerradas ni pagos en ese rango." />
          ) : (
            <section className={`${cardClass} p-5`}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold text-gray-800 dark:text-gray-100">Por {groupBy === 'day' ? 'día' : 'mes'}</h2>
                <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-violet-500" />Facturado</span>
                  <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-green-500" />Cobrado</span>
                </div>
              </div>
              <ul className="space-y-3">
                {data.byPeriod.map((p) => (
                  <li key={p.periodStart} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 text-sm sm:grid-cols-[8rem_1fr_7rem]">
                    <span className="text-gray-500 dark:text-gray-400">{etiquetaPeriodo(p.periodStart, data.groupBy)}</span>
                    <div className="space-y-1" title={`Facturado ${formatearDinero(p.revenue)} · Cobrado ${formatearDinero(p.collected)} · ${p.closedOrders} orden(es)`}>
                      <div className="h-2.5 rounded-r bg-violet-500" style={{ width: `${(p.revenue / maximo) * 100}%`, minWidth: p.revenue > 0 ? 4 : 0 }} />
                      <div className="h-2.5 rounded-r bg-green-500" style={{ width: `${(p.collected / maximo) * 100}%`, minWidth: p.collected > 0 ? 4 : 0 }} />
                    </div>
                    <span className="hidden text-right font-medium text-gray-800 sm:block dark:text-gray-100">{formatearDinero(p.revenue)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {data.byTechnician.length > 0 && (
            <section className={cardClass}>
              <header className="px-5 py-4"><h2 className="font-semibold text-gray-800 dark:text-gray-100">Por técnico</h2></header>
              <div className="overflow-x-auto">
                <table className="w-full table-auto text-sm dark:text-gray-300">
                  <thead className={tableHeadClass}>
                    <tr>
                      <th className="px-5 py-3 text-left font-semibold">Técnico</th>
                      <th className="px-5 py-3 text-right font-semibold">Órdenes</th>
                      <th className="px-5 py-3 text-right font-semibold">Facturado</th>
                      <th className="hidden px-5 py-3 text-right font-semibold sm:table-cell">% del total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                    {data.byTechnician.map((t) => (
                      <tr key={t.technicianId ?? 'sin'}>
                        <td className="px-5 py-3 font-medium text-gray-800 dark:text-gray-100">{t.technicianName}</td>
                        <td className="px-5 py-3 text-right">{t.closedOrders}</td>
                        <td className="px-5 py-3 text-right font-medium">{formatearDinero(t.revenue)}</td>
                        <td className="hidden px-5 py-3 text-right sm:table-cell">
                          {data.totalRevenue > 0 ? `${Math.round((t.revenue / data.totalRevenue) * 100)} %` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
