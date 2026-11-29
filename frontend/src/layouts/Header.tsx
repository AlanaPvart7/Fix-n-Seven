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
          </div>
        </div>
      </div>
    </header>
  )
}
