import { useState } from 'react'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { useFetch } from '../../../shared/hooks/useFetch'
import { inputClass } from '../../../shared/utils/styles'
import { getCustomersAsync } from '../../customers/api/customersApi'

export interface PickedCustomer {
  id: string
  name: string
}

interface CustomerPickerProps {
  value: PickedCustomer | null
  onChange: (customer: PickedCustomer | null) => void
  hasError?: boolean
}

// Buscador de clientes para asignar el dueño de un equipo (consulta GET /api/customers)
export function CustomerPicker({ value, onChange, hasError }: CustomerPickerProps) {
  const [search, setSearch] = useState('')
  const debounced = useDebouncedValue(search.trim())
  const { data, loading, error } = useFetch(value ? null : `clientes|${debounced}`, () => getCustomersAsync(debounced, 1, 5))

  if (value) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-700/60">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-500/20 text-[10px] font-semibold text-violet-600 dark:text-violet-400">
            {value.name.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase()}
          </span>
          <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{value.name}</span>
        </div>
        <button type="button" onClick={() => onChange(null)}
          className="cursor-pointer text-sm font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400">
          Cambiar
        </button>
      </div>
    )
  }

  return (
    <div>
      <input id="customerSearch" type="search" placeholder="Buscar cliente por nombre o teléfono…" value={search}
        onChange={(e) => setSearch(e.target.value)} className={inputClass(hasError)} autoComplete="off" />
      <div className="mt-2 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700/60">
        {error && <p className="px-3 py-2 text-sm text-red-500">{error}</p>}
        {!error && loading && !data && <p className="px-3 py-2 text-sm text-gray-500">Buscando…</p>}
        {!error && data && data.items.length === 0 && (
          <p className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
            Ningún cliente coincide. Regístrelo primero en la pantalla Clientes.
          </p>
        )}
        {!error && data && data.items.length > 0 && (
          <ul className={`divide-y divide-gray-100 dark:divide-gray-700/60 ${loading ? 'opacity-60' : ''}`}>
            {data.items.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => onChange({ id: c.id, name: c.fullName })}
                  className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <span className="font-medium text-gray-800 dark:text-gray-100">{c.fullName}</span>
                  <span className="text-gray-500 dark:text-gray-400">{c.phone}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
