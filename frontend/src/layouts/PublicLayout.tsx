import { Link, Outlet } from 'react-router-dom'
import { BackButton } from '../shared/components/BackButton'
import { SessionActions } from './SessionActions'
import { ThemeToggle } from '../shared/components/ThemeToggle'
import { Brand } from './Brand'

// Paginas publicas (verificacion por QR, reportes)
export function PublicLayout({ wide = false }: { wide?: boolean }) {
  const ancho = wide ? 'max-w-6xl' : 'max-w-3xl'
  return (
    <div className="min-h-[100dvh] bg-gray-100 dark:bg-gray-900">
      <header className="bg-white shadow-xs dark:bg-gray-800">
        <div className={`mx-auto flex h-16 ${ancho} items-center justify-between px-5`}>
          <Link to="/"><Brand /></Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/talleres" className="hidden text-sm font-medium text-gray-500 hover:text-gray-700 sm:inline dark:text-gray-400">Talleres</Link>
            <SessionActions invitado={<>
              <Link to="/cuenta/login" className="hidden text-sm font-medium text-gray-500 hover:text-gray-700 sm:inline dark:text-gray-400">Mi cuenta</Link>
              <Link to="/login" className="text-sm font-medium text-violet-500 hover:text-violet-600">Soy del taller</Link>
            </>} />
          </div>
        </div>
      </header>
      <main className={`mx-auto ${ancho} px-5 py-8`}>
        <BackButton className="mb-4" />
        <Outlet />
      </main>
    </div>
  )
}
