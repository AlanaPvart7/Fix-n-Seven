import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { useAuth } from '../context/useAuth'
import { registerCustomerSchema, type RegisterCustomerSchemaType } from '../schemas/auth.schema'

// Registro del comprador: con la cuenta vincula los equipos que compró
export function CustomerRegisterView() {
  const { registerCustomer } = useAuth()
  const navigate = useNavigate()
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(registerCustomerSchema),
    mode: 'onChange',
    defaultValues: { fullName: '', email: '', phone: '', password: '' },
  })

  const onSubmit = async (d: RegisterCustomerSchemaType) => {
    try {
      setErrorServidor(null)
      await registerCustomer({ ...d, phone: d.phone || null })
      navigate('/mi-cuenta', { replace: true })
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof RegisterCustomerSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <h1 className="mb-1 text-3xl font-bold text-gray-800 dark:text-gray-100">Crear cuenta de dueño</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Es gratis. Después agregará su equipo con el código que le dio el taller.
        </p>
      </div>
      <FormField label="Nombre completo" htmlFor="fullName" error={errors.fullName?.message}>
        <input id="fullName" autoFocus className={inputClass(!!errors.fullName)} {...register('fullName')} />
      </FormField>
      <FormField label="Correo" htmlFor="email" error={errors.email?.message}>
        <input id="email" type="email" autoComplete="email" className={inputClass(!!errors.email)} {...register('email')} />
      </FormField>
      <FormField label="Teléfono (opcional)" htmlFor="phone" error={errors.phone?.message}>
        <input id="phone" inputMode="tel" className={inputClass(!!errors.phone)} {...register('phone')} />
      </FormField>
      <FormField label="Contraseña" htmlFor="password" error={errors.password?.message} hint="Mínimo 8 caracteres, con una mayúscula y un número.">
        <input id="password" type="password" autoComplete="new-password" className={inputClass(!!errors.password)} {...register('password')} />
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <Button type="submit" variant="accent" className="w-full" disabled={!isValid} loading={isSubmitting}>Crear cuenta</Button>
      <p className="border-t border-gray-100 pt-5 text-sm text-gray-500 dark:border-gray-700/60 dark:text-gray-400">
        ¿Ya tiene cuenta?{' '}
        <Link to="/cuenta/login" className="font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400">Entrar</Link>
      </p>
    </form>
  )
}
