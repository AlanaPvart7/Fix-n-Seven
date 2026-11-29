import { useState } from 'react'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { useFetch } from '../../../shared/hooks/useFetch'
import { inputClass } from '../../../shared/utils/styles'
import { getEquipmentListAsync } from '../../equipment/api/equipmentApi'

export interface PickedEquipment {
  id: string
  description: string   // marca, modelo e identificador
}

interface EquipmentPickerProps {
  value: PickedEquipment | null
  onChange: (equipment: PickedEquipment | null) => void
  hasError?: boolean
}

// Buscador de equipos por IMEI o N° de serie (GET /api/equipment)
export function EquipmentPicker({ value, onChange, hasError }: EquipmentPickerProps) {
  const [search, setSearch] = useState('')
  const debounced = useDebouncedValue(search.trim())
  const { data, loading, error } = useFetch(value ? null : `equipos-picker|${debounced}`, () => getEquipmentListAsync(debounced, null, 1, 6))

  if (value) {
    return (
      <div className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-700/60">
        <span className="text-sm font-medium text-gray-800 dark:text-gray-100">{value.description}</span>
        <button type="button" onClick={() => onChange(null)}
          className="cursor-pointer text-sm font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400">
          Cambiar
        </button>
      </div>
    )
  }

  return (
    <div>
      <input id="equipmentSearch" type="search" placeholder="Buscar por IMEI o N° de serie…" value={search} autoFocus
        onChange={(e) => setSearch(e.target.value)} className={inputClass(hasError)} autoComplete="off" />
      <div className="mt-2 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700/60">
        {error && <p className="px-3 py-2 text-sm text-red-500">{error}</p>}
        {!error && loading && !data && <p className="px-3 py-2 text-sm text-gray-500">Buscando…</p>}
        {!error && data && data.items.length === 0 && (
          <p className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
            Ningún equipo coincide. Regístrelo primero en la pantalla Equipos.
          </p>
        )}
        {!error && data && data.items.length > 0 && (
          <ul className={`divide-y divide-gray-100 dark:divide-gray-700/60 ${loading ? 'opacity-60' : ''}`}>
            {data.items.map((e) => (
              <li key={e.id}>
                <button type="button"
                  onClick={() => onChange({ id: e.id, description: `${e.brand} ${e.model} · ${e.identifier}` })}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <span>
                    <span className="font-medium text-gray-800 dark:text-gray-100">{e.brand} {e.model}</span>
                    <span className="ml-2 font-mono text-xs text-gray-500 dark:text-gray-400">{e.identifier}</span>
                  </span>
                  <span className="shrink-0 text-gray-500 dark:text-gray-400">{e.customerName ?? 'Del taller'}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
