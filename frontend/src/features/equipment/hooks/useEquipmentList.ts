import { useState } from 'react'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { useFetch } from '../../../shared/hooks/useFetch'
import { getEquipmentListAsync } from '../api/equipmentApi'

// Custom Hook: busqueda por identificador, filtro por cliente y paginacion
export function useEquipmentList(customerId: string | null) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debounced = useDebouncedValue(search.trim())
  const { data, loading, error, reload } = useFetch(
    `equipos|${debounced}|${customerId ?? ''}|${page}`,
    () => getEquipmentListAsync(debounced, customerId, page),
  )
  return {
    search,
    setSearch: (value: string) => { setSearch(value); setPage(1) },
    page, setPage, data, loading, error, reload,
  }
}
