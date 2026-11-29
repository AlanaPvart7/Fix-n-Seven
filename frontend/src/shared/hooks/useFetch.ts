import { useEffect, useState } from 'react'
import { extraerMensajeErrorBackend } from '../api/errors'

// Custom Hook generico para consultas GET: estados de carga, error y "reintentar".
// `key` identifica la consulta (ej. el id o los filtros): cuando cambia, se vuelve a pedir.
// La respuesta guarda para que consulta fue, asi no hace falta setLoading dentro del efecto.
export function useFetch<T>(key: string | null, fetcher: () => Promise<T>) {
  const [reloadKey, setReloadKey] = useState(0)
  const query = key === null ? null : `${key}|${reloadKey}`
  const [result, setResult] = useState<{ query: string; data?: T; error?: string } | null>(null)

  useEffect(() => {
    if (query === null) return
    let active = true
    fetcher()
      .then((data) => { if (active) setResult({ query, data }) })
      .catch((e) => { if (active) setResult({ query, error: extraerMensajeErrorBackend(e) }) })
    return () => { active = false }
    // fetcher cambia en cada render; la consulta solo depende de `query`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const vigente = result !== null && result.query === query
  return {
    data: result?.data ?? null,            // conserva lo anterior mientras carga (no parpadea)
    loading: query !== null && !vigente,
    error: vigente ? result.error ?? null : null,
    reload: () => setReloadKey((k) => k + 1),
  }
}
