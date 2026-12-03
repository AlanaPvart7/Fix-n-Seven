import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ThemeToggle } from '../shared/components/ThemeToggle'
import { IdleSessionGuard } from '../shared/components/IdleSessionGuard'
import { useAuth } from '../features/auth/context/useAuth'
import { Brand } from './Brand'

// Las tres secciones del area del dueño. "Mis equipos" sigue activa dentro del detalle de un equipo.
const TABS = [
  { to: '/mi-cuenta', label: 'Mis equipos', icon: '📱', match: (p: string) => p === '/mi-cuenta' || p.startsWith('/mi-cuenta/equipos') },
  { to: '/mi-cuenta/datos', label: 'Mis datos', icon: '👤', match: (p: string) => p.startsWith('/mi-cuenta/datos') },
  { to: '/mi-cuenta/ayuda', label: 'Ayuda', icon: '❓', match: (p: string) => p.startsWith('/mi-cuenta/ayuda') },
]

// Area del comprador: una sola columna, sin el menu del taller
export function CustomerLayout() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const nombre = session?.fullName ?? ''
  const salir = () => { setMenu(false); logout(); navigate('/', { replace: true }) }

  const tab = (t: (typeof TABS)[number], movil: boolean) => {
    const activo = t.match(pathname)
    return (
      <Link key={t.to} to={t.to} aria-current={activo ? 'page' : undefined}
        className={movil
          ? `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${activo ? 'text-sky-600 dark:text-sky-400' : 'text-gray-500 dark:text-gray-400'}`
          : `rounded-lg px-3 py-2 text-sm font-medium transition ${activo ? 'bg-sky-500/10 text-sky-700 dark:text-sky-400' : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'}`}>
        <span aria-hidden="true" className={movil ? 'text-lg' : 'mr-1.5'}>{t.icon}</span>{t.label}
      </Link>
    )
  }

  return (
    <div className="min-h-[100dvh] bg-gray-100 pb-16 sm:pb-0 dark:bg-gray-900">
      <header className="sticky top-0 z-30 bg-white shadow-xs dark:bg-gray-800">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-6">
            <Link to="/mi-cuenta"><Brand /></Link>
            <nav className="hidden items-center gap-1 sm:flex" aria-label="Mi cuenta">{TABS.map((t) => tab(t, false))}</nav>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/talleres" className="hidden text-sm font-medium text-gray-500 hover:text-gray-800 md:inline dark:text-gray-400 dark:hover:text-gray-100">📍 Buscar taller</Link>
            <ThemeToggle />
            <div className="relative">
              <button onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-haspopup="menu"
                className="flex cursor-pointer items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-gray-100 dark:hover:bg-gray-700/50">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500 text-sm font-bold text-white">{nombre.slice(0, 1).toUpperCase()}</span>
                <span className="hidden max-w-32 truncate text-sm font-medium text-gray-700 sm:inline dark:text-gray-300">{nombre.split(' ')[0]}</span>
                <span className="text-xs text-gray-400">▾</span>
              </button>
              {menu && (
                <>
                  <button aria-label="Cerrar menú" className="fixed inset-0 z-40 cursor-default" onClick={() => setMenu(false)} />
                  <div role="menu" className="absolute right-0 z-50 mt-2 w-60 rounded-lg border border-gray-200 bg-white py-2 shadow-lg dark:border-gray-700/60 dark:bg-gray-800">
                    <div className="border-b border-gray-200 px-4 pb-2 dark:border-gray-700/60">
                      <p className="truncate font-medium text-gray-800 dark:text-gray-100">{nombre}</p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-400">{session?.email}</p>
                    </div>
                    <Link role="menuitem" to="/mi-cuenta/datos" onClick={() => setMenu(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/40">👤 Mis datos y contraseña</Link>
                    <Link role="menuitem" to="/talleres" onClick={() => setMenu(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/40">📍 Buscar un taller</Link>
                    <button role="menuitem" onClick={salir} className="block w-full cursor-pointer px-4 py-2 text-left text-sm font-medium text-red-500 hover:bg-gray-50 dark:hover:bg-gray-700/40">↪ Cerrar sesión</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8">
        <Outlet />
      </main>

      {/* En el celular las secciones van abajo, al alcance del pulgar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-gray-200 bg-white sm:hidden dark:border-gray-700/60 dark:bg-gray-800" aria-label="Mi cuenta">
        {TABS.map((t) => tab(t, true))}
      </nav>

      <IdleSessionGuard loginPath="/cuenta/login" />
    </div>
  )
}
