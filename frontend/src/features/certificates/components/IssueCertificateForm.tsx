import { useState } from 'react'
import { GLOSARIO } from '../../../shared/utils/glossary'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ErrorState, LoadingState, ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { inputClass, selectClass } from '../../../shared/utils/styles'
import { getCertificateSettingsAsync } from '../../settings/api/settingsApi'
import { issueCertificateAsync } from '../api/certificatesApi'
import { createIssueCertificateSchema, type GradeRange, type IssueCertificateSchemaType } from '../schemas/certificate.schema'
import type { CertificateResponseDto } from '../types/certificate.types'

interface Props {
  equipmentId: string
  serviceOrderId: string | null
  onIssued: (certificate: CertificateResponseDto) => void
  onCancel: () => void
}

// HU-14: primero se carga la escala de niveles de la empresa y con ella se arma el esquema Zod
export function IssueCertificateForm(props: Props) {
  const settings = useFetch('cert-settings', getCertificateSettingsAsync)
  if (settings.error) return <ErrorState message={settings.error} onRetry={settings.reload} />
  if (!settings.data) return <LoadingState text="Cargando la escala de niveles..." />
  return <IssueForm {...props} scale={settings.data.gradeScale} validityDays={settings.data.validityDays} />
}

function IssueForm({ equipmentId, serviceOrderId, onIssued, onCancel, scale, validityDays }: Props & { scale: GradeRange[]; validityDays: number }) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, control, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(createIssueCertificateSchema(scale)),
    mode: 'onChange',
    defaultValues: { grade: 'Bueno' as const, score: '', observations: '', publicSummary: '' },
  })
  const grade = useWatch({ control, name: 'grade' })
  const rango = scale.find((g) => g.grade === grade)

  const onSubmit = async (d: IssueCertificateSchemaType) => {
    try {
      setErrorServidor(null)
      onIssued(await issueCertificateAsync({
        equipmentId,
        serviceOrderId,
        grade: d.grade,
        score: Number(d.score),
        observations: d.observations || null,
        publicSummary: d.publicSummary || null,
      }))
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof IssueCertificateSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        El certificado tendrá una vigencia de <span className="font-semibold">{validityDays} días</span> y un código QR que
        cualquier comprador puede escanear para verificar el estado del equipo.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Nivel" htmlFor="grade" error={errors.grade?.message} hint={GLOSARIO.nivel}>
          <select id="grade" className={selectClass(!!errors.grade)} {...register('grade')}>
            {scale.map((g) => <option key={g.grade} value={g.grade}>{g.grade} ({g.minScore}–{g.maxScore})</option>)}
          </select>
        </FormField>
        <FormField label="Puntaje (0 a 100)" htmlFor="score" error={errors.score?.message}
          hint={rango ? `Para ${rango.grade}: de ${rango.minScore} a ${rango.maxScore}.` : undefined}>
          <input id="score" type="number" min={0} max={100} step={1} inputMode="numeric" autoFocus
            className={inputClass(!!errors.score)} {...register('score')} />
        </FormField>
      </div>
      <FormField label="Resumen público (opcional)" htmlFor="publicSummary" error={errors.publicSummary?.message}
        hint="Lo ve quien escanea el QR. Ej.: “Batería al 92 %, pantalla original sin rayones”.">
        <textarea id="publicSummary" rows={2} className={`form-textarea ${inputClass(!!errors.publicSummary)}`} {...register('publicSummary')} />
      </FormField>
      <FormField label="Observaciones internas (opcional)" htmlFor="observations" error={errors.observations?.message}
        hint="Solo las ve el taller.">
        <textarea id="observations" rows={2} className={`form-textarea ${inputClass(!!errors.observations)}`} {...register('observations')} />
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Emitir certificado</Button>
      </div>
    </form>
  )
}
