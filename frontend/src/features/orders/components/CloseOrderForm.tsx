import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { closeOrderAsync } from '../api/ordersApi'
import { closeOrderSchema, type CloseOrderSchemaType } from '../schemas/order.schema'

interface Props {
  orderId: string
  onSaved: () => void
  onCancel: () => void
}

// HU-10: cerrar la orden con el trabajo realizado
export function CloseOrderForm({ orderId, onSaved, onCancel }: Props) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(closeOrderSchema),
    mode: 'onChange',
    defaultValues: { workDone: '', notes: '' },
  })

  const onSubmit = async (d: CloseOrderSchemaType) => {
    try {
      setErrorServidor(null)
      await closeOrderAsync(orderId, { workDone: d.workDone, notes: d.notes || null })
      onSaved()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof CloseOrderSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Al cerrarla ya no se podrán agregar trabajos ni repuestos. Después podrá emitir el certificado del equipo.
      </p>
      <FormField label="Trabajo realizado" htmlFor="workDone" error={errors.workDone?.message}>
        <textarea id="workDone" rows={4} autoFocus className={`form-textarea ${inputClass(!!errors.workDone)}`} {...register('workDone')} />
      </FormField>
      <FormField label="Notas internas (opcional)" htmlFor="notes" error={errors.notes?.message}>
        <textarea id="notes" rows={2} className={`form-textarea ${inputClass(!!errors.notes)}`} {...register('notes')} />
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Cerrar orden</Button>
      </div>
    </form>
  )
}
