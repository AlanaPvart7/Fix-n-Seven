import { useState } from 'react'
import { InfoTip } from '../../../shared/components/InfoTip'
import { GLOSARIO } from '../../../shared/utils/glossary'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ErrorState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { cardClass, inputClass, textLinkClass } from '../../../shared/utils/styles'
import { getMyWorkshopProfileAsync, updateMyWorkshopProfileAsync } from '../api/workshopsApi'
import { workshopProfileSchema, type WorkshopProfileSchemaType } from '../schemas/workshop.schema'
import type { WorkshopProfileDto } from '../types/workshop.types'
import { LocationPicker } from './LocationPicker'

// Seccion de "Mi empresa": perfil para el catalogo publico de talleres
export function WorkshopProfileSection({ enterpriseId }: { enterpriseId: string | undefined }) {
  const perfil = useFetch('mi-perfil-publico', getMyWorkshopProfileAsync)
  if (perfil.error) return <ErrorState message={perfil.error} onRetry={perfil.reload} />
  if (!perfil.data) return <div className={`${cardClass} p-5 text-sm text-gray-500`}>Cargando perfil público…</div>
  return <ProfileForm key={JSON.stringify(perfil.data)} profile={perfil.data} enterpriseId={enterpriseId} onSaved={perfil.reload} />
}

function ProfileForm({ profile, enterpriseId, onSaved }: { profile: WorkshopProfileDto; enterpriseId: string | undefined; onSaved: () => void }) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const { register, handleSubmit, setError, control, formState: { errors, isValid, isSubmitting, isDirty } } = useForm({
    resolver: zodResolver(workshopProfileSchema),
    mode: 'onChange',
    defaultValues: {
      description: profile.description ?? '',
      city: profile.city ?? '',
      address: profile.address ?? '',
      phone: profile.phone ?? '',
      whatsApp: profile.whatsApp ?? '',
      openingHours: profile.openingHours ?? '',
      latitude: profile.latitude,
      longitude: profile.longitude,
      isListed: profile.isListed,
    },
  })
  const nulo = (v: string) => (v === '' ? null : v)

  const onSubmit = async (d: WorkshopProfileSchemaType) => {
    try {
      setErrorServidor(null)
      await updateMyWorkshopProfileAsync({
        description: nulo(d.description), city: nulo(d.city), address: nulo(d.address), phone: nulo(d.phone),
        whatsApp: nulo(d.whatsApp), openingHours: nulo(d.openingHours),
        latitude: d.latitude, longitude: d.longitude, isListed: d.isListed,
      })
      setAviso(d.isListed ? 'Se guardó el perfil. Su taller ya aparece en el catálogo público.' : 'Se guardó el perfil (no aparece en el catálogo).')
      onSaved()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof WorkshopProfileSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={`${cardClass} mb-6 p-5`} noValidate>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">Perfil público<InfoTip text={GLOSARIO.perfilPublico} /></h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Lo que ven los clientes en el catálogo de talleres y en la página del QR.</p>
        </div>
        {profile.isListed && enterpriseId && (
          <Link to={`/talleres/${enterpriseId}`} target="_blank" className={`text-sm ${textLinkClass}`}>Ver mi ficha pública ↗</Link>
        )}
      </div>

      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <FormField label="Descripción" htmlFor="description" error={errors.description?.message}
            hint="Qué reparan, años de experiencia, garantía…">
            <textarea id="description" rows={3} className={`form-textarea ${inputClass(!!errors.description)}`} {...register('description')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Ciudad" htmlFor="city" error={errors.city?.message}>
              <input id="city" placeholder="Tegucigalpa" className={inputClass(!!errors.city)} {...register('city')} />
            </FormField>
            <FormField label="Teléfono" htmlFor="phone" error={errors.phone?.message}>
              <input id="phone" inputMode="tel" placeholder="2222-3333" className={inputClass(!!errors.phone)} {...register('phone')} />
            </FormField>
          </div>
          <FormField label="Dirección" htmlFor="address" error={errors.address?.message}>
            <input id="address" placeholder="Col. Palmira, frente al parque, local 4" className={inputClass(!!errors.address)} {...register('address')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="WhatsApp (opcional)" htmlFor="whatsApp" error={errors.whatsApp?.message}>
              <input id="whatsApp" inputMode="tel" placeholder="9999-8888" className={inputClass(!!errors.whatsApp)} {...register('whatsApp')} />
            </FormField>
            <FormField label="Horario (opcional)" htmlFor="openingHours" error={errors.openingHours?.message}>
              <input id="openingHours" placeholder="Lun–Sáb 8:00–18:00" className={inputClass(!!errors.openingHours)} {...register('openingHours')} />
            </FormField>
          </div>
        </div>

        <div>
          <p className="mb-1 text-sm font-medium text-gray-800 dark:text-gray-100">Ubicación del local</p>
          <Controller name="latitude" control={control} render={({ field: lat }) => (
            <Controller name="longitude" control={control} render={({ field: lng }) => (
              <LocationPicker
                hasError={!!errors.latitude}
                value={lat.value !== null && lng.value !== null ? { lat: lat.value, lng: lng.value } : null}
                onChange={(p) => { lat.onChange(p?.lat ?? null); lng.onChange(p?.lng ?? null) }} />
            )} />
          )} />
          {errors.latitude && <p className="mt-1 text-xs font-medium text-yellow-600 dark:text-yellow-500">⚡ {errors.latitude.message}</p>}
        </div>
      </div>

      <label className="mt-5 flex items-start gap-3 rounded-lg bg-violet-500/10 p-3">
        <input type="checkbox" className="form-checkbox mt-0.5" {...register('isListed', { deps: ['city', 'address', 'phone', 'latitude'] })} />
        <span className="text-sm text-gray-700 dark:text-gray-300">
          <strong>Aparecer en el catálogo público de talleres.</strong> Requiere ciudad, dirección, teléfono y la ubicación en el mapa.
        </span>
      </label>

      <div className="mt-4"><ServerErrorBanner message={errorServidor} /></div>
      <div className="mt-4 flex justify-end border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="submit" variant="accent" disabled={!isValid || !isDirty} loading={isSubmitting}>Guardar perfil</Button>
      </div>
    </form>
  )
}
