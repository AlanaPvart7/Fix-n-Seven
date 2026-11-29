import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { getEnterpriseTypesAsync, getPlansAsync } from '../api/authApi'
import { useAuth } from '../context/useAuth'
import { registerEnterpriseSchema, type RegisterEnterpriseSchemaType } from '../schemas/auth.schema'
import type { EnterpriseTypeResponseDto, PlanResponseDto } from '../types/auth.types'

// HU-01: registrar la empresa (taller o distribuidor) con su primer Admin
export function RegisterEnterpriseView() {
  const { registerEnterprise } = useAuth()
  const navigate = useNavigate()
  const [types, setTypes] = useState<EnterpriseTypeResponseDto[]>([])
  const [plans, setPlans] = useState<PlanResponseDto[]>([])
  const [errorCatalogos, setErrorCatalogos] = useState<string | null>(null)
  const [errorServidor, setErrorServidor] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([getEnterpriseTypesAsync(), getPlansAsync()])
      .then(([t, p]) => { setTypes(t); setPlans(p) })
      .catch((e) => setErrorCatalogos(extraerMensajeErrorBackend(e)))
  }, [])

  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(registerEnterpriseSchema),
    mode: 'onChange',
    defaultValues: { enterpriseName: '', enterpriseTypeId: '', planId: '', adminFullName: '', adminEmail: '', password: '' },
  })

  const onSubmit = async (datos: RegisterEnterpriseSchemaType) => {
    try {
      setErrorServidor(null)
      await registerEnterprise(datos)
      navigate('/app', { replace: true })
    } catch (error) {
      // Si .NET devuelve errores por campo, se pintan debajo de cada input
      Object.entries(extraerErroresPorCampo(error)).forEach(([campo, mensaje]) =>
        setError(campo as keyof RegisterEnterpriseSchemaType, { message: mensaje }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <h1 className="text-2xl font-bold text-white">Registrar empresa</h1>
        <p className="mt-1 text-sm text-slate-400">Cree su taller o distribuidora y su usuario administrador.</p>
      </div>

      <ServerErrorBanner message={errorCatalogos} />

      <FormField label="Nombre de la empresa" htmlFor="enterpriseName" error={errors.enterpriseName?.message}>
        <input id="enterpriseName" className={inputClass(!!errors.enterpriseName)} placeholder="Ej. Taller El Rápido"
          {...register('enterpriseName')} />
      </FormField>

      <FormField label="Tipo de empresa" htmlFor="enterpriseTypeId" error={errors.enterpriseTypeId?.message}>
        <select id="enterpriseTypeId" className={inputClass(!!errors.enterpriseTypeId)} {...register('enterpriseTypeId')}>
          <option value="">Seleccione...</option>
          {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </FormField>

      <FormField label="Plan" htmlFor="planId" error={errors.planId?.message}>
        <select id="planId" className={inputClass(!!errors.planId)} {...register('planId')}>
          <option value="">Seleccione...</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {p.maxUsers ?? 'ilimitados'} usuarios · {p.maxMonthlyOrders ?? 'ilimitadas'} órdenes/mes
            </option>
          ))}
        </select>
      </FormField>

      <div className="border-t border-slate-800 pt-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Administrador</p>
        <div className="space-y-4">
          <FormField label="Nombre completo" htmlFor="adminFullName" error={errors.adminFullName?.message}>
            <input id="adminFullName" className={inputClass(!!errors.adminFullName)} {...register('adminFullName')} />
          </FormField>
          <FormField label="Correo" htmlFor="adminEmail" error={errors.adminEmail?.message}>
            <input id="adminEmail" type="email" autoComplete="email" className={inputClass(!!errors.adminEmail)}
              {...register('adminEmail')} />
          </FormField>
          <FormField label="Contraseña" htmlFor="password" error={errors.password?.message}
            hint="Mínimo 8 caracteres, una mayúscula y un número.">
            <input id="password" type="password" autoComplete="new-password" className={inputClass(!!errors.password)}
              {...register('password')} />
          </FormField>
        </div>
      </div>

      <ServerErrorBanner message={errorServidor} />

      <Button type="submit" className="w-full" disabled={!isValid} loading={isSubmitting}>
        {isSubmitting ? 'Creando empresa...' : 'Crear empresa'}
      </Button>

      <p className="text-center text-sm text-slate-400">
        ¿Ya tiene cuenta? <Link to="/login" className="font-medium text-teal-400 hover:text-teal-300">Iniciar sesión</Link>
      </p>
    </form>
  )
}
