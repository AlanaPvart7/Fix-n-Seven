import { Link, Outlet } from 'react-router-dom'
import { ThemeToggle } from '../shared/components/ThemeToggle'
import { Brand } from './Brand'

// Paginas publicas (verificacion por QR, reportes)
export function PublicLayout() {
  return (
    <div className="min-h-[100dvh] bg-gray-100 dark:bg-gray-900">
      <header className="bg-white shadow-xs dark:bg-gray-800">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link to="/"><Brand /></Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/login" className="text-sm font-medium text-violet-500 hover:text-violet-600">Soy del taller</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  )
}
