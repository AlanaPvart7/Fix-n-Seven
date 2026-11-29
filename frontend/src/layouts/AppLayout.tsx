import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/context/useAuth'
import { ROLE_LABELS } from '../shared/utils/roles'
import { Brand } from './Brand'
import { NAV_ITEMS } from './navigation'

// Cascaron corporativo (clase 14): Sidebar en escritorio, cabecera + menu desplegable en celular
export function AppLayout() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  if (!session) return null
  const items = NAV_ITEMS.filter((i) => i.roles.includes(session.role))

  const salir = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const links = (
    <nav className="space-y-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/app'}
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'border border-teal-500/20 bg-teal-600/15 text-teal-300'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`
          }
        >
          <span>{item.icon}</span> {item.label}
        </NavLink>
      ))}
    </nav>
  )

  const userWidget = (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-3.5">
      <p className="truncate text-sm font-semibold text-white">{session.fullName || session.email}</p>
      <p className="text-xs text-teal-400">{ROLE_LABELS[session.role]}</p>
      <button onClick={salir} className="mt-3 w-full cursor-pointer rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">
        Cerrar sesión
      </button>
    </div>
  )

  return (
    <div className="flex min-h-screen flex-col bg-slate-900 text-slate-100 md:flex-row">
      {/* 1. SIDEBAR (escritorio) */}
      <aside className="hidden shrink-0 justify-between border-r border-slate-800 bg-slate-950 p-5 md:flex md:w-64 md:flex-col">
        <div>
          <div className="mb-8 px-2"><Brand /></div>
          {links}
        </div>
        {userWidget}
      </aside>

      {/* 2. CABECERA MOVIL */}
      <header className="border-b border-slate-800 bg-slate-950 p-4 md:hidden">
        <div className="flex items-center justify-between">
          <Brand size="sm" />
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Abrir menú"
            className="cursor-pointer rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-300"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
        {menuOpen && <div className="mt-4 space-y-4">{links}{userWidget}</div>}
      </header>

      {/* 3. AREA DE TRABAJO: aqui se inyecta la pantalla de cada feature */}
      <main className="flex-1 overflow-y-auto p-5 md:p-10">
        <Outlet />
      </main>
    </div>
  )
}
