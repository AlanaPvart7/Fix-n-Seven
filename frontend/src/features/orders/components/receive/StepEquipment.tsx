import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../../shared/components/Button'
import { FormField } from '../../../../shared/components/FormField'
import { useFetch } from '../../../../shared/hooks/useFetch'
import { inputClass, selectClass } from '../../../../shared/utils/styles'
import { getCategoriesAsync, getEquipmentListAsync } from '../../../equipment/api/equipmentApi'
import { newEquipmentSchema, type NewEquipmentSchemaType } from '../../schemas/receive.schema'
import { EquipmentPicker, type PickedEquipment } from '../EquipmentPicker'
import type { CustomerChoice, EquipmentChoice } from './receive.types'

interface Props {
  customer: CustomerChoice
  initial: EquipmentChoice | null
  onBack: () => void
  onNext: (e: EquipmentChoice) => void
}

// Paso 2: ¿que equipo es? Uno que el cliente ya trajo antes, o uno nuevo
export function StepEquipment({ customer, initial, onBack, onNext }: Props) {
  const clienteExistente = customer.kind === 'existing' ? customer.id : null
  const suyos = useFetch(clienteExistente ? `equipos-de|${clienteExistente}` : null,
    () => getEquipmentListAsync('', clienteExistente, 1, 50))
  const tieneEquipos = (suyos.data?.items.length ?? 0) > 0
  const [nuevo, setNuevo] = useState(initial?.kind === 'new' || customer.kind === 'new')
  const [buscado, setBuscado] = useState<PickedEquipment | null>(null)
  const mostrarFormulario = nuevo || customer.kind === 'new' || (clienteExistente !== null && suyos.data !== null && !tieneEquipos)

  return (
    <div className="space-y-5">
      {/* Equipos que el cliente ya habia traido */}
      {clienteExistente && !mostrarFormulario && (
        <div>
          <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
            Equipos de <strong className="text-gray-800 dark:text-gray-100">{customer.kind === 'existing' && customer.name}</strong>. Elija cuál trajo hoy:
          </p>
          {suyos.loading && <p className="text-sm text-gray-500">Cargando sus equipos…</p>}
          {suyos.error && <p className="text-sm text-red-500">{suyos.error}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {suyos.data?.items.map((e) => (
              <button key={e.id} type="button"
                onClick={() => onNext({ kind: 'existing', id: e.id, description: `${e.brand} ${e.model} · ${e.identifier}` })}
                className="cursor-pointer rounded-xl border-2 border-gray-200 p-4 text-left transition hover:border-violet-500 dark:border-gray-700/60">
                <span className="block font-semibold text-gray-800 dark:text-gray-100">{e.brand} {e.model}</span>
                <span className="block text-sm text-gray-500 dark:text-gray-400">{e.categoryName} · {e.identifierLabel} <span className="font-mono">{e.identifier}</span></span>
              </button>
            ))}
            <button type="button" onClick={() => setNuevo(true)}
              className="cursor-pointer rounded-xl border-2 border-dashed border-gray-300 p-4 text-left text-violet-600 transition hover:border-violet-500 dark:border-gray-600 dark:text-violet-400">
              <span className="block font-semibold">+ Es otro equipo</span>
              <span className="block text-sm text-gray-500 dark:text-gray-400">Registrarlo por primera vez</span>
            </button>
          </div>
        </div>
      )}

      {/* Equipo del taller: buscar uno ya registrado */}
      {customer.kind === 'workshop' && !nuevo && (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">Busque el equipo si ya está registrado, o regístrelo como nuevo.</p>
          <EquipmentPicker value={buscado} onChange={setBuscado} />
          <div className="flex flex-wrap justify-between gap-2">
            <button type="button" onClick={() => setNuevo(true)} className="cursor-pointer text-sm font-medium text-violet-500 hover:text-violet-600">
              + Registrar un equipo nuevo
            </button>
            <Button variant="accent" disabled={!buscado}
              onClick={() => buscado && onNext({ kind: 'existing', id: buscado.id, description: buscado.description })}>
              Continuar →
            </Button>
          </div>
        </div>
      )}

      {(mostrarFormulario || (customer.kind === 'workshop' && nuevo)) && (
        <NewEquipmentForm initial={initial?.kind === 'new' ? initial.data : undefined}
          onCancel={clienteExistente && tieneEquipos ? () => setNuevo(false) : customer.kind === 'workshop' ? () => setNuevo(false) : undefined}
          onSubmit={(data, categoryName) => onNext({ kind: 'new', data, categoryName })} />
      )}

      <div className="border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button variant="secondary" onClick={onBack}>← Atrás</Button>
      </div>
    </div>
  )
}

function NewEquipmentForm({ initial, onCancel, onSubmit }: {
  initial?: NewEquipmentSchemaType
  onCancel?: () => void
  onSubmit: (data: NewEquipmentSchemaType, categoryName: string) => void
}) {
  const categorias = useFetch('categorias', getCategoriesAsync)
  const { register, handleSubmit, control, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(newEquipmentSchema),
    mode: 'onChange',
    defaultValues: initial ?? { categoryId: '', identifier: '', brand: '', model: '', currentUsage: '' },
  })
  const categoryId = useWatch({ control, name: 'categoryId' })
  const categoria = categorias.data?.find((c) => c.id === categoryId)

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(d, categoria?.name ?? ''))} className="space-y-4" noValidate>
      <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Datos del equipo nuevo</p>
      <FormField label="¿Qué tipo de equipo es?" htmlFor="categoryId" error={errors.categoryId?.message ?? categorias.error ?? undefined}>
        <select id="categoryId" autoFocus className={selectClass(!!errors.categoryId)} {...register('categoryId')}>
          <option value="">{categorias.loading ? 'Cargando…' : 'Elija: celular, laptop, consola…'}</option>
          {categorias.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Marca" htmlFor="brand" error={errors.brand?.message}>
          <input id="brand" placeholder="Samsung" className={inputClass(!!errors.brand)} {...register('brand')} />
        </FormField>
        <FormField label="Modelo" htmlFor="model" error={errors.model?.message}>
          <input id="model" placeholder="Galaxy A54" className={inputClass(!!errors.model)} {...register('model')} />
        </FormField>
      </div>
      <FormField label={categoria?.identifierLabel ?? 'IMEI o número de serie'} htmlFor="identifier" error={errors.identifier?.message}
        hint="Es único por equipo: con él lo encontrará la próxima vez.">
        <input id="identifier" className={inputClass(!!errors.identifier)} {...register('identifier')} />
      </FormField>
      {categoria?.usageUnit === 'Horas' && (
        <FormField label="Horas de uso (opcional)" htmlFor="currentUsage" error={errors.currentUsage?.message}>
          <input id="currentUsage" type="number" min={0} inputMode="numeric" className={inputClass(!!errors.currentUsage)} {...register('currentUsage')} />
        </FormField>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && <Button type="button" variant="secondary" onClick={onCancel}>Elegir uno existente</Button>}
        <Button type="submit" variant="accent" disabled={!isValid}>Continuar →</Button>
      </div>
    </form>
  )
}
