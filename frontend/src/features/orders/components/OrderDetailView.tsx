import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearDinero, formatearFecha, formatearFechaHora } from '../../../shared/utils/format'
import { cardClass, linkButtonSecondaryClass, tableHeadClass, textLinkClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { CertificateStatusBadge, GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import { IssueCertificateForm } from '../../certificates/components/IssueCertificateForm'
import { OwnerCodeNotice } from '../../certificates/components/OwnerCodeNotice'
import type { CertificateResponseDto } from '../../certificates/types/certificate.types'
import { downloadOrderPdfAsync, getOrderAsync, getPaymentsAsync } from '../api/ordersApi'
import { AddItemForm } from './AddItemForm'
import { AssignTechnicianForm } from './AssignTechnicianForm'
import { CloseOrderForm } from './CloseOrderForm'
import { OrderStatusBadge } from './OrderStatusBadge'
import { PaymentForm } from './PaymentForm'

type Dialogo = 'asignar' | 'item' | 'cerrar' | 'pago' | 'certificado' | null

function Dato({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm text-gray-800 dark:text-gray-100">{children}</dd>
    </div>
  )
}

const sectionTitle = 'font-semibold text-gray-800 dark:text-gray-100'

// HU-08 a HU-14: todo el ciclo de una orden en una pantalla
export function OrderDetailView() {
  const { id = '' } = useParams()
  const { session } = useAuth()
  const role = session?.role
  const esRecepcionOAdmin = role === 'Admin' || role === 'Reception'
  const esTecnicoOAdmin = role === 'Admin' || role === 'Technician'

  const orden = useFetch(`orden|${id}`, () => getOrderAsync(id))
  const pagos = useFetch(esRecepcionOAdmin ? `pagos|${id}` : null, () => getPaymentsAsync(id))
  const [dialogo, setDialogo] = useState<Dialogo>(null)
  const [emitido, setEmitido] = useState<CertificateResponseDto | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [pdf, setPdf] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })

  const listo = (mensaje: string) => {
    setDialogo(null)
    setAviso(mensaje)
    orden.reload()
    pagos.reload()
  }

  const bajarPdf = async () => {
    setPdf({ loading: true, error: null })
    try {
      await downloadOrderPdfAsync(id)
      setPdf({ loading: false, error: null })
    } catch (e) {
      setPdf({ loading: false, error: extraerMensajeErrorBackend(e) })
    }
  }

  if (orden.loading && !orden.data) return <LoadingState text="Cargando orden..." />
  if (orden.error) return <ErrorState message={orden.error} onRetry={orden.reload} />
  if (!orden.data) return null

  const o = orden.data
  const cerrada = o.status === 'Cerrada'
  const eq = o.equipment
  const cert = o.certificate
  const puedeEmitir = esTecnicoOAdmin && cerrada && (!cert || cert.status === 'Revocado')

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
          <Button variant="secondary" onClick={bajarPdf} loading={pdf.loading}>
            <svg className="shrink-0 fill-current text-gray-400" width="16" height="16" viewBox="0 0 16 16"><path d="M9 6V0H7v6H4l4 5 4-5H9Zm-7 7v-3H0v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5h-2v3H2Z" /></svg>
            PDF
          </Button>
          {esTecnicoOAdmin && !cerrada && (
            <Button variant="accent" disabled={!o.technicianId} title={o.technicianId ? undefined : 'Asigne un técnico antes de cerrar'}
              onClick={() => { setAviso(null); setDialogo('cerrar') }}>
              Cerrar orden
            </Button>
          )}
          {puedeEmitir && (
            <Button variant="accent" onClick={() => { setAviso(null); setDialogo('certificado') }}>Emitir certificado</Button>
          )}
        </div>
      </div>

      {pdf.error && <div className="mb-4"><ServerErrorBanner message={pdf.error} /></div>}
      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Columna principal */}
        <div className="space-y-6 lg:col-span-2">
          <section className={`${cardClass} p-5`}>
            <h2 className={`${sectionTitle} mb-4`}>Recepción</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Dato label="Problema reportado">{o.reportedIssue}</Dato>
              <Dato label="Cómo llegó el equipo">{o.receivedCondition ?? '—'}</Dato>
            </dl>
          </section>

          {/* Trabajos y repuestos */}
          <section className={cardClass}>
            <header className="flex items-center justify-between px-5 py-4">
              <h2 className={sectionTitle}>Trabajos y repuestos</h2>
              {esTecnicoOAdmin && !cerrada && (
                <button onClick={() => { setAviso(null); setDialogo('item') }} className={`cursor-pointer text-sm ${textLinkClass}`}>
                  + Agregar
                </button>
              )}
            </header>
            {o.items.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-gray-500 dark:text-gray-400">
                {cerrada ? 'La orden se cerró sin cargos.' : 'Todavía no se han registrado trabajos ni repuestos.'}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-auto text-sm dark:text-gray-300">
                  <thead className={tableHeadClass}>
                    <tr>
                      <th className="px-5 py-3 text-left font-semibold">Descripción</th>
                      <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">Cant.</th>
                      <th className="hidden whitespace-nowrap px-5 py-3 text-right font-semibold sm:table-cell">Precio</th>
                      <th className="whitespace-nowrap px-5 py-3 text-right font-semibold">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                    {o.items.map((i) => (
                      <tr key={i.id}>
                        <td className="px-5 py-3">
                          <span className={`mr-2 text-xs font-semibold uppercase ${i.kind === 'Trabajo' ? 'text-violet-500' : 'text-sky-500'}`}>{i.kind}</span>
                          <span className="text-gray-800 dark:text-gray-100">{i.description}</span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-right">{i.quantity}</td>
                        <td className="hidden whitespace-nowrap px-5 py-3 text-right sm:table-cell">{formatearDinero(i.unitPrice)}</td>
                        <td className="whitespace-nowrap px-5 py-3 text-right font-medium">{formatearDinero(i.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-gray-100 dark:border-gray-700/60">
                    <tr>
                      <td colSpan={3} className="hidden px-5 py-3 text-right font-semibold text-gray-800 sm:table-cell dark:text-gray-100">Total</td>
                      <td colSpan={2} className="px-5 py-3 text-right font-semibold text-gray-800 sm:hidden dark:text-gray-100">Total</td>
                      <td className="whitespace-nowrap px-5 py-3 text-right text-base font-bold text-gray-800 dark:text-gray-100">{formatearDinero(o.total)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          {cerrada && (
            <section className={`${cardClass} p-5`}>
              <h2 className={`${sectionTitle} mb-4`}>Cierre</h2>
              <dl className="grid gap-4 sm:grid-cols-2">
                <Dato label="Trabajo realizado">{o.workDone ?? '—'}</Dato>
                <Dato label="Notas">{o.notes ?? '—'}</Dato>
              </dl>
            </section>
          )}

          {/* Pagos (Admin y Recepcion) */}
          {esRecepcionOAdmin && (
            <section className={cardClass}>
              <header className="flex items-center justify-between px-5 py-4">
                <h2 className={sectionTitle}>Pagos</h2>
                {o.balance > 0 && (
                  <button onClick={() => { setAviso(null); setDialogo('pago') }} className={`cursor-pointer text-sm ${textLinkClass}`}>
                    + Registrar pago
                  </button>
                )}
              </header>
              <div className="grid grid-cols-3 gap-4 border-y border-gray-100 px-5 py-4 dark:border-gray-700/60">
                <Dato label="Total">{formatearDinero(o.total)}</Dato>
                <Dato label="Pagado"><span className="text-green-600 dark:text-green-400">{formatearDinero(o.paid)}</span></Dato>
                <Dato label="Saldo">
                  <span className={o.balance > 0 ? 'font-semibold text-yellow-600 dark:text-yellow-400' : 'text-green-600 dark:text-green-400'}>
                    {o.balance > 0 ? formatearDinero(o.balance) : o.total > 0 ? 'Pagado ✓' : formatearDinero(0)}
                  </span>
                </Dato>
              </div>
              {pagos.error && <p className="px-5 py-4 text-sm text-red-500">{pagos.error}</p>}
              {pagos.data && pagos.data.length === 0 && (
                <p className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400">No se han registrado pagos.</p>
              )}
              {pagos.data && pagos.data.length > 0 && (
                <ul className="divide-y divide-gray-100 text-sm dark:divide-gray-700/60">
                  {pagos.data.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                      <div>
                        <span className="font-medium text-gray-800 dark:text-gray-100">{formatearDinero(p.amount)}</span>
                        <span className="ml-2 text-gray-500 dark:text-gray-400">{p.method}{p.reference && ` · ${p.reference}`}</span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {formatearFechaHora(p.paidAt)} · {p.receivedByName}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        {/* Columna lateral */}
        <div className="space-y-6">
          <section className={`${cardClass} p-5`}>
            <h2 className={`${sectionTitle} mb-4`}>Equipo</h2>
            <p className="font-medium text-gray-800 dark:text-gray-100">{eq.brand} {eq.model}</p>
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              {eq.categoryName} · {eq.identifierLabel}: <span className="font-mono">{eq.identifier}</span>
            </p>
            <dl className="space-y-3">
              <Dato label="Cliente">{o.customerName ?? 'Equipo del taller'}</Dato>
              <Dato label="Técnico">
                <span className="flex items-center justify-between">
                  {o.technicianName ?? <span className="text-gray-400 dark:text-gray-500">Sin asignar</span>}
                  {esRecepcionOAdmin && !cerrada && (
                    <button onClick={() => { setAviso(null); setDialogo('asignar') }} className={`cursor-pointer text-sm ${textLinkClass}`}>
                      {o.technicianId ? 'Cambiar' : 'Asignar'}
                    </button>
                  )}
                </span>
              </Dato>
            </dl>
            <Link to={`/app/equipos/${eq.id}`} className={`mt-4 inline-block text-sm ${textLinkClass}`}>Ver ficha e historial del equipo</Link>
          </section>

          <section className={`${cardClass} p-5 ${cert ? `border-l-4 ${cert.status === 'Vigente' ? 'border-green-500' : cert.status === 'Revocado' ? 'border-red-500' : 'border-yellow-500'}` : ''}`}>
            <h2 className={`${sectionTitle} mb-4`}>Certificado</h2>
            {!cert ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {cerrada
                  ? esTecnicoOAdmin ? 'Ya puede emitir el certificado de estado de este equipo.' : 'El técnico todavía no emite el certificado.'
                  : 'Se emite cuando la orden esté cerrada.'}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <GradeBadge grade={cert.grade} score={cert.score} />
                  <CertificateStatusBadge status={cert.status} />
                </div>
                <p className="font-mono text-sm text-gray-800 dark:text-gray-100">{cert.verificationCode}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Emitido {formatearFecha(cert.issuedAt)} · vence {formatearFecha(cert.expiresAt)}
                </p>
                <a href={`/verificar/${cert.verificationCode}`} target="_blank" rel="noreferrer" className={linkButtonSecondaryClass}>
                  Ver página del QR ↗
                </a>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Dialogos */}
      <Modal title={o.technicianId ? 'Cambiar técnico' : 'Asignar técnico'} open={dialogo === 'asignar'} onClose={() => setDialogo(null)}>
        <AssignTechnicianForm orderId={o.id} currentTechnicianId={o.technicianId} onCancel={() => setDialogo(null)}
          onSaved={() => listo('Se asignó el técnico. La orden está en proceso.')} />
      </Modal>
      <Modal title="Agregar trabajo o repuesto" open={dialogo === 'item'} onClose={() => setDialogo(null)}>
        <AddItemForm orderId={o.id} onCancel={() => setDialogo(null)} onSaved={() => listo('Se agregó a la orden.')} />
      </Modal>
      <Modal title="Cerrar orden" open={dialogo === 'cerrar'} onClose={() => setDialogo(null)}>
        <CloseOrderForm orderId={o.id} onCancel={() => setDialogo(null)} onSaved={() => listo('La orden quedó cerrada.')} />
      </Modal>
      <Modal title="Registrar pago" open={dialogo === 'pago'} onClose={() => setDialogo(null)}>
        <PaymentForm orderId={o.id} balance={o.balance} onCancel={() => setDialogo(null)} onSaved={() => listo('Se registró el pago.')} />
      </Modal>
      <Modal title="Emitir certificado" open={dialogo === 'certificado'} onClose={() => setDialogo(null)} wide>
        <IssueCertificateForm equipmentId={eq.id} serviceOrderId={o.id} onCancel={() => setDialogo(null)}
          onIssued={(c) => { setDialogo(null); setEmitido(c); orden.reload() }} />
      </Modal>
      <Modal title="Certificado emitido" open={emitido !== null} onClose={() => setEmitido(null)}>
        {emitido && <OwnerCodeNotice certificate={emitido} onClose={() => { setEmitido(null); setAviso('Se emitió el certificado.') }} />}
      </Modal>
    </div>
  )
}
