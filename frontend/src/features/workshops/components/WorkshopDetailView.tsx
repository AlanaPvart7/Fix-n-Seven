import { Link, useParams } from 'react-router-dom'
import { ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { useFetch } from '../../../shared/hooks/useFetch'
import { cardClass, textLinkClass } from '../../../shared/utils/styles'
import { direccionCompleta, directionsUrl, getWorkshopAsync, whatsAppUrl } from '../api/workshopsApi'
import { WorkshopsMap } from './WorkshopsMap'

export function WorkshopDetailView() {
  const { id = '' } = useParams()
  const taller = useFetch(`taller|${id}`, () => getWorkshopAsync(id))

  if (taller.loading && !taller.data) return <LoadingState text="Cargando taller..." />
  if (taller.error) {
    return <ErrorState message={taller.error.includes('No se encontró') ? 'Este taller no existe o ya no aparece en el catálogo.' : taller.error} />
  }
  if (!taller.data) return null
  const { workshop: w, categories } = taller.data
  const dt = 'text-xs font-semibold uppercase text-gray-400 dark:text-gray-500'

  return (
    <div className="space-y-6">
      <Link to="/talleres" className={`text-sm ${textLinkClass}`}>← Todos los talleres</Link>

      <div className={`${cardClass} p-5`}>
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-500 text-xl font-bold text-white">
            {w.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{w.name}</h1>
            <p className="text-sm font-medium text-violet-600 dark:text-violet-400">{w.enterpriseType} · {w.city}</p>
          </div>
        </div>
        {w.description && <p className="mt-4 whitespace-pre-line text-gray-700 dark:text-gray-300">{w.description}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={`tel:${w.phone}`} className="btn border-gray-200 bg-white text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300">📞 Llamar</a>
          {w.whatsApp && (
            <a href={whatsAppUrl(w.whatsApp, `Hola ${w.name}, los encontré en Fix n' Seven.`)} target="_blank" rel="noreferrer"
              className="btn bg-green-500 text-white hover:bg-green-600">WhatsApp</a>
          )}
          <a href={directionsUrl(w.latitude, w.longitude)} target="_blank" rel="noreferrer" className="btn bg-violet-500 text-white hover:bg-violet-600">
            🧭 Cómo llegar
          </a>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_1.3fr]">
        <div className={`${cardClass} space-y-4 p-5`}>
          <div><p className={dt}>Dirección</p><p className="mt-1 text-gray-800 dark:text-gray-100">{direccionCompleta(w.address, w.city)}</p></div>
          <div><p className={dt}>Teléfono</p><p className="mt-1 text-gray-800 dark:text-gray-100">{w.phone}</p></div>
          {w.openingHours && <div><p className={dt}>Horario</p><p className="mt-1 text-gray-800 dark:text-gray-100">{w.openingHours}</p></div>}
          <div>
            <p className={dt}>Certificados emitidos</p>
            <p className="mt-1 text-gray-800 dark:text-gray-100">
              <span className="font-semibold text-green-600 dark:text-green-400">{w.activeCertificates} vigentes</span> · {w.totalCertificates} en total
            </p>
          </div>
          {categories.length > 0 && (
            <div>
              <p className={dt}>Equipos que atiende</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {categories.map((c) => (
                  <span key={c} className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-400">{c}</span>
                ))}
              </div>
            </div>
          )}
        </div>
        <WorkshopsMap workshops={[w]} selectedId={w.id} className="h-80 md:h-full md:min-h-80" />
      </div>

      <p className="text-xs text-gray-400 dark:text-gray-500">
        Fix n' Seven no participa en los precios ni en las reparaciones. Verifique siempre el certificado escaneando el QR del equipo.
      </p>
    </div>
  )
}
