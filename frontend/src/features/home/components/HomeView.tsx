import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState } from '../../../shared/components/Feedback'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearDinero, formatearFecha } from '../../../shared/utils/format'
import { ROLE_LABELS } from '../../../shared/utils/roles'
import { cardClass, textLinkClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { OrderStatusBadge } from '../../orders/components/OrderStatusBadge'
import { getDashboardAsync } from '../api/dashboardApi'

interface Tarjeta { label: string; valor: string; ayuda: string; to: string; tono: string }

const PASOS_KEY = 'fixnseven.primeros-pasos-ocultos'

// Inicio: que hay pendiente hoy y, para talleres nuevos, por donde empezar
export function HomeView() {
  const { session } = useAuth()
  const role = session?.role
  const dash = useFetch(role ? `inicio|${role}` : null, () => getDashboardAsync(role!))
  const [ocultarPasos, setOcultarPasos] = useState(() => {
    try { return localStorage.getItem(`${PASOS_KEY}.${session?.enterpriseId}`) === '1' } catch { return false }
  })
  if (!session) return null

  const hora = new Date().getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'
  const atiende = role === 'Admin' || role === 'Reception'
  const d = dash.data

  const tarjetas: Tarjeta[] = d ? [
    ...(d.sinTecnico !== null ? [{ label: 'Esperando técnico', valor: String(d.sinTecnico), ayuda: 'Órdenes recibidas sin asignar', to: '/app/ordenes?estado=Recibida', tono: d.sinTecnico > 0 ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-800 dark:text-gray-100' }] : []),
    { label: role === 'Technician' ? 'Mis reparaciones' : 'En reparación', valor: String(d.enProceso), ayuda: 'Órdenes en proceso', to: '/app/ordenes?estado=EnProceso', tono: 'text-sky-600 dark:text-sky-400' },
    { label: 'Terminadas', valor: String(d.cerradas), ayuda: 'Órdenes cerradas', to: '/app/ordenes?estado=Cerrada', tono: 'text-green-600 dark:text-green-400' },
    ...(d.llamadasSemana !== null ? [{ label: 'Llamadas por hacer', valor: String(d.llamadasSemana), ayuda: d.llamadasVencidas ? `${d.llamadasVencidas} vencida(s) o para hoy` : 'Próximos 7 días', to: '/app/recordatorios', tono: d.llamadasVencidas ? 'text-red-600 dark:text-red-400' : 'text-gray-800 dark:text-gray-100' }] : []),
    ...(d.cobradoMes !== null ? [{ label: 'Cobrado este mes', valor: formatearDinero(d.cobradoMes), ayuda: 'Pagos registrados', to: '/app/ingresos', tono: 'text-gray-800 dark:text-gray-100' }] : []),
    ...(d.reportesNuevos ? [{ label: 'Reportes nuevos', valor: String(d.reportesNuevos), ayuda: 'Certificados reportados por compradores', to: '/app/reportes', tono: 'text-red-600 dark:text-red-400' }] : []),
  ] : []

  const pasos = d?.primerosPasos
    ? [
        { hecho: d.primerosPasos.tecnico, titulo: 'Agregue a sus técnicos', detalle: 'Cree la cuenta de cada técnico para asignarle reparaciones.', to: '/app/empleados', boton: 'Ir a Equipo de trabajo' },
        { hecho: d.primerosPasos.orden, titulo: 'Reciba su primer equipo', detalle: 'Cliente, equipo y problema en un solo formulario.', to: '/app/recibir', boton: 'Recibir equipo' },
        { hecho: d.primerosPasos.cerrada, titulo: 'Termine una reparación y emita el certificado', detalle: 'Desde la orden: trabajos → cerrar → certificado con QR.', to: '/app/ordenes', boton: 'Ver órdenes' },
        { hecho: d.primerosPasos.perfil, titulo: 'Aparezca en el catálogo de talleres', detalle: 'Complete dirección, mapa y teléfono para que lo encuentren.', to: '/app/empresa', boton: 'Ir a Mi empresa' },
      ]
    : []
  const hechos = pasos.filter((p) => p.hecho).length
  const mostrarPasos = pasos.length > 0 && hechos < pasos.length && !ocultarPasos

  return (
    <div className="space-y-6">
      {/* Bienvenida + accion principal */}
      <div className="relative overflow-hidden rounded-xl bg-violet-100 p-5 sm:p-6 dark:bg-violet-500/30">
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="mb-1 text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
              {saludo}, {session.fullName.split(' ')[0] || 'bienvenido'} 👋
            </h1>
            <p className="text-gray-700 dark:text-violet-50">
              {role === 'Technician'
                ? 'Aquí están las reparaciones que tiene asignadas.'
                : role === 'Reception'
                  ? 'Reciba equipos, asigne técnicos y cobre al entregar.'
                  : <>Entró como <strong>{ROLE_LABELS[session.role]}</strong>. Este es el resumen de su taller.</>}
            </p>
          </div>
          {atiende ? (
            <Link to="/app/recibir" className="btn-lg bg-violet-500 text-white shadow-sm hover:bg-violet-600">+ Recibir equipo</Link>
          ) : (
            <Link to="/app/ordenes" className="btn-lg bg-violet-500 text-white shadow-sm hover:bg-violet-600">Ver mis órdenes</Link>
          )}
        </div>
      </div>

      {dash.error && <ErrorState message={dash.error} onRetry={dash.reload} />}

      {/* Primeros pasos (taller nuevo) */}
      {mostrarPasos && (
        <section className={`${cardClass} p-5`}>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Primeros pasos · {hechos} de {pasos.length}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Haga esto una vez para dejar su taller listo.</p>
            </div>
            <button onClick={() => { try { localStorage.setItem(`${PASOS_KEY}.${session.enterpriseId}`, '1') } catch { /* sin almacenamiento */ } setOcultarPasos(true) }}
              className="cursor-pointer text-xs text-gray-400 hover:text-gray-600">Ocultar</button>
          </div>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
            <div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${(hechos / pasos.length) * 100}%` }} />
          </div>
          <ol className="space-y-3">
            {pasos.map((p, i) => (
              <li key={p.titulo} className="flex flex-wrap items-center gap-3">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${p.hecho ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                  {p.hecho ? '✓' : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`font-medium ${p.hecho ? 'text-gray-400 line-through' : 'text-gray-800 dark:text-gray-100'}`}>{p.titulo}</p>
                  {!p.hecho && <p className="text-sm text-gray-500 dark:text-gray-400">{p.detalle}</p>}
                </div>
                {!p.hecho && <Link to={p.to} className={`text-sm ${textLinkClass}`}>{p.boton} →</Link>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Pendientes */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {!d && !dash.error && Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`${cardClass} h-24 animate-pulse`} />
        ))}
        {tarjetas.map((t) => (
          <Link key={t.label} to={t.to} className={`${cardClass} p-4 transition hover:shadow-md`}>
            <p className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">{t.label}</p>
            <p className={`mt-1 text-2xl font-bold ${t.tono}`}>{t.valor}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{t.ayuda}</p>
          </Link>
        ))}
      </div>

      {/* Ultimas ordenes */}
      <section className={cardClass}>
        <header className="flex items-center justify-between px-5 py-4">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">Últimas órdenes</h2>
          <Link to="/app/ordenes" className={`text-sm ${textLinkClass}`}>Ver todas →</Link>
        </header>
        {d && d.recientes.length === 0 && (
          <p className="px-5 pb-5 text-sm text-gray-500 dark:text-gray-400">
            {atiende ? 'Todavía no hay órdenes. Empiece con “Recibir equipo”.' : 'No tiene órdenes asignadas por ahora.'}
          </p>
        )}
        {d && d.recientes.length > 0 && (
          <ul className="divide-y divide-gray-100 dark:divide-gray-700/60">
            {d.recientes.map((o) => (
              <li key={o.id}>
                <Link to={`/app/ordenes/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/20">
                  <div className="min-w-0">
                    <p className="font-medium text-gray-800 dark:text-gray-100">{o.equipmentDescription}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {o.customerName ?? 'Del taller'} · {formatearFecha(o.createdAt)} · {o.technicianName ?? 'sin técnico'}
                    </p>
                  </div>
                  <OrderStatusBadge status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        ¿Primera vez? Lea la <Link to="/app/guia" className={textLinkClass}>Guía rápida</Link>: cómo funciona el taller en Fix n' Seven, paso a paso.
      </p>
    </div>
  )
}
