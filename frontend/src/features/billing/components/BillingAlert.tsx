import { Link, useLocation } from 'react-router-dom'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearDolares, formatearFechaSola, formatearMes, hoyHonduras } from '../../../shared/utils/format'
import { getBillingAsync } from '../api/billingApi'

// Aviso arriba de todas las pantallas del Admin cuando la mensualidad esta vencida
// o faltan 3 dias o menos para la fecha limite. Si la consulta falla, no muestra nada.
export function BillingAlert() {
  const { pathname } = useLocation()
  // Se vuelve a consultar al cambiar de pantalla: asi desaparece apenas se paga
  const { data } = useFetch(`billing-alert|${pathname}`, getBillingAsync)
  if (!data || data.status === 'Pagado' || pathname === '/app/plan') return null
  const vencido = data.status === 'Vencido'
  const dias = (Date.parse(data.dueDate) - Date.parse(hoyHonduras())) / 86_400_000
  if (!vencido && dias > 3) return null   // el recordatorio solo sale los ultimos 3 dias
  return (
    <div className={`px-4 py-2 text-center text-sm sm:px-6 ${vencido ? 'bg-red-500 text-white' : 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300'}`}>
      {vencido
        ? <>⚠ La mensualidad de {formatearMes(data.period)} ({formatearDolares(data.amountDue)}) está vencida desde el {formatearFechaSola(data.dueDate)}. </>
        : <>⏳ Su mensualidad de {formatearMes(data.period)} vence el {formatearFechaSola(data.dueDate)}. </>}
      <Link to="/app/plan" className="font-semibold underline">Ver y pagar</Link>
    </div>
  )
}
