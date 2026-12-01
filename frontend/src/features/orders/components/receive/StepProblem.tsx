import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../../shared/components/Button'
import { FormField } from '../../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../../shared/components/Feedback'
import { useFetch } from '../../../../shared/hooks/useFetch'
import { inputClass, selectClass } from '../../../../shared/utils/styles'
import { getTechniciansAsync } from '../../../employees/api/employeesApi'
import { problemSchema, type ProblemSchemaType } from '../../schemas/receive.schema'

interface Props {
  saving: boolean
  error: string | null
  onBack: () => void
  onSubmit: (d: ProblemSchemaType) => void
}

// Paso 3: ¿que le pasa al equipo? (y quien lo va a reparar)
export function StepProblem({ saving, error, onBack, onSubmit }: Props) {
  const tecnicos = useFetch('tecnicos', getTechniciansAsync)
  const { register, handleSubmit, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(problemSchema),
    mode: 'onChange',
    defaultValues: { reportedIssue: '', receivedCondition: '', technicianId: '' },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="¿Qué problema dice el cliente?" htmlFor="reportedIssue" error={errors.reportedIssue?.message}>
        <textarea id="reportedIssue" rows={3} autoFocus placeholder="No enciende, se calienta al cargar, pantalla rota…"
          className={`form-textarea ${inputClass(!!errors.reportedIssue)}`} {...register('reportedIssue')} />
      </FormField>
      <FormField label="¿Cómo llega el equipo? (opcional)" htmlFor="receivedCondition" error={errors.receivedCondition?.message}
        hint="Rayones, golpes y lo que deja con el equipo (cargador, funda…). Lo protege a usted si luego hay reclamos.">
        <textarea id="receivedCondition" rows={2} className={`form-textarea ${inputClass(!!errors.receivedCondition)}`} {...register('receivedCondition')} />
      </FormField>
      <FormField label="¿Quién lo va a reparar? (opcional)" htmlFor="technicianId"
        hint={tecnicos.data?.length === 0 ? 'Todavía no hay técnicos: el administrador los agrega en “Equipo de trabajo”.' : 'Puede dejarlo para después.'}>
        <select id="technicianId" className={selectClass()} {...register('technicianId')}>
          <option value="">{tecnicos.loading ? 'Cargando…' : 'Lo asigno después'}</option>
          {tecnicos.data?.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
        </select>
      </FormField>
      <ServerErrorBanner message={error} />
      <div className="flex justify-between gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onBack} disabled={saving}>← Atrás</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={saving}>✓ Recibir equipo</Button>
      </div>
    </form>
  )
}
