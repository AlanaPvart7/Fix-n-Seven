import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { selectClass } from '../../../shared/utils/styles'
import { getTechniciansAsync } from '../../employees/api/employeesApi'
import { assignTechnicianAsync } from '../api/ordersApi'
import { assignTechnicianSchema, type AssignTechnicianSchemaType } from '../schemas/order.schema'

interface Props {
  orderId: string
  currentTechnicianId: string | null
  onSaved: () => void
  onCancel: () => void
}

// HU-08: asignar (o cambiar) el tecnico; la orden pasa a "En proceso"
export function AssignTechnicianForm({ orderId, currentTechnicianId, onSaved, onCancel }: Props) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const tecnicos = useFetch('tecnicos', getTechniciansAsync)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(assignTechnicianSchema),
    mode: 'onChange',
    defaultValues: { technicianId: currentTechnicianId ?? '' },
  })

  const onSubmit = async (d: AssignTechnicianSchemaType) => {
    try {
      setErrorServidor(null)
      await assignTechnicianAsync(orderId, d)
      onSaved()
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof AssignTechnicianSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="Técnico" htmlFor="technicianId" error={errors.technicianId?.message ?? tecnicos.error ?? undefined}
        hint={tecnicos.data?.length === 0 ? 'No hay técnicos todavía: regístrelos en Administración → “Equipo de trabajo”.' : undefined}>
        <select id="technicianId" autoFocus className={selectClass(!!errors.technicianId)} {...register('technicianId')}>
          <option value="">{tecnicos.loading ? 'Cargando…' : 'Elija un técnico'}</option>
          {tecnicos.data?.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
        </select>
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>Asignar</Button>
      </div>
    </form>
  )
}
