import { useEffect, useState } from 'react'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import type { PagedResponseDto } from '../../../shared/types/api.types'
import { getCustomersAsync } from '../api/customersApi'
import type { CustomerResponseDto } from '../types/customer.types'

// Custom Hook: encapsula la busqueda, la paginacion y los estados de carga/error del modulo
export function useCustomers() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const debouncedSearch = useDebouncedValue(search)

  // Cada respuesta guarda para que consulta fue: si no coincide con la actual, se esta cargando
  const query = `${debouncedSearch}|${page}|${reloadKey}`
  const [result, setResult] = useState<{ query: string; data?: PagedResponseDto<CustomerResponseDto>; error?: string } | null>(null)

  useEffect(() => {
    let active = true
    getCustomersAsync(debouncedSearch, page)
      .then((data) => { if (active) setResult({ query, data }) })
      .catch((e) => { if (active) setResult({ query, error: extraerMensajeErrorBackend(e) }) })
    return () => { active = false }
  }, [debouncedSearch, page, query])

  return {
    search,
    setSearch: (value: string) => { setSearch(value); setPage(1) },
    page,
    setPage,
    data: result?.data ?? null,
    loading: result?.query !== query,
    error: result?.query === query ? result.error ?? null : null,
    reload: () => setReloadKey((k) => k + 1),
  }
}
