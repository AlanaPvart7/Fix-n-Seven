import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/context/useAuth'

// En paginas publicas: si hay sesion, se ve a la mano "Ir a mi panel" y "Cerrar sesion"
export function SessionActions({ invitado }: { invitado: ReactNode }) {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  if (!session) return <>{invitado}</>
  const panel = session.role === 'Customer' ? '/mi-cuenta' : '/app'
  return (
    <>
      <Link to={panel} className="btn bg-violet-500 text-white hover:bg-violet-600">
        {session.role === 'Customer' ? 'Mis equipos' : 'Ir a mi panel'}
      </Link>
      <button onClick={() => { logout(); navigate('/', { replace: true }) }}
        className="cursor-pointer text-sm font-medium text-gray-500 hover:text-red-500 dark:text-gray-400">
        Cerrar sesión
      </button>
    </>
  )
}
