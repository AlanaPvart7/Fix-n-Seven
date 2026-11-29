import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { useAuth } from '../context/useAuth'
import { loginSchema, type LoginSchemaType } from '../schemas/auth.schema'

// HU-02: login de empleados del taller (Admin, Recepcion, Tecnico)
export function LoginView() {
  const { loginEmployee, sessionExpired, dismissExpired } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/app'
  const [errorServidor, setErrorServidor] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (datos: LoginSchemaType) => {
    try {
      setErrorServidor(null)
      await loginEmployee(datos)
      navigate(from, { replace: true })
    } catch (error) {
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div>
        <h1 className="text-2xl font-bold text-white">Iniciar sesión</h1>
        <p className="mt-1 text-sm text-slate-400">Personal del taller o del distribuidor.</p>
      </div>

      {sessionExpired && (
        <div className="flex items-start justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-950/40 p-3 text-sm text-amber-300">
          <span>⏰ Su sesión venció. Vuelva a iniciar sesión.</span>
          <button type="button" onClick={dismissExpired} className="cursor-pointer">✕</button>
        </div>
      )}

      <FormField label="Correo" htmlFor="email" error={errors.email?.message}>
        <input id="email" type="email" autoComplete="email" autoFocus className={inputClass(!!errors.email)}
          {...register('email', { onChange: () => setErrorServidor(null) })} />
      </FormField>

      <FormField label="Contraseña" htmlFor="password" error={errors.password?.message}>
        <input id="password" type="password" autoComplete="current-password" className={inputClass(!!errors.password)}
          {...register('password', { onChange: () => setErrorServidor(null) })} />
      </FormField>

      <ServerErrorBanner message={errorServidor} />

      <Button type="submit" className="w-full" disabled={!isValid} loading={isSubmitting}>
        {isSubmitting ? 'Verificando...' : 'Entrar'}
      </Button>

      <p className="text-center text-sm text-slate-400">
        ¿Su taller aún no tiene cuenta?{' '}
        <Link to="/registro" className="font-medium text-teal-400 hover:text-teal-300">Registrar empresa</Link>
      </p>
    </form>
  )
}
