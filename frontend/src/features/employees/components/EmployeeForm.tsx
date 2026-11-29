import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass, selectClass } from '../../../shared/utils/styles'
import { createEmployeeAsync, updateEmployeeAsync } from '../api/employeesApi'
import {
  createEmployeeSchema, updateEmployeeSchema, type CreateEmployeeSchemaType, type UpdateEmployeeSchemaType,
} from '../schemas/employee.schema'
import type { EmployeeResponseDto } from '../types/employee.types'

interface Props {
  onSaved: (employee: EmployeeResponseDto) => void
  onCancel: () => void
}

function RoleOptions() {
  return (
    <>
      <option value="Technician">Técnico</option>
      <option value="Reception">Recepción</option>
      <option value="Admin">Administrador</option>
    </>
  )
}

function Acciones({ onCancel, disabled, loading, label }: { onCancel: () => void; disabled: boolean; loading: boolean; label: string }) {
  return (
    <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
      <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>Cancelar</Button>
      <Button type="submit" variant="accent" disabled={disabled} loading={loading}>{label}</Button>
    </div>
  )
}

// POST /api/employees: crea la cuenta con la que el empleado inicia sesion
export function CreateEmployeeForm({ onSaved, onCancel }: Props) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(createEmployeeSchema),
    mode: 'onChange',
    defaultValues: { fullName: '', email: '', password: '', role: 'Technician' as const },
  })

  const onSubmit = async (d: CreateEmployeeSchemaType) => {
    try {
      setErrorServidor(null)
      onSaved(await createEmployeeAsync(d))
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof CreateEmployeeSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="Nombre completo" htmlFor="fullName" error={errors.fullName?.message}>
        <input id="fullName" autoFocus className={inputClass(!!errors.fullName)} {...register('fullName')} />
      </FormField>
      <FormField label="Correo" htmlFor="email" error={errors.email?.message} hint="Con este correo inicia sesión.">
        <input id="email" type="email" autoComplete="off" className={inputClass(!!errors.email)} {...register('email')} />
      </FormField>
      <FormField label="Contraseña inicial" htmlFor="password" error={errors.password?.message}
        hint="Mínimo 8 caracteres, con una mayúscula y un número. Compártala con el empleado.">
        <input id="password" type="password" autoComplete="new-password" className={inputClass(!!errors.password)} {...register('password')} />
      </FormField>
      <FormField label="Rol" htmlFor="role" error={errors.role?.message}>
        <select id="role" className={selectClass(!!errors.role)} {...register('role')}><RoleOptions /></select>
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <Acciones onCancel={onCancel} disabled={!isValid} loading={isSubmitting} label="Registrar empleado" />
    </form>
  )
}

// PUT /api/employees/{id}: nombre y rol
export function EditEmployeeForm({ employee, onSaved, onCancel }: Props & { employee: EmployeeResponseDto }) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(updateEmployeeSchema),
    mode: 'onChange',
    defaultValues: { fullName: employee.fullName, role: employee.role },
  })

  const onSubmit = async (d: UpdateEmployeeSchemaType) => {
    try {
      setErrorServidor(null)
      await updateEmployeeAsync(employee.id, d)
      onSaved({ ...employee, ...d })
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([c, m]) => setError(c as keyof UpdateEmployeeSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <p className="text-sm text-gray-500 dark:text-gray-400">{employee.email}</p>
      <FormField label="Nombre completo" htmlFor="fullName" error={errors.fullName?.message}>
        <input id="fullName" autoFocus className={inputClass(!!errors.fullName)} {...register('fullName')} />
      </FormField>
      <FormField label="Rol" htmlFor="role" error={errors.role?.message}>
        <select id="role" className={selectClass(!!errors.role)} {...register('role')}><RoleOptions /></select>
      </FormField>
      <ServerErrorBanner message={errorServidor} />
      <Acciones onCancel={onCancel} disabled={!isValid} loading={isSubmitting} label="Guardar cambios" />
    </form>
  )
}
