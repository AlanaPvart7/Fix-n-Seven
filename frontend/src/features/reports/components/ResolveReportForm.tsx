import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { resolveReportAsync } from '../api/reportsApi'
import { resolveReportSchema, type ResolveReportSchemaType } from '../schemas/report.schema'

interface Props {
  reportId: string
  certificateIsRevoked: boolean
  onSaved: () => void
  onCancel: () => void
}

// Aceptar o rechazar el reporte; si se acepta se puede revocar el certificado en el mismo paso
export function ResolveReportForm({ reportId, certificateIsRevoked, onSaved, onCancel }: Props) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, setValue, control, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(resolveReportSchema),
    mode: 'onChange',
    defaultValues: { decision: 'Aceptado' as const, resolution: '', revokeCertificate: false },
  })
  const decision = useWatch({ control, name: 'decision' })

  const onSubmit = async (d: ResolveReportSchemaType) => {
    try {
      setErrorServidor(null)
      await resolveReportAsync(reportId, d)
      onSaved()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof ResolveReportSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  const opcion = (value: 'Aceptado' | 'Rechazado', titulo: string, detalle: string) => (
    <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${decision === value ? 'border-violet-500 bg-violet-500/5' : 'border-gray-200 dark:border-gray-700/60'}`}>
      <input type="radio" value={value} className="form-radio mt-0.5"
        {...register('decision', { onChange: () => { if (value === 'Rechazado') setValue('revokeCertificate', false, { shouldValidate: true }) } })} />
      <span>
        <span className="block text-sm font-medium text-gray-800 dark:text-gray-100">{titulo}</span>
        <span className="block text-xs text-gray-500 dark:text-gray-400">{detalle}</span>
      </span>
    </label>
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        {opcion('Aceptado', 'Aceptar', 'El reporte tiene razón.')}
        {opcion('Rechazado', 'Rechazar', 'El certificado es correcto.')}
      </div>

      <FormField label="Explicación" htmlFor="resolution" error={errors.resolution?.message}
        hint="La verá quien hizo el reporte al consultar su código de seguimiento.">
        <textarea id="resolution" rows={4} className={`form-textarea ${inputClass(!!errors.resolution)}`} {...register('resolution')} />
      </FormField>

      {decision === 'Aceptado' && !certificateIsRevoked && (
        <label className="flex items-start gap-3 rounded-lg bg-red-500/10 p-3">
          <input type="checkbox" className="form-checkbox mt-0.5" {...register('revokeCertificate')} />
          <span className="text-sm text-red-700 dark:text-red-400">
            Revocar también el certificado: el QR pasará a mostrar “CERTIFICADO NO VÁLIDO”.
          </span>
        </label>
      )}
      {errors.revokeCertificate && <p className="text-xs font-medium text-yellow-600 dark:text-yellow-500">⚡ {errors.revokeCertificate.message}</p>}

      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Guardar decisión</Button>
      </div>
    </form>
  )
}
