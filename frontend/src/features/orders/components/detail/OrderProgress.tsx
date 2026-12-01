import { Button } from '../../../../shared/components/Button'
import { InfoTip } from '../../../../shared/components/InfoTip'
import { formatearDinero } from '../../../../shared/utils/format'
import { GLOSARIO } from '../../../../shared/utils/glossary'
import { cardClass } from '../../../../shared/utils/styles'
import type { OrderDetailResponseDto } from '../../types/order.types'

export type OrderAction = 'asignar' | 'item' | 'cerrar' | 'certificado' | 'pago'

interface Props {
  order: OrderDetailResponseDto
  canManage: boolean       // Admin o Recepcion: asignar y cobrar
  canRepair: boolean       // Admin o Tecnico: trabajos, cierre y certificado
  onAction: (a: OrderAction) => void
}

interface Paso { titulo: string; hecho: boolean; detalle: string }

// Linea de vida de la orden + "que sigue": la orden se entiende sin leer toda la pantalla
export function OrderProgress({ order: o, canManage, canRepair, onAction }: Props) {
  const cerrada = o.status === 'Cerrada'
  const certificada = o.certificate !== null && o.certificate.status !== 'Revocado'
  const pagada = o.total > 0 ? o.balance <= 0 : cerrada

  const pasos: Paso[] = [
    { titulo: 'Recibida', hecho: true, detalle: 'Equipo en el taller' },
    { titulo: 'Técnico', hecho: o.technicianId !== null, detalle: o.technicianName ?? 'Sin asignar' },
    { titulo: 'Trabajos', hecho: o.items.length > 0, detalle: o.items.length > 0 ? `${o.items.length} registrado(s)` : 'Ninguno aún' },
    { titulo: 'Reparada', hecho: cerrada, detalle: cerrada ? 'Orden cerrada' : 'En reparación' },
    { titulo: 'Certificada', hecho: certificada, detalle: certificada ? `QR ${o.certificate?.verificationCode}` : 'Sin certificado' },
    { titulo: 'Pagada', hecho: pagada, detalle: o.total > 0 ? (pagada ? 'Sin saldo' : `Debe ${formatearDinero(o.balance)}`) : 'Sin cargos' },
  ]

  // El siguiente paso depende de lo que falta y de quien esta mirando
  let titulo: string
  let explicacion: string
  let accion: { label: string; a: OrderAction } | null = null
  if (!o.technicianId) {
    titulo = 'Asignar un técnico'
    explicacion = 'Elija quién va a reparar el equipo. La orden pasa a “En proceso” y aparece en “Mis órdenes” de ese técnico.'
    if (canManage) accion = { label: 'Asignar técnico', a: 'asignar' }
  } else if (!cerrada && o.items.length === 0) {
    titulo = 'Registrar los trabajos y repuestos'
    explicacion = 'Anote la mano de obra y los repuestos con su precio. El total de la orden se calcula solo.'
    if (canRepair) accion = { label: '+ Agregar trabajo o repuesto', a: 'item' }
  } else if (!cerrada) {
    titulo = 'Cerrar la orden cuando la reparación esté lista'
    explicacion = 'Describa el trabajo realizado. Después ya no se pueden agregar cargos, y se podrá emitir el certificado.'
    if (canRepair) accion = { label: 'Cerrar orden', a: 'cerrar' }
  } else if (!certificada) {
    titulo = 'Emitir el certificado con QR'
    explicacion = 'Califique el estado en que queda el equipo. Se genera un QR que cualquiera puede escanear y un código privado para el dueño.'
    if (canRepair) accion = { label: 'Emitir certificado', a: 'certificado' }
  } else if (!pagada) {
    titulo = `Cobrar el saldo de ${formatearDinero(o.balance)}`
    explicacion = 'Registre el pago al entregar el equipo (efectivo, tarjeta o transferencia).'
    if (canManage) accion = { label: 'Registrar pago', a: 'pago' }
  } else {
    titulo = '¡Orden completa!'
    explicacion = 'Entregue el equipo junto con el PDF de la orden. Si aún no lo hizo, dele al cliente el código privado del dueño.'
  }
  const completa = pasos.every((p) => p.hecho)

  return (
    <section className={`${cardClass} mb-6 p-5`}>
      {/* Linea de pasos */}
      <ol className="grid grid-cols-3 gap-y-4 sm:grid-cols-6">
        {pasos.map((p, i) => (
          <li key={p.titulo} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span aria-hidden="true"
                className={`absolute right-1/2 top-3.5 hidden h-0.5 w-full sm:block ${p.hecho ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
            )}
            <span className={`relative flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${p.hecho
              ? 'bg-green-500 text-white' : 'border-2 border-gray-300 bg-white text-gray-400 dark:border-gray-600 dark:bg-gray-800'}`}>
              {p.hecho ? '✓' : i + 1}
            </span>
            <span className={`mt-1.5 text-xs font-semibold ${p.hecho ? 'text-gray-800 dark:text-gray-100' : 'text-gray-400'}`}>
              {p.titulo}
              {p.titulo === 'Certificada' && <InfoTip text={GLOSARIO.certificado} />}
            </span>
            <span className="max-w-[9rem] truncate text-[11px] text-gray-500 dark:text-gray-400">{p.detalle}</span>
          </li>
        ))}
      </ol>

      {/* Que sigue */}
      <div className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg p-4 ${completa
        ? 'bg-green-500/10' : 'bg-violet-500/10'}`}>
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-semibold uppercase ${completa ? 'text-green-700 dark:text-green-400' : 'text-violet-700 dark:text-violet-400'}`}>
            {completa ? 'Listo' : 'Siguiente paso'}
          </p>
          <p className="font-semibold text-gray-800 dark:text-gray-100">{titulo}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {explicacion}
            {!accion && !completa && ' (Lo hace otra persona del taller según su rol.)'}
          </p>
        </div>
        {accion && <Button variant="accent" onClick={() => onAction(accion.a)}>{accion.label}</Button>}
      </div>
    </section>
  )
}
