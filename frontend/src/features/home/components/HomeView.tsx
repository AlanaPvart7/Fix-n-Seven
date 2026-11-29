import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import { PageHeader } from '../../../shared/components/PageHeader'
import { ROLE_LABELS } from '../../../shared/utils/roles'
import { NAV_ITEMS } from '../../../layouts/navigation'

// Pagina de inicio del taller: accesos directos segun el rol
export function HomeView() {
  const { session } = useAuth()
  if (!session) return null
  const accesos = NAV_ITEMS.filter((i) => i.to !== '/app' && i.roles.includes(session.role))

  return (
    <div>
      <PageHeader title={`Hola, ${session.fullName.split(' ')[0] || 'bienvenido'}`} subtitle={`Entró como ${ROLE_LABELS[session.role]}.`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {accesos.map((a) => (
          <Link key={a.to} to={a.to} className="rounded-xl border border-slate-800 bg-slate-800/60 p-5 transition-colors hover:border-teal-500">
            <p className="text-2xl">{a.icon}</p>
            <p className="mt-2 font-semibold text-white">{a.label}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
