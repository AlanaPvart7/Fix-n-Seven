import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { formatearDinero } from '../../../shared/utils/format'
import { inputClass, selectClass } from '../../../shared/utils/styles'
import { createPaymentAsync } from '../api/ordersApi'
import { createPaymentSchema, type PaymentSchemaType } from '../schemas/order.schema'

interface Props {
  orderId: string
  balance: number
  onSaved: () => void
  onCancel: () => void
}

// HU-13: registrar un cobro (no hay pasarela: solo se anota)
export function PaymentForm({ orderId, balance, onSaved, onCancel }: Props) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, control, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(createPaymentSchema(balance)),
    mode: 'onChange',
    defaultValues: { amount: balance.toFixed(2), method: 'Efectivo' as const, reference: '' },
  })
  const method = useWatch({ control, name: 'method' })

  const onSubmit = async (d: PaymentSchemaType) => {
    try {
      setErrorServidor(null)
      await createPaymentAsync(orderId, { amount: Number(d.amount), method: d.method, reference: d.reference || null })
      onSaved()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof PaymentSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Saldo pendiente: <span className="font-semibold text-gray-800 dark:text-gray-100">{formatearDinero(balance)}</span>
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Monto (L)" htmlFor="amount" error={errors.amount?.message}>
          <input id="amount" type="number" min={0} step="0.01" inputMode="decimal" autoFocus
            className={inputClass(!!errors.amount)} {...register('amount')} />
        </FormField>
        <FormField label="Método" htmlFor="method" error={errors.method?.message}>
          <select id="method" className={selectClass(!!errors.method)} {...register('method')}>
            <option value="Efectivo">Efectivo</option>
            <option value="Tarjeta">Tarjeta</option>
            <option value="Transferencia">Transferencia</option>
          </select>
        </FormField>
      </div>
      {method !== 'Efectivo' && (
        <FormField label="Referencia (opcional)" htmlFor="reference" error={errors.reference?.message}
          hint="Número de transferencia o del voucher.">
          <input id="reference" className={inputClass(!!errors.reference)} {...register('reference')} />
        </FormField>
      )}
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Registrar pago</Button>
      </div>
    </form>
  )
}
