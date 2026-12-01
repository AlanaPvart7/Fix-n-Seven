import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/context/useAuth'
import { BackButton } from '../shared/components/BackButton'
import { ROLE_LABELS } from '../shared/utils/roles'
import { ThemeToggle } from '../shared/components/ThemeToggle'
import { Brand } from './Brand'

interface Panel { etiqueta: string; titulo: string; puntos: string[]; nota?: string; degradado: string }

// El panel de la derecha cambia segun quien entra: el comprador no debe ver mensajes del taller
const paneles: Record<'taller' | 'registro' | 'comprador', Panel> = {
  taller: {
    etiqueta: 'Para talleres y distribuidores',
    titulo: 'Su taller ordenado y cada equipo certificado.',
    puntos: [
      'Reciba un equipo en un solo formulario',
      'Cada técnico ve sus reparaciones; recepción asigna y cobra',
      'Certificados con QR que cualquier comprador verifica',
      'Recordatorios para llamar a sus clientes a tiempo',
    ],
    degradado: 'from-violet-600 via-violet-500 to-sky-500',
  },
  registro: {
    etiqueta: 'Registre su taller',
    titulo: 'En un minuto queda listo para trabajar.',
    puntos: [
      '1. Cree la empresa y su usuario administrador',
      '2. Agregue a sus técnicos y recepcionistas',
      '3. Reciba su primer equipo',
      '4. Entréguelo con su certificado y QR',
    ],
    nota: 'Al entrar, el inicio le muestra estos primeros pasos.',
    degradado: 'from-violet-600 via-violet-500 to-sky-500',
  },
  comprador: {
    etiqueta: 'Para dueños de equipos',
    titulo: 'Su equipo certificado, siempre a mano.',
    puntos: [
      'Guarde sus equipos con su certificado vigente',
      'Agregue fotos e información para quien se lo vaya a comprar',
      'Al venderlo, páselo al nuevo dueño con un código',
    ],
    nota: '¿Todavía no tiene un equipo certificado? Búsquelo en un taller del catálogo: el taller le da el código para agregarlo aquí.',
    degradado: 'from-sky-600 via-sky-500 to-violet-500',
  },
}

// Pantallas de acceso (patron de Mosaic: formulario a la izquierda, panel a la derecha)
export function AuthLayout() {
  const { pathname } = useLocation()
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const p = pathname.startsWith('/cuenta') ? paneles.comprador : pathname.startsWith('/registro') ? paneles.registro : paneles.taller

  return (
    <main className="bg-white dark:bg-gray-900">
      <div className="relative flex">
        <div className="w-full md:w-1/2">
          <div className="flex min-h-[100dvh] flex-col after:flex-1">
            <div className="flex-1">
              <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link to="/"><Brand /></Link>
                <ThemeToggle />
              </div>
            </div>
            <div className="mx-auto w-full max-w-sm px-4 py-8">
              <BackButton className="mb-6" />
              {session && (
                <div className="mb-6 rounded-xl border border-violet-200 bg-violet-50 p-4 text-sm dark:border-violet-500/30 dark:bg-violet-500/10">
                  <p className="text-gray-700 dark:text-gray-200">
                    Ya tiene una sesión abierta como <strong>{session.fullName || session.email}</strong> ({ROLE_LABELS[session.role]}).
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link to={session.role === 'Customer' ? '/mi-cuenta' : '/app'} className="btn-sm bg-violet-500 text-white hover:bg-violet-600">Ir a mi panel</Link>
                    <button onClick={() => { logout(); navigate(pathname, { replace: true }) }}
                      className="btn-sm cursor-pointer border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300">
                      Cerrar sesión y entrar con otra cuenta
                    </button>
                  </div>
                </div>
              )}
              <Outlet />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 right-0 top-0 hidden md:block md:w-1/2" aria-hidden="true">
          <div className={`flex h-full flex-col justify-center bg-linear-to-br ${p.degradado} p-12 text-white`}>
            <p className="text-sm font-semibold uppercase tracking-widest text-white/80">{p.etiqueta}</p>
            <p className="mt-4 max-w-md text-4xl font-bold leading-tight">{p.titulo}</p>
            <ul className="mt-8 space-y-3 text-white/90">
              {p.puntos.map((x) => <li key={x}>{x.match(/^\d\./) ? x : `✓ ${x}`}</li>)}
            </ul>
            {p.nota && <p className="mt-8 max-w-md rounded-xl bg-white/15 p-4 text-sm text-white/90">{p.nota}</p>}
          </div>
        </div>
      </div>
    </main>
  )
}
