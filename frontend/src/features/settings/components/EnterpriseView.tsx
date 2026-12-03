import { useState } from 'react'
import { InfoTip } from '../../../shared/components/InfoTip'
import { GLOSARIO } from '../../../shared/utils/glossary'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { PageHeader } from '../../../shared/components/PageHeader'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { cardClass, inputClass, linkButtonSecondaryClass } from '../../../shared/utils/styles'
import { Link } from 'react-router-dom'
import { getMyEnterpriseAsync } from '../../auth/api/authApi'
import { GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import { WorkshopProfileSection } from '../../workshops/components/WorkshopProfileForm'
import { getCertificateSettingsAsync, updateCertificateSettingsAsync } from '../api/settingsApi'
import { certificateSettingsSchema, construirEscala, type CertificateSettingsSchemaType } from '../schemas/settings.schema'
import type { CertificateSettingsResponseDto } from '../types/settings.types'

// Mi empresa: datos del taller + vigencia y escala de los certificados (solo Admin)
export function EnterpriseView() {
  const empresa = useFetch('mi-empresa', getMyEnterpriseAsync)
  const ajustes = useFetch('cert-settings', getCertificateSettingsAsync)

  return (
    <div>
      <PageHeader title="Mi empresa" subtitle="Datos del taller, su perfil en el catálogo público y las reglas de sus certificados." />

      <section className={`${cardClass} mb-6 p-5`}>
        {empresa.error && <ErrorState message={empresa.error} onRetry={empresa.reload} />}
        {!empresa.data && !empresa.error && <p className="text-sm text-gray-500">Cargando…</p>}
        {empresa.data && (
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-violet-500 text-xl font-bold text-white">
              {empresa.data.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{empresa.data.name}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{empresa.data.enterpriseType} · Plan {empresa.data.plan}</p>
            </div>
            <Link to="/app/plan" className={linkButtonSecondaryClass}>Ver mi plan y pagos →</Link>
          </div>
        )}
      </section>

      <WorkshopProfileSection enterpriseId={empresa.data?.id} />

      {ajustes.loading && !ajustes.data && <LoadingState text="Cargando configuración..." />}
      {ajustes.error && <ErrorState message={ajustes.error} onRetry={ajustes.reload} />}
      {ajustes.data && <CertificateSettingsForm key={JSON.stringify(ajustes.data)} settings={ajustes.data} onSaved={ajustes.reload} />}
    </div>
  )
}

function CertificateSettingsForm({ settings, onSaved }: { settings: CertificateSettingsResponseDto; onSaved: () => void }) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const min = (g: string) => String(settings.gradeScale.find((x) => x.grade === g)?.minScore ?? '')

  const { register, handleSubmit, control, reset, formState: { errors, isValid, isSubmitting, isDirty } } = useForm({
    resolver: zodResolver(certificateSettingsSchema),
    mode: 'onChange',
    defaultValues: {
      validityDays: String(settings.validityDays),
      regularMin: min('Regular'),
      buenoMin: min('Bueno'),
      excelenteMin: min('Excelente'),
    },
  })
  const valores = useWatch({ control })
  const vista = isValid
    ? construirEscala({ regularMin: valores.regularMin ?? '', buenoMin: valores.buenoMin ?? '', excelenteMin: valores.excelenteMin ?? '' })
    : null

  const onSubmit = async (d: CertificateSettingsSchemaType) => {
    try {
      setErrorServidor(null)
      await updateCertificateSettingsAsync({ validityDays: Number(d.validityDays), gradeScale: construirEscala(d) })
      setAviso('Se guardó la configuración. Aplica a los certificados que se emitan desde ahora.')
      onSaved()
    } catch (error) {
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  // Escala inicial del sistema (CertificateGrades en el dominio): 0-59, 60-74, 75-89, 90-100
  const restaurar = () =>
    reset({ validityDays: valores.validityDays ?? String(settings.validityDays), regularMin: '60', buenoMin: '75', excelenteMin: '90' },
      { keepDefaultValues: true })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={`${cardClass} p-5`} noValidate>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">Certificados</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {settings.isDefaultScale ? 'Usa la escala inicial del sistema.' : 'Usa una escala personalizada.'} Los cambios no afectan a los certificados ya emitidos.
          </p>
        </div>
      </div>

      {aviso && <div className="mb-4"><SuccessBanner message={aviso} onClose={() => setAviso(null)} /></div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <FormField label="Vigencia (días)" htmlFor="validityDays" error={errors.validityDays?.message}
            hint={GLOSARIO.vigencia}>
            <input id="validityDays" type="number" min={1} max={365} className={inputClass(!!errors.validityDays)} {...register('validityDays')} />
          </FormField>
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100">Puntaje mínimo de cada nivel<InfoTip text={GLOSARIO.nivel} /></p>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Regular desde" htmlFor="regularMin" error={errors.regularMin?.message}>
              <input id="regularMin" type="number" min={1} max={100} className={inputClass(!!errors.regularMin)} {...register('regularMin', { deps: ['buenoMin', 'excelenteMin'] })} />
            </FormField>
            <FormField label="Bueno desde" htmlFor="buenoMin" error={errors.buenoMin?.message}>
              <input id="buenoMin" type="number" min={1} max={100} className={inputClass(!!errors.buenoMin)} {...register('buenoMin', { deps: ['regularMin', 'excelenteMin'] })} />
            </FormField>
            <FormField label="Excelente desde" htmlFor="excelenteMin" error={errors.excelenteMin?.message}>
              <input id="excelenteMin" type="number" min={1} max={100} className={inputClass(!!errors.excelenteMin)} {...register('excelenteMin', { deps: ['regularMin', 'buenoMin'] })} />
            </FormField>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Reprobado siempre empieza en 0 y Excelente termina en 100; los rangos se acomodan solos sin huecos.</p>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-800 dark:text-gray-100">Vista previa de la escala</p>
          {vista ? (
            <>
              <div className="flex h-3 overflow-hidden rounded-full">
                {vista.map((g) => (
                  <div key={g.grade} style={{ width: `${g.maxScore - g.minScore + 1}%` }}
                    className={{ Reprobado: 'bg-red-500', Regular: 'bg-yellow-500', Bueno: 'bg-sky-500', Excelente: 'bg-violet-500' }[g.grade]} />
                ))}
              </div>
              <ul className="mt-4 space-y-2">
                {[...vista].reverse().map((g) => (
                  <li key={g.grade} className="flex items-center justify-between text-sm">
                    <GradeBadge grade={g.grade} score={g.maxScore} />
                    <span className="font-mono text-gray-600 dark:text-gray-400">{g.minScore} – {g.maxScore}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-yellow-600 dark:text-yellow-500">Corrija los valores para ver la escala.</p>
          )}
        </div>
      </div>

      <div className="mt-5"><ServerErrorBanner message={errorServidor} /></div>
      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={restaurar}>Usar escala inicial (60/75/90)</Button>
        <Button type="submit" variant="accent" disabled={!isValid || !isDirty} loading={isSubmitting}>Guardar configuración</Button>
      </div>
    </form>
  )
}
