import { Link } from 'react-router-dom'
import { useFetch } from '../../../shared/hooks/useFetch'
import { getPlansAsync } from '../../auth/api/authApi'

const incluido = ['Órdenes de servicio y PDF', 'Certificados con QR', 'Recordatorios de mantenimiento', 'Perfil en el catálogo de talleres']

// Planes reales de la base (GET /api/plans): cada taller es un cliente del SaaS con su propio espacio
export function PlansSection() {
  const planes = useFetch('planes-portada', getPlansAsync)
  const lista = planes.data
  if (!lista || lista.length === 0) return null

  return (
    <div className={`grid gap-6 ${lista.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
      {lista.map((p, i) => {
        const destacado = lista.length >= 3 && i === 1
        return (
          <div key={p.id} className={`flex flex-col rounded-2xl p-6 ${destacado
            ? 'bg-gray-900 text-gray-300 shadow-xl dark:bg-violet-500/20'
            : 'bg-white shadow-xs dark:bg-gray-800'}`}>
            <p className={`text-sm font-semibold uppercase ${destacado ? 'text-violet-300' : 'text-violet-500'}`}>{p.name}</p>
            <p className={`mt-2 text-4xl font-extrabold ${destacado ? 'text-white' : 'text-gray-800 dark:text-gray-100'}`}>
              {p.monthlyPriceUsd === 0 ? 'Gratis' : <>${p.monthlyPriceUsd}<span className="text-base font-medium opacity-60"> /mes</span></>}
            </p>
            <ul className="mt-5 flex-1 space-y-2 text-sm">
              <li>👥 {p.maxUsers ? `Hasta ${p.maxUsers} usuarios` : 'Usuarios ilimitados'}</li>
              <li>🧾 {p.maxMonthlyOrders ? `Hasta ${p.maxMonthlyOrders} órdenes al mes` : 'Órdenes ilimitadas'}</li>
              {incluido.map((x) => <li key={x}>✓ {x}</li>)}
            </ul>
            <Link to={`/registro?plan=${p.id}`}
              className={`btn mt-6 w-full ${destacado ? 'bg-violet-500 text-white hover:bg-violet-600' : 'bg-gray-900 text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800'}`}>
              Empezar con {p.name}
            </Link>
          </div>
        )
      })}
    </div>
  )
}
