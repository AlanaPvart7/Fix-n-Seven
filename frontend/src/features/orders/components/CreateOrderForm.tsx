import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { inputClass, selectClass } from '../../../shared/utils/styles'
import { getTechniciansAsync } from '../../employees/api/employeesApi'
import { createOrderAsync } from '../api/ordersApi'
import { createOrderSchema, type CreateOrderSchemaType } from '../schemas/order.schema'
import type { OrderSummaryResponseDto } from '../types/order.types'
import { EquipmentPicker, type PickedEquipment } from './EquipmentPicker'

interface CreateOrderFormProps {
  initialEquipment?: PickedEquipment | null   // al abrir la orden desde la ficha del equipo
  onSaved: (order: OrderSummaryResponseDto) => void
  onCancel: () => void
}

// HU-08: recepcion del equipo (abrir una orden de servicio)
export function CreateOrderForm({ initialEquipment = null, onSaved, onCancel }: CreateOrderFormProps) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [equipment, setEquipment] = useState<PickedEquipment | null>(initialEquipment)
  const tecnicos = useFetch('tecnicos', getTechniciansAsync)

  const { register, handleSubmit, setError, control, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(createOrderSchema),
    mode: 'onChange',
    defaultValues: { equipmentId: initialEquipment?.id ?? '', technicianId: '', reportedIssue: '', receivedCondition: '' },
  })

  const onSubmit = async (d: CreateOrderSchemaType) => {
    try {
      setErrorServidor(null)
      onSaved(await createOrderAsync({
        equipmentId: d.equipmentId,
        technicianId: d.technicianId || null,
        reportedIssue: d.reportedIssue,
        receivedCondition: d.receivedCondition || null,
      }))
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([campo, mensaje]) =>
        setError(campo as keyof CreateOrderSchemaType, { message: mensaje }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label htmlFor="equipmentSearch" className="mb-1 block text-sm font-medium text-gray-800 dark:text-gray-100">Equipo</label>
        <Controller name="equipmentId" control={control} render={({ field }) => (
          <EquipmentPicker value={equipment} hasError={!!errors.equipmentId}
            onChange={(e) => { setEquipment(e); field.onChange(e?.id ?? '') }} />
        )} />
        {errors.equipmentId && <p className="mt-1 text-xs font-medium text-yellow-600 dark:text-yellow-500">⚡ {errors.equipmentId.message}</p>}
      </div>

      <FormField label="Problema que reporta el cliente" htmlFor="reportedIssue" error={errors.reportedIssue?.message}>
        <textarea id="reportedIssue" rows={3} placeholder="No enciende, se calienta al cargar…"
          className={`form-textarea ${inputClass(!!errors.reportedIssue)}`} {...register('reportedIssue')} />
      </FormField>

      <FormField label="Cómo llega el equipo (opcional)" htmlFor="receivedCondition" error={errors.receivedCondition?.message}
        hint="Rayones, golpes, accesorios que deja (cargador, funda…).">
        <textarea id="receivedCondition" rows={2}
          className={`form-textarea ${inputClass(!!errors.receivedCondition)}`} {...register('receivedCondition')} />
      </FormField>

      <FormField label="Técnico (opcional)" htmlFor="technicianId" error={errors.technicianId?.message ?? tecnicos.error ?? undefined}
        hint="Si lo deja vacío, la orden queda “Recibida” y se asigna después.">
        <select id="technicianId" className={selectClass(!!errors.technicianId)} {...register('technicianId')}>
          <option value="">{tecnicos.loading ? 'Cargando…' : 'Sin asignar todavía'}</option>
          {tecnicos.data?.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
        </select>
      </FormField>

      <ServerErrorBanner message={errorServidor} />

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Abrir orden</Button>
      </div>
    </form>
  )
}
