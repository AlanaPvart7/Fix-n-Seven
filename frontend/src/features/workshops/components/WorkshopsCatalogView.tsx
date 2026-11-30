import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { Pagination } from '../../../shared/components/Pagination'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { useFetch } from '../../../shared/hooks/useFetch'
import { cardClass, inputClass, selectClass } from '../../../shared/utils/styles'
import { getEnterpriseTypesAsync } from '../../auth/api/authApi'
import { direccionCompleta, getWorkshopCitiesAsync, getWorkshopsAsync, whatsAppUrl } from '../api/workshopsApi'
import { WorkshopsMap } from './WorkshopsMap'

// Catalogo publico: talleres que activaron su perfil, con mapa y filtros (sin cuenta)
export function WorkshopsCatalogView() {
  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const debounced = useDebouncedValue(search.trim())

  const filtros = { search: debounced, city, type }
  const talleres = useFetch(`talleres|${debounced}|${city}|${type}|${page}`, () => getWorkshopsAsync(filtros, page))
  const ciudades = useFetch('talleres-ciudades', getWorkshopCitiesAsync)
  const tipos = useFetch('tipos-empresa', getEnterpriseTypesAsync)
  const cambiar = (f: () => void) => { f(); setPage(1); setSelectedId(null) }
  const data = talleres.data

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">Talleres certificadores</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Encuentre un taller cerca de usted para reparar o certificar su equipo antes de venderlo o comprarlo.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input type="search" value={search} onChange={(e) => cambiar(() => setSearch(e.target.value))}
          placeholder="Buscar por nombre, servicio o dirección…" className={inputClass()} aria-label="Buscar talleres" />
        <select value={city} onChange={(e) => cambiar(() => setCity(e.target.value))} className={selectClass()} aria-label="Ciudad">
          <option value="">Todas las ciudades</option>
          {ciudades.data?.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={type} onChange={(e) => cambiar(() => setType(e.target.value))} className={selectClass()} aria-label="Tipo de taller">
          <option value="">Todos los tipos</option>
          {tipos.data?.map((t) => <option key={t.id} value={t.code}>{t.name}</option>)}
        </select>
      </div>

      {talleres.loading && !data && <LoadingState text="Buscando talleres..." />}
      {talleres.error && <ErrorState message={talleres.error} onRetry={talleres.reload} />}
      {!talleres.error && data && data.items.length === 0 && (
        <EmptyState title="No encontramos talleres con esos filtros.">Pruebe con otra ciudad o quite la búsqueda.</EmptyState>
      )}

      {!talleres.error && data && data.items.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="lg:order-2">
            <div className="lg:sticky lg:top-6">
              <WorkshopsMap workshops={data.items} selectedId={selectedId} onSelect={setSelectedId} className="h-72 lg:h-[32rem]" />
            </div>
          </div>
          <div className={`space-y-3 lg:order-1 ${talleres.loading ? 'opacity-60' : ''}`}>
            <p className="text-sm text-gray-500 dark:text-gray-400">{data.total} taller(es)</p>
            {data.items.map((w) => (
              <article key={w.id} onMouseEnter={() => setSelectedId(w.id)}
                className={`${cardClass} p-4 transition ${selectedId === w.id ? 'ring-2 ring-violet-500' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/talleres/${w.id}`} className="text-lg font-semibold text-gray-800 hover:text-violet-600 dark:text-gray-100">
                      {w.name}
                    </Link>
                    <p className="text-xs font-medium uppercase text-violet-600 dark:text-violet-400">{w.enterpriseType}</p>
                  </div>
                  {w.activeCertificates > 0 && (
                    <span className="shrink-0 rounded-full bg-green-500/15 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:text-green-400">
                      ✓ {w.activeCertificates} certificado(s) vigente(s)
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">📍 {direccionCompleta(w.address, w.city)}</p>
                {w.openingHours && <p className="text-sm text-gray-500 dark:text-gray-400">🕒 {w.openingHours}</p>}
                {w.description && <p className="mt-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{w.description}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`tel:${w.phone}`} className="btn-sm border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300">📞 {w.phone}</a>
                  {w.whatsApp && (
                    <a href={whatsAppUrl(w.whatsApp, `Hola ${w.name}, los encontré en Fix n' Seven.`)} target="_blank" rel="noreferrer"
                      className="btn-sm bg-green-500 text-white hover:bg-green-600">WhatsApp</a>
                  )}
                  <Link to={`/talleres/${w.id}`} className="btn-sm bg-violet-500 text-white hover:bg-violet-600">Ver taller</Link>
                </div>
              </article>
            ))}
            <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={(p) => { setPage(p); setSelectedId(null) }} />
          </div>
        </div>
      )}
    </div>
  )
}
