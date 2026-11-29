import { Link, Outlet } from 'react-router-dom'
import { Brand } from './Brand'

// Cascaron de las pantallas publicas (login, registro)
export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-10">
      <Link to="/" className="mb-8"><Brand /></Link>
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-2xl">
        <Outlet />
      </div>
      <p className="mt-6 text-xs text-slate-500">El historial de cada equipo, en la nube.</p>
    </div>
  )
}
