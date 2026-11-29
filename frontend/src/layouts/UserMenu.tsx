import { useEffect, useRef, useState } from 'react'
import type { Session } from '../shared/auth/sessionStore'
import { ROLE_LABELS } from '../shared/utils/roles'

interface UserMenuProps {
  session: Session
  onLogout: () => void
}

// Menu del usuario (DropdownProfile de Mosaic) con sus iniciales en vez de foto
export function UserMenu({ session, onLogout }: UserMenuProps) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const nombre = session.fullName || session.email
  const iniciales = nombre.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')

  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div ref={box} className="relative inline-flex">
      <button className="group inline-flex cursor-pointer items-center justify-center" aria-haspopup="true"
        aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500 text-xs font-semibold text-white">{iniciales}</span>
        <span className="flex items-center truncate">
          <span className="ml-2 hidden truncate text-sm font-medium text-gray-600 group-hover:text-gray-800 sm:inline dark:text-gray-100 dark:group-hover:text-white">
            {nombre}
          </span>
          <svg className="ml-1 h-3 w-3 shrink-0 fill-current text-gray-400 dark:text-gray-500" viewBox="0 0 12 12">
            <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-10 mt-1 min-w-44 origin-top-right overflow-hidden rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg dark:border-gray-700/60 dark:bg-gray-800">
          <div className="mb-1 border-b border-gray-200 px-3 pb-2 pt-0.5 dark:border-gray-700/60">
            <div className="font-medium text-gray-800 dark:text-gray-100">{nombre}</div>
            <div className="text-xs italic text-gray-500 dark:text-gray-400">{ROLE_LABELS[session.role]}</div>
          </div>
          <button onClick={() => { setOpen(false); onLogout() }}
            className="flex w-full cursor-pointer items-center px-3 py-1 text-left text-sm font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400">
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
