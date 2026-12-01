import { Link, Outlet, useNavigate } from 'react-router-dom'
import { ThemeToggle } from '../shared/components/ThemeToggle'
import { useAuth } from '../features/auth/context/useAuth'
import { Brand } from './Brand'

// Area del comprador: una sola columna, sin el menu del taller
export function CustomerLayout() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="min-h-[100dvh] bg-gray-100 dark:bg-gray-900">
      <header className="sticky top-0 z-30 bg-white shadow-xs dark:bg-gray-800">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link to="/mi-cuenta"><Brand /></Link>
          <div className="flex items-center gap-3">
            <Link to="/mi-cuenta" className="hidden text-sm font-medium text-gray-700 hover:text-sky-600 sm:inline dark:text-gray-300">Mis equipos</Link>
            <Link to="/talleres" className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400">Buscar taller</Link>
            <ThemeToggle />
            <span className="hidden text-sm font-medium text-gray-600 sm:inline dark:text-gray-300">{session?.fullName}</span>
            <button onClick={() => { logout(); navigate('/', { replace: true }) }}
              className="cursor-pointer text-sm font-medium text-violet-500 hover:text-violet-600">
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  )
}
