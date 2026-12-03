import { Link } from 'react-router-dom'
import { PageHeader } from '../../../shared/components/PageHeader'
import { SupportCard } from '../../../shared/components/SupportCard'
import { useAuth } from '../../auth/context/useAuth'
import { cardClass, textLinkClass } from '../../../shared/utils/styles'

// Problemas frecuentes antes de escribirle a soporte
const preguntas: { p: string; r: string; to?: string; link?: string }[] = [
  { p: 'Me dice que mi plan no permite más usuarios u órdenes', r: 'Cada plan tiene un límite. El administrador puede subir de plan en “Mi plan y pagos”.', to: '/app/plan', link: 'Ir a Mi plan y pagos' },
  { p: 'Un empleado olvidó su contraseña', r: 'El administrador puede eliminarlo y volver a crearlo en “Equipo de trabajo” con una contraseña nueva.', to: '/app/empleados', link: 'Ir a Equipo de trabajo' },
  { p: 'El cliente perdió el código del dueño', r: 'Ese código solo se muestra una vez. Revoque el certificado en la orden y emita uno nuevo: sale un código nuevo.' },
  { p: 'La página me sacó de mi cuenta', r: 'Por seguridad, la sesión se cierra sola después de 15 minutos sin usarla. Vuelva a entrar con su correo y contraseña.' },
  { p: 'La página no carga o sale “Sin respuesta del servidor”', r: 'Revise su internet y recargue con Ctrl + F5. Si sigue igual, escríbanos con una captura de pantalla.' },
]

export function SupportView() {
  const { session } = useAuth()
  return (
    <div className="space-y-6">
      <PageHeader title="Soporte" subtitle="¿Algo no funciona o no sabe cómo hacerlo? Revise estas respuestas o escríbanos." />
      <SupportCard quien={session?.fullName ?? 'un usuario'} />
      <section className={`${cardClass} p-5`}>
        <h2 className="mb-3 font-semibold text-gray-800 dark:text-gray-100">Problemas frecuentes</h2>
        <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
          {preguntas.map((q) => (
            <details key={q.p} className="group py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-gray-800 dark:text-gray-100">
                {q.p}<span className="text-violet-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {q.r}{' '}
                {q.to && session?.role === 'Admin' && <Link to={q.to} className={textLinkClass}>{q.link} →</Link>}
              </p>
            </details>
          ))}
        </div>
      </section>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        ¿Primera vez? Lea la <Link to="/app/guia" className={textLinkClass}>Guía rápida</Link>: explica el trabajo del taller paso a paso.
      </p>
    </div>
  )
}
