import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { createCustomerAsync, updateCustomerAsync } from '../api/customersApi'
import { customerSchema, type CustomerSchemaType } from '../schemas/customer.schema'
import type { CustomerResponseDto } from '../types/customer.types'

interface CustomerFormProps {
  customer?: CustomerResponseDto      // si viene, es edicion (PUT); si no, creacion (POST)
  onSaved: (customer: CustomerResponseDto) => void
  onCancel: () => void
}

export function CustomerForm({ customer, onSaved, onCancel }: CustomerFormProps) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(customerSchema),
    mode: 'onChange',
    defaultValues: {
      fullName: customer?.fullName ?? '',
      phone: customer?.phone ?? '',
      email: customer?.email ?? '',
    },
  })

  const onSubmit = async (datos: CustomerSchemaType) => {
    const dto = { ...datos, email: datos.email || null }
    try {
      setErrorServidor(null)
      if (customer) {
        await updateCustomerAsync(customer.id, dto)
        onSaved({ id: customer.id, ...dto })
      } else {
        onSaved(await createCustomerAsync(dto))
      }
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([campo, mensaje]) =>
        setError(campo as keyof CustomerSchemaType, { message: mensaje }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="Nombre completo" htmlFor="fullName" error={errors.fullName?.message}>
        <input id="fullName" autoFocus className={inputClass(!!errors.fullName)} {...register('fullName')} />
      </FormField>
      <FormField label="Teléfono" htmlFor="phone" error={errors.phone?.message}>
        <input id="phone" inputMode="tel" placeholder="9999-9999" className={inputClass(!!errors.phone)} {...register('phone')} />
      </FormField>
      <FormField label="Correo (opcional)" htmlFor="email" error={errors.email?.message}>
        <input id="email" type="email" className={inputClass(!!errors.email)} {...register('email')} />
      </FormField>

      <ServerErrorBanner message={errorServidor} />

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>
          {customer ? 'Guardar cambios' : 'Registrar cliente'}
        </Button>
      </div>
    </form>
  )
}
