import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import type { Role } from '../shared/types/api.types'
import { Brand, BrandLogo } from './Brand'
import { NavIcon } from './icons'
import { NAV_GROUPS } from './navigation'

interface SidebarProps {
  role: Role
  open: boolean
  setOpen: (open: boolean) => void
}

// Sidebar de Mosaic: en celular se desliza desde la izquierda; en escritorio se puede contraer
export function Sidebar({ role, open, setOpen }: SidebarProps) {
  const { pathname } = useLocation()
  const sidebar = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(() => localStorage.getItem('sidebar-expanded') === 'true')

  // Cierra en celular al cambiar de pagina, con Esc o con clic afuera
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (open && sidebar.current && !sidebar.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (open && e.key === 'Escape') setOpen(false) }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, setOpen])

  useEffect(() => {
    localStorage.setItem('sidebar-expanded', String(expanded))
    document.body.classList.toggle('sidebar-expanded', expanded)
  }, [expanded])

  const isActive = (to: string) => (to === '/app' ? pathname === '/app' : pathname.startsWith(to))
  const groups = NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(role)) }))
    .filter((g) => g.items.length > 0)

  return (
    <div className="min-w-fit">
      {/* Fondo oscuro detras del menu (solo celular) */}
      <div
        className={`fixed inset-0 z-40 bg-gray-900/30 transition-opacity duration-200 lg:z-auto lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        aria-hidden="true"
      />

      <div
        id="sidebar"
        ref={sidebar}
        className={`no-scrollbar absolute left-0 top-0 z-40 flex h-[100dvh] w-64 shrink-0 flex-col overflow-y-scroll rounded-r-2xl bg-white p-4 shadow-xs transition-all duration-200 ease-in-out lg:static lg:left-auto lg:top-auto lg:flex! lg:w-20 lg:translate-x-0 lg:overflow-y-auto lg:sidebar-expanded:w-64! 2xl:w-64! dark:bg-gray-800 ${open ? 'translate-x-0' : '-translate-x-64'}`}
      >
        {/* Cabecera del sidebar */}
        <div className="mb-10 flex justify-between pr-3 sm:px-2">
          <button className="text-gray-500 hover:text-gray-400 lg:hidden" onClick={() => setOpen(false)} aria-label="Cerrar menú">
            <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24"><path d="M10.7 18.7l1.4-1.4L7.8 13H20v-2H7.8l4.3-4.3-1.4-1.4L4 12z" /></svg>
          </button>
          <NavLink end to="/app" className="block">
            <span className="lg:hidden lg:sidebar-expanded:block 2xl:block"><Brand /></span>
            <span className="hidden lg:block lg:sidebar-expanded:hidden 2xl:hidden"><BrandLogo /></span>
          </NavLink>
        </div>

        {/* Grupos de enlaces */}
        <div className="space-y-8">
          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="pl-3 text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">
                <span className="hidden w-6 text-center lg:block lg:sidebar-expanded:hidden 2xl:hidden" aria-hidden="true">•••</span>
                <span className="lg:hidden lg:sidebar-expanded:block 2xl:block">{group.title}</span>
              </h3>
              <ul className="mt-3">
                {group.items.map((item) => {
                  const active = isActive(item.to)
                  return (
                    <li key={item.to}
                      className={`mb-0.5 rounded-lg py-2 pl-4 pr-3 last:mb-0 ${active ? 'bg-linear-to-r from-violet-500/[0.12] to-violet-500/[0.04] dark:from-violet-500/[0.24]' : ''}`}>
                      <NavLink
                        end={item.to === '/app'}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className={`block truncate text-gray-800 transition duration-150 dark:text-gray-100 ${active ? '' : 'hover:text-gray-900 dark:hover:text-white'}`}
                      >
                        <div className="flex items-center">
                          <NavIcon name={item.icon} active={active} />
                          <span className="ml-4 text-sm font-medium duration-200 lg:opacity-0 lg:sidebar-expanded:opacity-100 2xl:opacity-100">
                            {item.label}
                          </span>
                        </div>
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Boton para contraer / expandir (escritorio) */}
        <div className="mt-auto hidden justify-end pt-3 lg:inline-flex 2xl:hidden">
          <div className="w-12 py-2 pl-4 pr-3">
            <button className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
              onClick={() => setExpanded((v) => !v)} aria-label="Expandir o contraer menú">
              <svg className="shrink-0 fill-current text-gray-400 sidebar-expanded:rotate-180 dark:text-gray-500" width="16" height="16" viewBox="0 0 16 16">
                <path d="M15 16a1 1 0 0 1-1-1V1a1 1 0 1 1 2 0v14a1 1 0 0 1-1 1ZM8.586 7H1a1 1 0 1 0 0 2h7.586l-2.793 2.793a1 1 0 1 0 1.414 1.414l4.5-4.5A.997.997 0 0 0 12 8.01M11.924 7.617a.997.997 0 0 0-.217-.324l-4.5-4.5a1 1 0 0 0-1.414 1.414L8.586 7M12 7.99a.996.996 0 0 0-.076-.373Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
