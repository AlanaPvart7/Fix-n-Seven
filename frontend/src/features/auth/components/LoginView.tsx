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
  const { loginEmployee, sessionEnded, dismissExpired } = useAuth()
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
        <h1 className="mb-1 text-3xl font-bold text-gray-800 dark:text-gray-100">¡Bienvenido! ✨</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Entrada para el personal del taller: administración, recepción y técnicos.</p>
      </div>

      {sessionEnded && (
        <div className="flex items-start justify-between gap-2 rounded-lg bg-yellow-500 px-3 py-2 text-sm text-white">
          <span>{sessionEnded === 'idle' ? '🔒 Cerramos su sesión porque pasaron 15 minutos sin actividad. Vuelva a entrar.' : '⏰ Su sesión venció. Vuelva a iniciar sesión.'}</span>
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

      <Button type="submit" variant="accent" className="w-full" disabled={!isValid} loading={isSubmitting}>
        {isSubmitting ? 'Verificando...' : 'Entrar'}
      </Button>

      <p className="border-t border-gray-100 pt-5 text-sm text-gray-500 dark:border-gray-700/60 dark:text-gray-400">
        ¿Su taller aún no tiene cuenta?{' '}
        <Link to="/registro" className="font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400">Registrar empresa</Link>
        <br />
        ¿Compró un equipo certificado?{' '}
        <Link to="/cuenta/login" className="font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400">Entrar a mi cuenta</Link>
      </p>
    </form>
  )
}
