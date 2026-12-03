import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { IDLE_LIMIT_MS } from '../../../shared/hooks/useIdleLogout'
import { formatearFecha } from '../../../shared/utils/format'
import { cardClass, inputClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { changeMyPasswordAsync, getMyProfileAsync, updateMyProfileAsync } from '../api/myAccountApi'
import {
  changePasswordSchema, profileSchema, type ChangePasswordSchemaType, type ProfileSchemaType,
} from '../schemas/profile.schema'
import type { CustomerProfileResponseDto } from '../types/device.types'

// Mis datos: nombre, telefono y contraseña del dueño
export function MyProfileView() {
  const perfil = useFetch('mi-perfil', getMyProfileAsync)
  const { logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">Mis datos</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Solo usted los ve. Los talleres y los compradores <strong>nunca</strong> ven su nombre, correo ni teléfono.
        </p>
      </div>

      {perfil.loading && !perfil.data && <LoadingState text="Cargando sus datos..." />}
      {perfil.error && <ErrorState message={perfil.error} onRetry={perfil.reload} />}
      {perfil.data && <ProfileForm key={JSON.stringify(perfil.data)} profile={perfil.data} onSaved={perfil.reload} />}

      <PasswordForm />

      <section className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div>
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">🔒 Sesión</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Por seguridad, su sesión se cierra sola después de {IDLE_LIMIT_MS / 60_000} minutos sin usar la página.
            Si está en una computadora compartida, cierre sesión al terminar.
          </p>
        </div>
        <Button variant="secondary" onClick={() => { logout(); navigate('/', { replace: true }) }}>Cerrar sesión</Button>
      </section>
    </div>
  )
}

function ProfileForm({ profile, onSaved }: { profile: CustomerProfileResponseDto; onSaved: () => void }) {
  const { updateSessionName } = useAuth()
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isDirty, isSubmitting } } = useForm({
    resolver: zodResolver(profileSchema),
    mode: 'onChange',
    defaultValues: { fullName: profile.fullName, phone: profile.phone ?? '' },
  })

  const onSubmit = async (f: ProfileSchemaType) => {
    try {
      setErrorServidor(null)
      const r = await updateMyProfileAsync({ fullName: f.fullName.trim(), phone: f.phone.trim() || null })
      updateSessionName(r.fullName)   // el saludo y el menu muestran el nombre nuevo
      setAviso('Se guardaron sus datos.')
      onSaved()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([k, m]) => setError(k as keyof ProfileSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={`${cardClass} space-y-4 p-5`} noValidate>
      <div className="flex flex-wrap items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 text-xl font-bold text-white">
          {profile.fullName.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">Datos personales</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Con cuenta desde el {formatearFecha(profile.createdAt)}</p>
        </div>
      </div>
      <SuccessBanner message={aviso} onClose={() => setAviso(null)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Nombre completo" htmlFor="fullName" error={errors.fullName?.message}>
          <input id="fullName" autoComplete="name" className={inputClass(!!errors.fullName)} {...register('fullName')} />
        </FormField>
        <FormField label="Teléfono (opcional)" htmlFor="phone" error={errors.phone?.message}>
          <input id="phone" type="tel" autoComplete="tel" className={inputClass(!!errors.phone)} {...register('phone')} />
        </FormField>
      </div>
      <FormField label="Correo" htmlFor="email" hint="Es su usuario para entrar; no se puede cambiar.">
        <input id="email" value={profile.email} readOnly disabled className={`${inputClass()} cursor-not-allowed opacity-70`} />
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="submit" variant="accent" disabled={!isValid || !isDirty} loading={isSubmitting}>Guardar cambios</Button>
      </div>
    </form>
  )
}

function PasswordForm() {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const { register, handleSubmit, reset, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onChange',
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = async (f: ChangePasswordSchemaType) => {
    try {
      setErrorServidor(null)
      await changeMyPasswordAsync({ currentPassword: f.currentPassword, newPassword: f.newPassword })
      reset()
      setAviso('Listo: la próxima vez entre con su contraseña nueva.')
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([k, m]) => setError(k as keyof ChangePasswordSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={`${cardClass} space-y-4 p-5`} noValidate>
      <div>
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">Cambiar contraseña</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Mínimo 8 caracteres, con al menos una mayúscula y un número.</p>
      </div>
      <SuccessBanner message={aviso} onClose={() => setAviso(null)} />
      <FormField label="Contraseña actual" htmlFor="currentPassword" error={errors.currentPassword?.message}>
        <input id="currentPassword" type="password" autoComplete="current-password" className={inputClass(!!errors.currentPassword)}
          {...register('currentPassword', { onChange: () => setErrorServidor(null) })} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Contraseña nueva" htmlFor="newPassword" error={errors.newPassword?.message}>
          <input id="newPassword" type="password" autoComplete="new-password" className={inputClass(!!errors.newPassword)} {...register('newPassword', { deps: ['confirmPassword'] })} />
        </FormField>
        <FormField label="Repita la contraseña nueva" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <input id="confirmPassword" type="password" autoComplete="new-password" className={inputClass(!!errors.confirmPassword)} {...register('confirmPassword')} />
        </FormField>
      </div>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Cambiar contraseña</Button>
      </div>
    </form>
  )
}
