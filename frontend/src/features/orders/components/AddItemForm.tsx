import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { formatearDinero } from '../../../shared/utils/format'
import { inputClass, selectClass } from '../../../shared/utils/styles'
import { addItemAsync } from '../api/ordersApi'
import { serviceItemSchema, type ServiceItemSchemaType } from '../schemas/order.schema'

interface Props {
  orderId: string
  onSaved: () => void
  onCancel: () => void
}

// HU-10: el tecnico registra mano de obra o repuestos
export function AddItemForm({ orderId, onSaved, onCancel }: Props) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, control, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(serviceItemSchema),
    mode: 'onChange',
    defaultValues: { kind: 'Trabajo' as const, description: '', quantity: '1', unitPrice: '' },
  })
  const [cantidad, precio] = useWatch({ control, name: ['quantity', 'unitPrice'] })
  const subtotal = (Number(cantidad) || 0) * (Number(precio) || 0)

  const onSubmit = async (d: ServiceItemSchemaType) => {
    try {
      setErrorServidor(null)
      await addItemAsync(orderId, { kind: d.kind, description: d.description, quantity: Number(d.quantity), unitPrice: Number(d.unitPrice) })
      onSaved()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof ServiceItemSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="Tipo" htmlFor="kind" error={errors.kind?.message}>
        <select id="kind" className={selectClass(!!errors.kind)} {...register('kind')}>
          <option value="Trabajo">Trabajo (mano de obra)</option>
          <option value="Repuesto">Repuesto</option>
        </select>
      </FormField>
      <FormField label="Descripción" htmlFor="description" error={errors.description?.message}>
        <input id="description" autoFocus placeholder="Cambio de pantalla, batería original…"
          className={inputClass(!!errors.description)} {...register('description')} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Cantidad" htmlFor="quantity" error={errors.quantity?.message}>
          <input id="quantity" type="number" min={1} step={1} inputMode="numeric" className={inputClass(!!errors.quantity)} {...register('quantity')} />
        </FormField>
        <FormField label="Precio unitario (L)" htmlFor="unitPrice" error={errors.unitPrice?.message}>
          <input id="unitPrice" type="number" min={0} step="0.01" inputMode="decimal" placeholder="0.00"
            className={inputClass(!!errors.unitPrice)} {...register('unitPrice')} />
        </FormField>
      </div>
      <p className="text-right text-sm text-gray-500 dark:text-gray-400">
        Subtotal: <span className="font-semibold text-gray-800 dark:text-gray-100">{formatearDinero(subtotal)}</span>
      </p>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Agregar</Button>
      </div>
    </form>
  )
}
