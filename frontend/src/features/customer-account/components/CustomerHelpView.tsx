import { Link } from 'react-router-dom'
import { SupportCard } from '../../../shared/components/SupportCard'
import { cardClass, textLinkClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { HowToLink } from './HowToLink'

// Para que sirve la cuenta de dueño, en tres ideas
const ideas = [
  { icono: '📱', titulo: 'Guarde sus equipos', texto: 'Cada equipo que un taller revisa trae un certificado con QR. Agréguelo aquí con dos códigos y lo tendrá siempre a mano.' },
  { icono: '🤝', titulo: 'Muéstrelo para venderlo', texto: 'Quien escanee el QR ve el certificado del taller. Si usted quiere, también ve sus fotos y una descripción. Nunca ve su nombre ni teléfono.' },
  { icono: '🔁', titulo: 'Páselo al nuevo dueño', texto: 'Cuando lo venda, genere un código de transferencia. El comprador lo usa y el equipo pasa a su cuenta.' },
]

const preguntas = [
  { p: '¿Cuesta algo?', r: 'No. La cuenta de dueño es gratis. Los talleres son los que pagan Fix n\' Seven.' },
  { p: 'Perdí el código del dueño', r: 'Ese código solo se entrega una vez. Pídale al taller que revoque el certificado y emita uno nuevo: le darán un código nuevo.' },
  { p: 'Me dice que el código no es válido', r: 'Revise que el código del certificado (debajo del QR) y el código del dueño estén bien escritos. Después de 5 intentos fallidos debe esperar 15 minutos.' },
  { p: '¿Qué pasa si el certificado vence?', r: 'El equipo sigue en su cuenta, pero el certificado aparece como vencido. Llévelo a revisar a un taller para renovarlo.' },
  { p: '¿Por qué se cerró mi sesión?', r: 'Por seguridad, la sesión se cierra sola tras 15 minutos sin usar la página. Solo vuelva a entrar.' },
]

export function CustomerHelpView() {
  const { session } = useAuth()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">Ayuda</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Cómo funciona su cuenta de dueño y a quién escribirle si algo falla.</p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {ideas.map((i, n) => (
          <div key={i.titulo} className={`${cardClass} p-5`}>
            <p className="text-3xl">{i.icono}</p>
            <h2 className="mt-2 font-semibold text-gray-800 dark:text-gray-100">{n + 1}. {i.titulo}</h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{i.texto}</p>
          </div>
        ))}
      </section>

      <section className={`${cardClass} p-5`}>
        <h2 className="mb-4 font-semibold text-gray-800 dark:text-gray-100">¿De dónde saco los códigos para agregar un equipo?</h2>
        <HowToLink />
      </section>

      <section className={`${cardClass} p-5`}>
        <h2 className="mb-2 font-semibold text-gray-800 dark:text-gray-100">Preguntas frecuentes</h2>
        <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
          {preguntas.map((q) => (
            <details key={q.p} className="group py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-gray-800 dark:text-gray-100">
                {q.p}<span className="text-sky-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{q.r}</p>
            </details>
          ))}
        </div>
      </section>

      <SupportCard quien={session?.fullName ?? 'un dueño de equipo'} compact />
      <p className="text-sm text-gray-500 dark:text-gray-400">
        ¿Su equipo necesita reparación? <Link to="/talleres" className={textLinkClass}>Busque un taller certificado</Link>.
      </p>
    </div>
  )
}
