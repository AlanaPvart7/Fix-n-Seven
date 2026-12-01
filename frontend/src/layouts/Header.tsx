import type { Session } from '../shared/auth/sessionStore'
import { ThemeToggle } from '../shared/components/ThemeToggle'
import { UserMenu } from './UserMenu'

interface HeaderProps {
  session: Session
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  onLogout: () => void
}

// Cabecera fija de Mosaic: hamburguesa (celular), modo claro/oscuro y menu del usuario
export function Header({ session, sidebarOpen, setSidebarOpen, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 before:absolute before:inset-0 before:-z-10 before:backdrop-blur-md max-lg:shadow-xs max-lg:before:bg-white/90 lg:before:bg-gray-100/90 dark:max-lg:before:bg-gray-800/90 dark:lg:before:bg-gray-900/90">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between border-gray-200 lg:border-b dark:border-gray-700/60">
          <div className="flex">
            <button
              className="text-gray-500 hover:text-gray-600 lg:hidden dark:hover:text-gray-400"
              aria-controls="sidebar"
              aria-expanded={sidebarOpen}
              aria-label="Abrir menú"
              onClick={(e) => { e.stopPropagation(); setSidebarOpen(!sidebarOpen) }}
            >
              <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
                <rect x="4" y="5" width="16" height="2" /><rect x="4" y="11" width="16" height="2" /><rect x="4" y="17" width="16" height="2" />
              </svg>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <ThemeToggle />
            <hr className="h-6 w-px border-none bg-gray-200 dark:bg-gray-700/60" />
            <UserMenu session={session} onLogout={onLogout} />
            <button onClick={onLogout} title="Cerrar sesión"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-gray-500 hover:bg-red-500/10 hover:text-red-500 dark:text-gray-400">
              <svg className="h-4 w-4 fill-current" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2H2v12h4v2H1a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1h5v2Zm4.3 2.3 1.4-1.4L16 7.2l-4.3 4.3-1.4-1.4L12.2 8H5V6.4h7.2l-1.9-2.1Z" /></svg>
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
