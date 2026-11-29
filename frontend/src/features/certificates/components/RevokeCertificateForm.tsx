import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { revokeCertificateAsync } from '../api/certificatesApi'
import { revokeCertificateSchema, type RevokeCertificateSchemaType } from '../schemas/certificate.schema'

interface RevokeCertificateFormProps {
  certificateId: string
  verificationCode: string
  onRevoked: () => void
  onCancel: () => void
}

// HU-15: revocar un certificado (el QR pasa a mostrar "CERTIFICADO NO VÁLIDO")
export function RevokeCertificateForm({ certificateId, verificationCode, onRevoked, onCancel }: RevokeCertificateFormProps) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(revokeCertificateSchema),
    mode: 'onChange',
    defaultValues: { reason: '' },
  })

  const onSubmit = async (datos: RevokeCertificateSchemaType) => {
    try {
      setErrorServidor(null)
      await revokeCertificateAsync(certificateId, datos)
      onRevoked()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([campo, mensaje]) =>
        setError(campo as keyof RevokeCertificateSchemaType, { message: mensaje }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        El certificado <span className="font-mono font-semibold text-gray-800 dark:text-gray-100">{verificationCode}</span> dejará
        de ser válido y quien escanee el QR lo verá en rojo. Esta acción no se puede deshacer.
      </p>
      <FormField label="Motivo" htmlFor="reason" error={errors.reason?.message}>
        <textarea id="reason" rows={3} autoFocus className={`form-textarea ${inputClass(!!errors.reason)}`} {...register('reason')} />
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="danger" disabled={!isValid} loading={isSubmitting}>Revocar certificado</Button>
      </div>
    </form>
  )
}
