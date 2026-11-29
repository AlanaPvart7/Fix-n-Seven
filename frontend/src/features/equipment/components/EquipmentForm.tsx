import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { inputClass, selectClass } from '../../../shared/utils/styles'
import { createEquipmentAsync, getCategoriesAsync, updateEquipmentAsync } from '../api/equipmentApi'
import { equipmentSchema, type EquipmentSchemaType } from '../schemas/equipment.schema'
import type { EquipmentResponseDto } from '../types/equipment.types'
import { CustomerPicker, type PickedCustomer } from './CustomerPicker'

interface EquipmentFormProps {
  equipment?: EquipmentResponseDto            // si viene, es edicion (PUT)
  initialCustomer?: PickedCustomer | null     // para registrar desde la ficha de un cliente
  onSaved: (equipment: EquipmentResponseDto) => void
  onCancel: () => void
}

// HU-06: registrar o editar un equipo
export function EquipmentForm({ equipment, initialCustomer = null, onSaved, onCancel }: EquipmentFormProps) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const categorias = useFetch('categorias', getCategoriesAsync)
  const [customer, setCustomer] = useState<PickedCustomer | null>(
    equipment?.customerId ? { id: equipment.customerId, name: equipment.customerName ?? 'Cliente' } : initialCustomer,
  )

  const { register, handleSubmit, setError, control, setValue, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(equipmentSchema),
    mode: 'onChange',
    defaultValues: {
      ownedByWorkshop: equipment ? equipment.customerId === null : false,
      customerId: equipment?.customerId ?? initialCustomer?.id ?? null,
      categoryId: equipment?.categoryId ?? '',
      identifier: equipment?.identifier ?? '',
      brand: equipment?.brand ?? '',
      model: equipment?.model ?? '',
      currentUsage: equipment?.currentUsage?.toString() ?? '',
    },
  })

  const ownedByWorkshop = useWatch({ control, name: 'ownedByWorkshop' })
  const categoryId = useWatch({ control, name: 'categoryId' })
  const categoria = categorias.data?.find((c) => c.id === categoryId)

  const onSubmit = async (datos: EquipmentSchemaType) => {
    const dto = {
      customerId: datos.ownedByWorkshop ? null : datos.customerId,
      categoryId: datos.categoryId,
      identifier: datos.identifier,
      brand: datos.brand,
      model: datos.model,
      currentUsage: datos.currentUsage === '' ? null : Number(datos.currentUsage),
    }
    try {
      setErrorServidor(null)
      if (equipment) {
        await updateEquipmentAsync(equipment.id, dto)
        onSaved({
          ...equipment, ...dto,
          customerName: dto.customerId ? customer?.name ?? null : null,
          categoryName: categoria?.name ?? equipment.categoryName,
          identifierLabel: categoria?.identifierLabel ?? equipment.identifierLabel,
        })
      } else {
        onSaved(await createEquipmentAsync(dto))
      }
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([campo, mensaje]) =>
        setError(campo as keyof EquipmentSchemaType, { message: mensaje }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label htmlFor="customerSearch" className="block text-sm font-medium text-gray-800 dark:text-gray-100">Dueño del equipo</label>
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <input type="checkbox" className="form-checkbox" {...register('ownedByWorkshop', {
              onChange: () => setValue('customerId', customer?.id ?? null, { shouldValidate: true }),
            })} />
            Es del taller
          </label>
        </div>
        {ownedByWorkshop ? (
          <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:bg-gray-900/30 dark:text-gray-400">
            Equipo propio del taller: no se asocia a ningún cliente.
          </p>
        ) : (
          <Controller name="customerId" control={control} render={({ field }) => (
            <CustomerPicker value={customer} hasError={!!errors.customerId}
              onChange={(c) => { setCustomer(c); field.onChange(c?.id ?? null) }} />
          )} />
        )}
        {errors.customerId && !ownedByWorkshop && (
          <p className="mt-1 text-xs font-medium text-yellow-600 dark:text-yellow-500">⚡ {errors.customerId.message}</p>
        )}
      </div>

      <FormField label="Categoría" htmlFor="categoryId" error={errors.categoryId?.message ?? categorias.error ?? undefined}
        hint={categorias.data?.length === 0 ? 'No hay categorías: el administrador debe crearlas en “Categorías”.' : undefined}>
        <select id="categoryId" className={selectClass(!!errors.categoryId)} {...register('categoryId')}>
          <option value="">{categorias.loading ? 'Cargando…' : 'Elija una categoría'}</option>
          {categorias.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </FormField>

      <FormField label={categoria?.identifierLabel ?? 'Identificador (IMEI o N° de serie)'} htmlFor="identifier" error={errors.identifier?.message}>
        <input id="identifier" className={inputClass(!!errors.identifier)} {...register('identifier')} />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Marca" htmlFor="brand" error={errors.brand?.message}>
          <input id="brand" placeholder="Samsung" className={inputClass(!!errors.brand)} {...register('brand')} />
        </FormField>
        <FormField label="Modelo" htmlFor="model" error={errors.model?.message}>
          <input id="model" placeholder="Galaxy A54" className={inputClass(!!errors.model)} {...register('model')} />
        </FormField>
      </div>

      {categoria?.usageUnit === 'Horas' && (
        <FormField label="Uso actual (horas, opcional)" htmlFor="currentUsage" error={errors.currentUsage?.message}
          hint="Horas de uso marcadas en el equipo; sirve para los recordatorios de mantenimiento.">
          <input id="currentUsage" type="number" min={0} step={1} inputMode="numeric"
            className={inputClass(!!errors.currentUsage)} {...register('currentUsage')} />
        </FormField>
      )}

      <ServerErrorBanner message={errorServidor} />

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>
          {equipment ? 'Guardar cambios' : 'Registrar equipo'}
        </Button>
      </div>
    </form>
  )
}
