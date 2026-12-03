import { useState } from 'react'
import { Badge, type BadgeTone } from '../../../shared/components/Badge'
import { Button } from '../../../shared/components/Button'
import { ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { PageHeader } from '../../../shared/components/PageHeader'
import { SupportCard } from '../../../shared/components/SupportCard'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import {
  formatearDolares, formatearFecha, formatearFechaHora, formatearFechaSola, formatearMes,
} from '../../../shared/utils/format'
import { cardClass, tableHeadClass } from '../../../shared/utils/styles'
import { getPlansAsync } from '../../auth/api/authApi'
import type { PlanResponseDto } from '../../auth/types/auth.types'
import { useAuth } from '../../auth/context/useAuth'
import { changePlanAsync, getBillingAsync } from '../api/billingApi'
import type { BillingPaymentMethodDto, BillingStatus, BillingSummaryResponseDto } from '../types/billing.types'
import { PayDialog } from './PayDialog'
import { PaymentMethodForm } from './PaymentMethodForm'

const TONO: Record<BillingStatus, BadgeTone> = { Pagado: 'green', Pendiente: 'yellow', Vencido: 'red' }
const BORDE: Record<BillingStatus, string> = { Pagado: 'border-green-500', Pendiente: 'border-yellow-500', Vencido: 'border-red-500' }

const describirMetodo = (m: BillingPaymentMethodDto | null) =>
  !m ? 'Sin método de pago'
    : m.method === 'Tarjeta' ? `${m.cardBrand} •••• ${m.cardLast4}` : 'Transferencia bancaria'

// Mi plan y pagos: lo que el taller le paga a Fix n' Seven cada mes (solo Admin)
export function BillingView() {
  const { session } = useAuth()
  const billing = useFetch('billing', getBillingAsync)
  const [aviso, setAviso] = useState<string | null>(null)
  const [modal, setModal] = useState<'metodo' | 'pagar' | null>(null)

  const listo = (mensaje: string) => { setModal(null); setAviso(mensaje); billing.reload() }

  return (
    <div className="space-y-6">
      <PageHeader title="Mi plan y pagos" subtitle="Su plan de Fix n' Seven, la mensualidad de este mes y cómo la paga." />
      <SuccessBanner message={aviso} onClose={() => setAviso(null)} />

      {billing.loading && !billing.data && <LoadingState text="Cargando su plan..." />}
      {billing.error && <ErrorState message={billing.error} onRetry={billing.reload} />}

      {billing.data && (
        <>
          <MonthCard b={billing.data} onPay={() => setModal('pagar')} onAddMethod={() => setModal('metodo')} />
          <div className="grid gap-6 lg:grid-cols-2">
            <UsageCard b={billing.data} />
            <MethodCard b={billing.data} onChange={() => setModal('metodo')} />
          </div>
          <HistoryCard b={billing.data} />
          <ChangePlanCard current={billing.data.plan} paid={billing.data.status === 'Pagado'}
            onChanged={(nombre) => listo(`Listo: ahora tiene el plan ${nombre}.`)} />

          <Modal title="Método de pago" open={modal === 'metodo'} onClose={() => setModal(null)}>
            <PaymentMethodForm current={billing.data.paymentMethod} onCancel={() => setModal(null)}
              onSaved={() => listo('Se guardó su método de pago.')} />
          </Modal>
          <Modal title="Pagar mensualidad" open={modal === 'pagar'} onClose={() => setModal(null)}>
            <PayDialog billing={billing.data} onCancel={() => setModal(null)}
              onPaid={() => listo(`¡Gracias! Quedó pagada la mensualidad de ${formatearMes(billing.data!.period)}.`)} />
          </Modal>
        </>
      )}

      <SupportCard quien={`${session?.fullName ?? 'el administrador'} de un taller`} />
    </div>
  )
}

function MonthCard({ b, onPay, onAddMethod }: { b: BillingSummaryResponseDto; onPay: () => void; onAddMethod: () => void }) {
  const sinMetodo = b.paymentMethod === null
  const mensaje = b.status === 'Pagado'
    ? `Pagado el ${formatearFechaHora(b.paidAt)}. El próximo cobro es el ${formatearFechaSola(b.nextChargeDate)}.`
    : b.status === 'Pendiente'
      ? `Tiene hasta el ${formatearFechaSola(b.dueDate)} para pagar este mes.`
      : `La fecha límite fue el ${formatearFechaSola(b.dueDate)}. Pague lo antes posible para seguir sin problemas.`

  return (
    <section className={`${cardClass} border-l-4 p-6 ${BORDE[b.status]}`}>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase text-gray-400">Mensualidad de {formatearMes(b.period)}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold text-gray-800 dark:text-gray-100">
              {formatearDolares(b.status === 'Pagado' ? b.plan.monthlyPriceUsd : b.amountDue)}
            </span>
            <Badge tone={TONO[b.status]}>{b.status === 'Pagado' ? '✓ Pagado' : b.status === 'Vencido' ? '⚠ Vencido' : '⏳ Pendiente'}</Badge>
          </div>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{mensaje}</p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Plan <strong>{b.plan.name}</strong> · {describirMetodo(b.paymentMethod)} · Cliente desde {formatearFecha(b.memberSince)}
          </p>
        </div>
        {b.status !== 'Pagado' && (
          sinMetodo
            ? <Button variant="accent" onClick={onAddMethod}>+ Agregar método de pago</Button>
            : <Button variant="accent" onClick={onPay} disabled={b.cardExpired}>Pagar {formatearDolares(b.amountDue)}</Button>
        )}
      </div>
      {b.cardExpired && (
        <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-400">
          Su tarjeta está vencida. Cámbiela en “Método de pago” para poder pagar.
        </p>
      )}
    </section>
  )
}

function Barra({ usado, limite }: { usado: number; limite: number | null }) {
  const pct = limite ? Math.min(100, Math.round((usado / limite) * 100)) : 0
  const color = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-yellow-500' : 'bg-violet-500'
  return (
    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700/60">
      <div className={`h-full rounded-full ${limite ? color : 'bg-green-500'}`} style={{ width: limite ? `${pct}%` : '100%' }} />
    </div>
  )
}

function UsageCard({ b }: { b: BillingSummaryResponseDto }) {
  const fila = (titulo: string, usado: number, limite: number | null) => (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-600 dark:text-gray-400">{titulo}</span>
        <span className="font-medium text-gray-800 dark:text-gray-100">{usado} {limite ? `de ${limite}` : '· sin límite'}</span>
      </div>
      <Barra usado={usado} limite={limite} />
    </div>
  )
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-1 font-semibold text-gray-800 dark:text-gray-100">Uso de su plan {b.plan.name}</h2>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">{formatearDolares(b.plan.monthlyPriceUsd)} al mes. Si se acerca al límite, cambie de plan abajo.</p>
      <div className="space-y-4">
        {fila('Usuarios del equipo', b.usersUsed, b.plan.maxUsers)}
        {fila('Órdenes este mes', b.ordersThisMonth, b.plan.maxMonthlyOrders)}
      </div>
    </section>
  )
}

function MethodCard({ b, onChange }: { b: BillingSummaryResponseDto; onChange: () => void }) {
  const m = b.paymentMethod
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">Método de pago</h2>
      {m === null ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Todavía no agrega cómo va a pagar la mensualidad.</p>
      ) : m.method === 'Tarjeta' ? (
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-24 flex-col justify-between rounded-lg bg-gradient-to-br from-violet-500 to-sky-500 p-2 text-white shadow-sm">
            <span className="text-[10px] font-semibold uppercase">{m.cardBrand}</span>
            <span className="font-mono text-xs">•••• {m.cardLast4}</span>
          </div>
          <div className="text-sm">
            <p className="font-medium text-gray-800 dark:text-gray-100">{m.cardHolder}</p>
            <p className={b.cardExpired ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}>
              {b.cardExpired ? 'Vencida' : 'Vence'} {String(m.cardExpMonth).padStart(2, '0')}/{String(m.cardExpYear).slice(-2)}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-700 dark:text-gray-300">🏦 Transferencia bancaria. Al pagar, nos deja el número de referencia.</p>
      )}
      <Button variant="secondary" className="mt-4" onClick={onChange}>{m ? 'Cambiar método de pago' : '+ Agregar método de pago'}</Button>
    </section>
  )
}

function HistoryCard({ b }: { b: BillingSummaryResponseDto }) {
  return (
    <section className={`${cardClass} overflow-hidden`}>
      <h2 className="p-5 pb-3 font-semibold text-gray-800 dark:text-gray-100">Historial de pagos</h2>
      {b.history.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-gray-500 dark:text-gray-400">Aún no hay pagos registrados.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={tableHeadClass}>
              <tr>{['Mes', 'Plan', 'Monto', 'Pagado con', 'Fecha'].map((h) => <th key={h} className="px-5 py-2 text-left">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
              {b.history.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3 font-medium capitalize text-gray-800 dark:text-gray-100">{formatearMes(p.period)}</td>
                  <td className="px-5 py-3">{p.planName}</td>
                  <td className="px-5 py-3">{formatearDolares(p.amountUsd)}</td>
                  <td className="px-5 py-3">{p.method === 'Tarjeta' ? `${p.cardBrand} •••• ${p.cardLast4}` : `Transferencia ${p.reference ?? ''}`}</td>
                  <td className="px-5 py-3 text-gray-500">{formatearFechaHora(p.paidAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function ChangePlanCard({ current, paid, onChanged }: { current: PlanResponseDto; paid: boolean; onChanged: (nombre: string) => void }) {
  const planes = useFetch('planes', getPlansAsync)
  const [elegido, setElegido] = useState<PlanResponseDto | null>(null)
  const [estado, setEstado] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })
  const limite = (n: number | null, cosa: string) => (n === null ? `${cosa} ilimitados` : `Hasta ${n} ${cosa}`)

  const confirmar = async () => {
    if (!elegido) return
    setEstado({ loading: true, error: null })
    try {
      await changePlanAsync(elegido.id)
      setEstado({ loading: false, error: null })
      const nombre = elegido.name
      setElegido(null)
      onChanged(nombre)
    } catch (e) {
      setEstado({ loading: false, error: extraerMensajeErrorBackend(e) })
    }
  }

  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-1 font-semibold text-gray-800 dark:text-gray-100">Cambiar de plan</h2>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">Puede subir o bajar de plan cuando quiera.</p>
      {planes.error && <ErrorState message={planes.error} onRetry={planes.reload} />}
      <div className="grid gap-4 md:grid-cols-3">
        {planes.data?.map((p) => {
          const actual = p.id === current.id
          return (
            <div key={p.id} className={`flex flex-col rounded-xl border p-4 ${actual ? 'border-violet-500 bg-violet-500/5' : 'border-gray-200 dark:border-gray-700/60'}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100">{p.name}</h3>
                {actual && <Badge tone="violet">Su plan</Badge>}
              </div>
              <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-gray-100">{formatearDolares(p.monthlyPriceUsd)}<span className="text-sm font-medium text-gray-500"> /mes</span></p>
              <ul className="mt-3 grow space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <li>👥 {limite(p.maxUsers, 'usuarios')}</li>
                <li>🧾 {limite(p.maxMonthlyOrders, 'órdenes al mes')}</li>
              </ul>
              {!actual && <Button variant="secondary" className="mt-4" onClick={() => setElegido(p)}>Cambiar a {p.name}</Button>}
            </div>
          )
        })}
      </div>

      <Modal title={`Cambiar al plan ${elegido?.name ?? ''}`} open={elegido !== null} onClose={() => setElegido(null)}>
        {elegido && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Pasará de <strong>{current.name}</strong> ({formatearDolares(current.monthlyPriceUsd)}/mes) a <strong>{elegido.name}</strong> ({formatearDolares(elegido.monthlyPriceUsd)}/mes).
              {' '}{paid ? 'Como este mes ya está pagado, el nuevo precio se cobra a partir del próximo mes.' : 'La mensualidad de este mes se cobrará con el nuevo precio.'}
            </p>
            <ServerErrorBanner message={estado.error} />
            <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
              <Button variant="secondary" onClick={() => setElegido(null)} disabled={estado.loading}>Cancelar</Button>
              <Button variant="accent" onClick={confirmar} loading={estado.loading}>Sí, cambiar de plan</Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
