import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { cardClass, inputClass, selectClass, textLinkClass } from '../../../shared/utils/styles'
import { createPublicReportAsync } from '../api/reportsApi'
import { createReportSchema, type CreateReportSchemaType } from '../schemas/report.schema'
import { REPORT_REASON_LABELS, type ReportReason, type ReportResponseDto } from '../types/report.types'
import { AttachmentUploader } from './AttachmentUploader'

// Cualquiera reporta un certificado desde la pagina del QR, sin crear cuenta
export function PublicReportView() {
  const { code = '' } = useParams()
  const [creado, setCreado] = useState<ReportResponseDto | null>(null)
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(createReportSchema),
    mode: 'onChange',
    defaultValues: { reason: 'EstadoDistinto' as const, description: '', reporterName: '', reporterEmail: '', reporterPhone: '' },
  })

  const onSubmit = async (d: CreateReportSchemaType) => {
    try {
      setErrorServidor(null)
      setCreado(await createPublicReportAsync(code, { ...d, reporterPhone: d.reporterPhone || null }))
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof CreateReportSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  if (creado) {
    return (
      <div className="space-y-6">
        <div className={`${cardClass} border-l-4 border-green-500 p-5`}>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Reporte enviado</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            El taller que emitió el certificado lo revisará. Guarde este código para consultar el resultado:
          </p>
          <p className="my-3 font-mono text-2xl font-bold tracking-wider text-violet-600 dark:text-violet-400">{creado.trackingCode}</p>
          <Link to={`/seguimiento/${creado.trackingCode}`} className={`text-sm ${textLinkClass}`}>Ver el estado del reporte →</Link>
        </div>
        <div className={`${cardClass} p-5`}>
          <h2 className="mb-1 font-semibold text-gray-800 dark:text-gray-100">Adjuntar pruebas (opcional)</h2>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">Fotos o un video del equipo ayudan a que el taller lo revise más rápido.</p>
          <AttachmentUploader trackingCode={creado.trackingCode} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to={`/verificar/${code}`} className={`text-sm ${textLinkClass}`}>← Volver al certificado</Link>
        <h1 className="mt-2 text-2xl font-bold text-gray-800 dark:text-gray-100">Reportar un problema</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Certificado <span className="font-mono">{code}</span>. Úselo si el equipo no coincide con lo que dice el certificado.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className={`${cardClass} space-y-4 p-5`} noValidate>
        <FormField label="¿Qué pasa?" htmlFor="reason" error={errors.reason?.message}>
          <select id="reason" className={selectClass(!!errors.reason)} {...register('reason')}>
            {(Object.keys(REPORT_REASON_LABELS) as ReportReason[]).map((r) => <option key={r} value={r}>{REPORT_REASON_LABELS[r]}</option>)}
          </select>
        </FormField>
        <FormField label="Describa el problema" htmlFor="description" error={errors.description?.message}
          hint="Mínimo 20 caracteres. Ej.: “La batería dura 2 horas y el certificado dice 92 %”.">
          <textarea id="description" rows={4} className={`form-textarea ${inputClass(!!errors.description)}`} {...register('description')} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Su nombre" htmlFor="reporterName" error={errors.reporterName?.message}>
            <input id="reporterName" className={inputClass(!!errors.reporterName)} {...register('reporterName')} />
          </FormField>
          <FormField label="Teléfono (opcional)" htmlFor="reporterPhone" error={errors.reporterPhone?.message}>
            <input id="reporterPhone" inputMode="tel" className={inputClass(!!errors.reporterPhone)} {...register('reporterPhone')} />
          </FormField>
        </div>
        <FormField label="Su correo" htmlFor="reporterEmail" error={errors.reporterEmail?.message} hint="Solo para avisarle el resultado.">
          <input id="reporterEmail" type="email" className={inputClass(!!errors.reporterEmail)} {...register('reporterEmail')} />
        </FormField>
        <ServerErrorBanner message={errorServidor} />
        <div className="flex justify-end border-t border-gray-200 pt-4 dark:border-gray-700/60">
          <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Enviar reporte</Button>
        </div>
      </form>
    </div>
  )
}
