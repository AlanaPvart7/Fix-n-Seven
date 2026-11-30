import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass } from '../../../shared/utils/styles'
import { linkDeviceAsync } from '../api/myDevicesApi'
import { linkDeviceSchema, type LinkDeviceSchemaType } from '../schemas/device.schema'
import type { CustomerDeviceResponseDto } from '../types/device.types'

export function LinkDeviceForm({ onSaved, onCancel }: { onSaved: (d: CustomerDeviceResponseDto) => void; onCancel: () => void }) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(linkDeviceSchema),
    mode: 'onChange',
    defaultValues: { verificationCode: '', code: '' },
  })

  const onSubmit = async (d: LinkDeviceSchemaType) => {
    try {
      setErrorServidor(null)
      onSaved(await linkDeviceAsync({ verificationCode: d.verificationCode.toUpperCase(), code: d.code.toUpperCase() }))
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof LinkDeviceSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="Código del certificado" htmlFor="verificationCode" error={errors.verificationCode?.message}
        hint="El que aparece debajo del QR (ej. U9ZB5RKNJF).">
        <input id="verificationCode" autoFocus className={`${inputClass(!!errors.verificationCode)} font-mono uppercase`} {...register('verificationCode')} />
      </FormField>
      <FormField label="Código del dueño o de transferencia" htmlFor="code" error={errors.code?.message}
        hint="El que le dio el taller al emitir el certificado, o el que le pasó el dueño anterior.">
        <input id="code" className={`${inputClass(!!errors.code)} font-mono uppercase`} {...register('code')} />
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Vincular equipo</Button>
      </div>
    </form>
  )
}
