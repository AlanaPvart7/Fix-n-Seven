import { cardClass } from '../utils/styles'
import { SOPORTE, soporteCorreoUrl, soporteWhatsAppUrl } from '../utils/support'

// "¿Problemas con la página?": como contactar al equipo de Fix n' Seven
export function SupportCard({ quien, compact = false }: { quien: string; compact?: boolean }) {
  const mensaje = `Hola, soy ${quien} y necesito ayuda con Fix n' Seven: `
  return (
    <section className={`${cardClass} p-5`}>
      <div className="flex flex-wrap items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-xl">🛟</span>
        <div className="min-w-56 flex-1">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">¿Problemas con la página? Escríbanos</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {SOPORTE.horario}. {SOPORTE.respuesta}
            {!compact && ' Cuéntenos qué intentaba hacer y, si puede, mande una captura de pantalla.'}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={soporteWhatsAppUrl(mensaje)} target="_blank" rel="noreferrer"
              className="btn bg-green-500 text-white hover:bg-green-600">💬 WhatsApp {SOPORTE.whatsappTexto}</a>
            <a href={soporteCorreoUrl("Ayuda con Fix n' Seven")}
              className="btn border-gray-200 bg-white text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300">✉️ {SOPORTE.correo}</a>
          </div>
        </div>
      </div>
    </section>
  )
}
