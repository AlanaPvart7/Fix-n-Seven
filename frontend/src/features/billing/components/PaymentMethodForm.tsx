import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { CUENTA_BANCARIA } from '../../../shared/utils/support'
import { updatePaymentMethodAsync } from '../api/billingApi'
import {
  leerVencimiento, marcaTarjeta, paymentMethodSchema, soloDigitos, type PaymentMethodSchemaType,
} from '../schemas/billing.schema'
import type { BillingPaymentMethodDto } from '../types/billing.types'

// "1234567812345678" -> "1234 5678 1234 5678"
const agrupar = (v: string) => soloDigitos(v).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')

// "0828" -> "08/28"
const formatoVence = (v: string) => {
  const d = soloDigitos(v).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

export function PaymentMethodForm({ current, onCancel, onSaved }: {
  current: BillingPaymentMethodDto | null
  onCancel: () => void
  onSaved: () => void
}) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, control, setValue, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(paymentMethodSchema),
    mode: 'onChange',
    defaultValues: {
      method: current?.method ?? 'Tarjeta',
      cardHolder: current?.cardHolder ?? '',
      cardNumber: '',
      expiry: '',
      cvc: '',
    } as PaymentMethodSchemaType,
  })
  const method = useWatch({ control, name: 'method' })
  const numero = soloDigitos(useWatch({ control, name: 'cardNumber' }) ?? '')
  const marca = numero.length >= 2 ? marcaTarjeta(numero) : null

  const onSubmit = async (f: PaymentMethodSchemaType) => {
    try {
      setErrorServidor(null)
      if (f.method === 'Tarjeta') {
        const digitos = soloDigitos(f.cardNumber)
        const exp = leerVencimiento(f.expiry)!
        await updatePaymentMethodAsync({
          method: 'Tarjeta',
          cardHolder: f.cardHolder.trim(),
          cardBrand: marcaTarjeta(digitos),
          cardLast4: digitos.slice(-4),          // el numero completo nunca sale del navegador
          cardExpMonth: exp.mes,
          cardExpYear: exp.anio,
        })
      } else {
        await updatePaymentMethodAsync({
          method: 'Transferencia', cardHolder: null, cardBrand: null, cardLast4: null, cardExpMonth: null, cardExpYear: null,
        })
      }
      onSaved()
    } catch (error) {
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  const opcion = (valor: 'Tarjeta' | 'Transferencia', titulo: string, detalle: string) => (
    <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${method === valor ? 'border-violet-500 bg-violet-500/5' : 'border-gray-200 dark:border-gray-700/60'}`}>
      <input type="radio" value={valor} className="form-radio mt-0.5" {...register('method')} />
      <span>
        <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">{titulo}</span>
        <span className="block text-xs text-gray-500 dark:text-gray-400">{detalle}</span>
      </span>
    </label>
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        {opcion('Tarjeta', '💳 Tarjeta de crédito o débito', 'Visa, Mastercard o American Express')}
        {opcion('Transferencia', '🏦 Transferencia bancaria', 'Paga desde su banco y nos deja la referencia')}
      </div>

      {method === 'Tarjeta' ? (
        <div className="space-y-4">
          <p className="rounded-lg bg-sky-500/10 px-3 py-2 text-xs text-sky-700 dark:text-sky-400">
            🧪 <strong>Modo demostración:</strong> no se cobra a ninguna tarjeta. Use una de prueba, como <span className="font-mono">4242 4242 4242 4242</span>.
            Solo guardamos la marca y los <strong>últimos 4 dígitos</strong>; el CVC nunca se envía ni se guarda.
          </p>
          <FormField label="Nombre en la tarjeta" htmlFor="cardHolder" error={errors.cardHolder?.message}>
            <input id="cardHolder" autoComplete="cc-name" className={inputClass(!!errors.cardHolder)} {...register('cardHolder')} />
          </FormField>
          <FormField label={`Número de tarjeta${marca ? ` · ${marca}` : ''}`} htmlFor="cardNumber" error={errors.cardNumber?.message}>
            <input id="cardNumber" inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000"
              className={`${inputClass(!!errors.cardNumber)} font-mono`}
              {...register('cardNumber', { deps: ['cvc'], onChange: (e) => setValue('cardNumber', agrupar(e.target.value), { shouldValidate: true }) })} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Vencimiento" htmlFor="expiry" error={errors.expiry?.message}>
              <input id="expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" maxLength={5}
                className={`${inputClass(!!errors.expiry)} font-mono`}
                {...register('expiry', { onChange: (e) => setValue('expiry', formatoVence(e.target.value), { shouldValidate: true }) })} />
            </FormField>
            <FormField label="CVC" htmlFor="cvc" error={errors.cvc?.message}>
              <input id="cvc" type="password" inputMode="numeric" autoComplete="cc-csc" placeholder={marca === 'American Express' ? '4 dígitos' : '3 dígitos'}
                maxLength={4} className={`${inputClass(!!errors.cvc)} font-mono`}
                {...register('cvc', { onChange: (e) => setValue('cvc', soloDigitos(e.target.value).slice(0, 4), { shouldValidate: true }) })} />
            </FormField>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 p-4 text-sm dark:border-gray-700/60">
          <p className="mb-2 font-semibold text-gray-800 dark:text-gray-100">Deposite o transfiera cada mes a:</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-gray-600 dark:text-gray-400">
            <dt>Banco</dt><dd className="font-medium text-gray-800 dark:text-gray-100">{CUENTA_BANCARIA.banco}</dd>
            <dt>Cuenta</dt><dd className="font-mono font-medium text-gray-800 dark:text-gray-100">{CUENTA_BANCARIA.numero}</dd>
            <dt>A nombre de</dt><dd className="font-medium text-gray-800 dark:text-gray-100">{CUENTA_BANCARIA.titular}</dd>
            <dt>Tipo</dt><dd>{CUENTA_BANCARIA.tipo}</dd>
          </dl>
          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">Al pagar, escriba aquí el número de la transferencia para registrarla.</p>
        </div>
      )}

      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Guardar método de pago</Button>
      </div>
    </form>
  )
}
