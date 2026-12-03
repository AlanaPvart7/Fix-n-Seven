import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { formatearDolares, formatearMes } from '../../../shared/utils/format'
import { inputClass } from '../../../shared/utils/styles'
import { CUENTA_BANCARIA } from '../../../shared/utils/support'
import { payCurrentMonthAsync } from '../api/billingApi'
import { transferReferenceSchema, type TransferReferenceSchemaType } from '../schemas/billing.schema'
import type { BillingSummaryResponseDto } from '../types/billing.types'

// Confirmar el pago del mes. Con tarjeta: un clic. Con transferencia: pide la referencia.
export function PayDialog({ billing, onCancel, onPaid }: {
  billing: BillingSummaryResponseDto
  onCancel: () => void
  onPaid: () => void
}) {
  const metodo = billing.paymentMethod!
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [pagando, setPagando] = useState(false)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(transferReferenceSchema),
    mode: 'onChange',
    defaultValues: { reference: '' },
  })

  const pagar = async (reference: string | null) => {
    try {
      setErrorServidor(null)
      await payCurrentMonthAsync(reference)
      onPaid()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([k, m]) => setError(k as keyof TransferReferenceSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  const resumen = (
    <div className="rounded-xl bg-gray-50 p-4 text-center dark:bg-gray-900/30">
      <p className="text-sm text-gray-500 dark:text-gray-400">Mensualidad de {formatearMes(billing.period)} · Plan {billing.plan.name}</p>
      <p className="mt-1 text-3xl font-bold text-gray-800 dark:text-gray-100">{formatearDolares(billing.amountDue)}</p>
    </div>
  )

  if (metodo.method === 'Tarjeta') {
    return (
      <div className="space-y-4">
        {resumen}
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Se cargará a su <strong>{metodo.cardBrand} terminada en {metodo.cardLast4}</strong>.
          <span className="block text-xs text-gray-500">🧪 Modo demostración: el pago solo se registra, no se cobra dinero real.</span>
        </p>
        <ServerErrorBanner message={errorServidor} />
        <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
          <Button variant="secondary" onClick={onCancel} disabled={pagando}>Cancelar</Button>
          <Button variant="accent" loading={pagando}
            onClick={async () => { setPagando(true); await pagar(null); setPagando(false) }}>
            Pagar {formatearDolares(billing.amountDue)}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit((f) => pagar(f.reference.trim()))} className="space-y-4" noValidate>
      {resumen}
      <p className="text-sm text-gray-600 dark:text-gray-400">
        1. Transfiera el monto a <strong>{CUENTA_BANCARIA.banco}</strong>, cuenta <span className="font-mono font-semibold">{CUENTA_BANCARIA.numero}</span> ({CUENTA_BANCARIA.titular}).
        <br />2. Escriba abajo el número de referencia que le dio su banco.
      </p>
      <FormField label="Número de referencia de la transferencia" htmlFor="reference" error={errors.reference?.message}>
        <input id="reference" autoFocus className={`${inputClass(!!errors.reference)} font-mono`} {...register('reference')} />
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Registrar pago</Button>
      </div>
    </form>
  )
}
