import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { DataItem } from '../../../shared/components/DataItem'
import { ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFechaHora } from '../../../shared/utils/format'
import { cardClass, textLinkClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { IssueCertificateForm } from '../../certificates/components/IssueCertificateForm'
import { OwnerCodeNotice } from '../../certificates/components/OwnerCodeNotice'
import type { CertificateResponseDto } from '../../certificates/types/certificate.types'
import { getOrderAsync } from '../api/ordersApi'
import { useOrderPdf } from '../hooks/useOrderPdf'
import { AddItemForm } from './AddItemForm'
import { AssignTechnicianForm } from './AssignTechnicianForm'
import { CloseOrderForm } from './CloseOrderForm'
import { OrderCertificateCard } from './detail/OrderCertificateCard'
import { OrderEquipmentCard } from './detail/OrderEquipmentCard'
import { OrderItemsSection } from './detail/OrderItemsSection'
import { OrderPaymentsSection } from './detail/OrderPaymentsSection'
import { OrderProgress } from './detail/OrderProgress'
import { sectionTitle } from './detail/sectionStyles'
import { OrderStatusBadge } from './OrderStatusBadge'
import { PaymentForm } from './PaymentForm'

type Dialogo = 'asignar' | 'item' | 'cerrar' | 'pago' | 'certificado' | null

// HU-08 a HU-14: la vista solo orquesta. Cada parte vive en su componente (detail/*)
// y cada accion en su formulario; aqui se decide QUE se muestra segun el rol y el estado.
export function OrderDetailView() {
  const { id = '' } = useParams()
  const location = useLocation()
  const { session } = useAuth()
  const esRecepcionOAdmin = session?.role === 'Admin' || session?.role === 'Reception'
  const esTecnicoOAdmin = session?.role === 'Admin' || session?.role === 'Technician'

  const orden = useFetch(`orden|${id}`, () => getOrderAsync(id))
  const pdf = useOrderPdf(id)
  const [dialogo, setDialogo] = useState<Dialogo>(null)
  const [emitido, setEmitido] = useState<CertificateResponseDto | null>(null)
  // Viene del asistente "Recibir equipo"
  const [aviso, setAviso] = useState<string | null>(
    (location.state as { recibido?: boolean } | null)?.recibido ? '✓ Equipo recibido. Abajo verá el siguiente paso de la orden.' : null,
  )
  const [versionPagos, setVersionPagos] = useState(0)

  const abrir = (d: Dialogo) => { setAviso(null); setDialogo(d) }
  const cerrarDialogo = () => setDialogo(null)
  const listo = (mensaje: string) => {
    setDialogo(null)
    setAviso(mensaje)
    orden.reload()
    setVersionPagos((v) => v + 1)
  }

  if (orden.loading && !orden.data) return <LoadingState text="Cargando orden..." />
  if (orden.error) return <ErrorState message={orden.error} onRetry={orden.reload} />
  if (!orden.data) return null

  const o = orden.data
  const cerrada = o.status === 'Cerrada'
  const puedeEmitir = esTecnicoOAdmin && cerrada && (!o.certificate || o.certificate.status === 'Revocado')

  return (
    <div>
      <div className="mb-3">
        <Link to="/app/ordenes" className={`text-sm ${textLinkClass}`}>← Órdenes</Link>
      </div>

      {/* Cabecera */}
      <div className="mb-8 sm:flex sm:items-start sm:justify-between">
        <div className="mb-4 sm:mb-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
              Orden <span className="font-mono text-gray-400 dark:text-gray-500">#{o.id.slice(-8).toUpperCase()}</span>
            </h1>
            <OrderStatusBadge status={o.status} />
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Recibida el {formatearFechaHora(o.createdAt)}{o.closedAt && ` · cerrada el ${formatearFechaHora(o.closedAt)}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={pdf.download} loading={pdf.loading}>
            <svg className="shrink-0 fill-current text-gray-400" width="16" height="16" viewBox="0 0 16 16"><path d="M9 6V0H7v6H4l4 5 4-5H9Zm-7 7v-3H0v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5h-2v3H2Z" /></svg>
            PDF
          </Button>
          {esTecnicoOAdmin && !cerrada && (
            <Button variant="accent" disabled={!o.technicianId} title={o.technicianId ? undefined : 'Asigne un técnico antes de cerrar'}
              onClick={() => abrir('cerrar')}>
              Cerrar orden
            </Button>
          )}
          {puedeEmitir && <Button variant="accent" onClick={() => abrir('certificado')}>Emitir certificado</Button>}
        </div>
      </div>

      {pdf.error && <div className="mb-4"><ServerErrorBanner message={pdf.error} /></div>}
      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <OrderProgress order={o} canManage={esRecepcionOAdmin} canRepair={esTecnicoOAdmin} onAction={abrir} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className={`${cardClass} p-5`}>
            <h2 className={`${sectionTitle} mb-4`}>Recepción</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <DataItem label="Problema reportado">{o.reportedIssue}</DataItem>
              <DataItem label="Cómo llegó el equipo">{o.receivedCondition ?? '—'}</DataItem>
            </dl>
          </section>

          <OrderItemsSection order={o} canAdd={esTecnicoOAdmin && !cerrada} onAdd={() => abrir('item')} />

          {cerrada && (
            <section className={`${cardClass} p-5`}>
              <h2 className={`${sectionTitle} mb-4`}>Cierre</h2>
              <dl className="grid gap-4 sm:grid-cols-2">
                <DataItem label="Trabajo realizado">{o.workDone ?? '—'}</DataItem>
                <DataItem label="Notas">{o.notes ?? '—'}</DataItem>
              </dl>
            </section>
          )}

          {esRecepcionOAdmin && <OrderPaymentsSection order={o} version={versionPagos} onAdd={() => abrir('pago')} />}
        </div>

        <div className="space-y-6">
          <OrderEquipmentCard order={o} canAssign={esRecepcionOAdmin && !cerrada} onAssign={() => abrir('asignar')} />
          <OrderCertificateCard order={o} canIssue={esTecnicoOAdmin} />
        </div>
      </div>

      {/* Dialogos: cada accion es un formulario con su propio esquema Zod */}
      <Modal title={o.technicianId ? 'Cambiar técnico' : 'Asignar técnico'} open={dialogo === 'asignar'} onClose={cerrarDialogo}>
        <AssignTechnicianForm orderId={o.id} currentTechnicianId={o.technicianId} onCancel={cerrarDialogo}
          onSaved={() => listo('Se asignó el técnico. La orden está en proceso.')} />
      </Modal>
      <Modal title="Agregar trabajo o repuesto" open={dialogo === 'item'} onClose={cerrarDialogo}>
        <AddItemForm orderId={o.id} onCancel={cerrarDialogo} onSaved={() => listo('Se agregó a la orden.')} />
      </Modal>
      <Modal title="Cerrar orden" open={dialogo === 'cerrar'} onClose={cerrarDialogo}>
        <CloseOrderForm orderId={o.id} onCancel={cerrarDialogo} onSaved={() => listo('La orden quedó cerrada.')} />
      </Modal>
      <Modal title="Registrar pago" open={dialogo === 'pago'} onClose={cerrarDialogo}>
        <PaymentForm orderId={o.id} balance={o.balance} onCancel={cerrarDialogo} onSaved={() => listo('Se registró el pago.')} />
      </Modal>
      <Modal title="Emitir certificado" open={dialogo === 'certificado'} onClose={cerrarDialogo} wide>
        <IssueCertificateForm equipmentId={o.equipment.id} serviceOrderId={o.id} onCancel={cerrarDialogo}
          onIssued={(c) => { setDialogo(null); setEmitido(c); orden.reload() }} />
      </Modal>
      <Modal title="Certificado emitido" open={emitido !== null} onClose={() => setEmitido(null)}>
        {emitido && <OwnerCodeNotice certificate={emitido} onClose={() => { setEmitido(null); setAviso('Se emitió el certificado.') }} />}
      </Modal>
    </div>
  )
}
