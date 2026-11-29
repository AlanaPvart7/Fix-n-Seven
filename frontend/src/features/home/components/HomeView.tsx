import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import { ROLE_LABELS } from '../../../shared/utils/roles'
import { NavIcon } from '../../../layouts/icons'
import { NAV_ITEMS } from '../../../layouts/navigation'

// Inicio del taller: banner de bienvenida (estilo Mosaic) y accesos segun el rol
export function HomeView() {
  const { session } = useAuth()
  if (!session) return null
  const accesos = NAV_ITEMS.filter((i) => i.to !== '/app' && i.roles.includes(session.role))
  const hora = new Date().getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div>
      <div className="relative mb-8 overflow-hidden rounded-xl bg-violet-100 p-4 sm:p-6 dark:bg-violet-500/30">
        <div className="pointer-events-none absolute right-0 top-0 -mt-4 mr-16 hidden xl:block" aria-hidden="true">
          <svg width="319" height="198"><circle cx="250" cy="60" r="90" className="fill-violet-300/40 dark:fill-violet-500/30" /><circle cx="140" cy="140" r="55" className="fill-violet-200/60 dark:fill-violet-400/20" /></svg>
        </div>
        <div className="relative">
          <h1 className="mb-1 text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
            {saludo}, {session.fullName.split(' ')[0] || 'bienvenido'} 👋
          </h1>
          <p className="dark:text-violet-50">Entró como <strong>{ROLE_LABELS[session.role]}</strong>. Esto es lo que puede hacer hoy:</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {accesos.map((a) => (
          <Link key={a.to} to={a.to}
            className="col-span-full flex items-center gap-4 rounded-xl bg-white p-5 shadow-xs transition hover:shadow-md sm:col-span-6 xl:col-span-4 dark:bg-gray-800">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/10"><NavIcon name={a.icon} active /></span>
            <span className="font-semibold text-gray-800 dark:text-gray-100">{a.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
