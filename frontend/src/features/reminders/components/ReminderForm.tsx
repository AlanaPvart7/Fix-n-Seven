import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { hoyHonduras } from '../../../shared/utils/format'
import { inputClass } from '../../../shared/utils/styles'
import { EquipmentPicker, type PickedEquipment } from '../../orders/components/EquipmentPicker'
import { createReminderAsync } from '../api/remindersApi'
import { reminderSchema, type ReminderSchemaType } from '../schemas/reminder.schema'
import type { ReminderResponseDto } from '../types/reminder.types'

interface Props {
  initialEquipment?: PickedEquipment | null
  measuresHours?: boolean     // la categoria del equipo mide por horas (muestra el campo de horas)
  onSaved: (reminder: ReminderResponseDto) => void
  onCancel: () => void
}

// HU-17: programar cuando llamar al cliente para el proximo mantenimiento
export function ReminderForm({ initialEquipment = null, measuresHours = true, onSaved, onCancel }: Props) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [equipment, setEquipment] = useState<PickedEquipment | null>(initialEquipment)
  const { register, handleSubmit, setError, control, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(reminderSchema),
    mode: 'onChange',
    defaultValues: { equipmentId: initialEquipment?.id ?? '', reason: '', dueDate: '', dueUsage: '' },
  })

  const onSubmit = async (d: ReminderSchemaType) => {
    try {
      setErrorServidor(null)
      onSaved(await createReminderAsync({
        equipmentId: d.equipmentId,
        reason: d.reason,
        dueDate: d.dueDate || null,
        dueUsage: d.dueUsage ? Number(d.dueUsage) : null,
      }))
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof ReminderSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {!initialEquipment && (
        <div>
          <label htmlFor="equipmentSearch" className="mb-1 block text-sm font-medium text-gray-800 dark:text-gray-100">Equipo</label>
          <Controller name="equipmentId" control={control} render={({ field }) => (
            <EquipmentPicker value={equipment} hasError={!!errors.equipmentId}
              onChange={(e) => { setEquipment(e); field.onChange(e?.id ?? '') }} />
          )} />
          {errors.equipmentId && <p className="mt-1 text-xs font-medium text-yellow-600 dark:text-yellow-500">⚡ {errors.equipmentId.message}</p>}
        </div>
      )}
      {initialEquipment && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Equipo: <span className="font-medium text-gray-800 dark:text-gray-100">{initialEquipment.description}</span>
        </p>
      )}

      <FormField label="Motivo" htmlFor="reason" error={errors.reason?.message}>
        <input id="reason" autoFocus={!!initialEquipment} placeholder="Mantenimiento preventivo, cambio de pasta térmica…"
          className={inputClass(!!errors.reason)} {...register('reason')} />
      </FormField>

      <div className={`grid gap-4 ${measuresHours ? 'sm:grid-cols-2' : ''}`}>
        <FormField label="Fecha" htmlFor="dueDate" error={errors.dueDate?.message}>
          <input id="dueDate" type="date" min={hoyHonduras()} className={inputClass(!!errors.dueDate)}
            {...register('dueDate', { deps: ['dueUsage'] })} />
        </FormField>
        {measuresHours && (
          <FormField label="O al llegar a (horas de uso)" htmlFor="dueUsage" error={errors.dueUsage?.message}>
            <input id="dueUsage" type="number" min={1} step={1} inputMode="numeric" className={inputClass(!!errors.dueUsage)}
              {...register('dueUsage', { deps: ['dueDate'] })} />
          </FormField>
        )}
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">Indique al menos una de las dos.</p>

      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Programar</Button>
      </div>
    </form>
  )
}
