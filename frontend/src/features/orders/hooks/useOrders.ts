import { useState } from 'react'
import { useFetch } from '../../../shared/hooks/useFetch'
import { getOrdersAsync } from '../api/ordersApi'
import type { OrderFilters, OrderStatus } from '../types/order.types'

const vacios: OrderFilters = { status: '', technicianId: '', from: '', to: '' }

// Custom Hook: filtros (estado, tecnico, fechas) + paginacion de las ordenes
export function useOrders(initialStatus: OrderStatus | '' = '') {
  const [filters, setFiltersState] = useState<OrderFilters>({ ...vacios, status: initialStatus })
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch(
    `ordenes|${JSON.stringify(filters)}|${page}`,
    () => getOrdersAsync(filters, page),
  )
  return {
    filters,
    setFilter: <K extends keyof OrderFilters>(key: K, value: OrderFilters[K]) => {
      setFiltersState((f) => ({ ...f, [key]: value }))
      setPage(1)
    },
    clearFilters: () => { setFiltersState(vacios); setPage(1) },
    hasFilters: JSON.stringify(filters) !== JSON.stringify(vacios),
    page, setPage, data, loading, error, reload,
  }
}
