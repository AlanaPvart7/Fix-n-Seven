import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ServerErrorBanner } from '../../../shared/components/Feedback'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { inputClass, selectClass } from '../../../shared/utils/styles'
import { createCategoryAsync, updateCategoryAsync } from '../api/equipmentApi'
import { categorySchema, type CategorySchemaType } from '../schemas/equipment.schema'
import type { EquipmentCategoryResponseDto } from '../types/equipment.types'

interface CategoryFormProps {
  category?: EquipmentCategoryResponseDto
  onSaved: (category: EquipmentCategoryResponseDto) => void
  onCancel: () => void
}

export function CategoryForm({ category, onSaved, onCancel }: CategoryFormProps) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting } } = useForm({
    resolver: zodResolver(categorySchema),
    mode: 'onChange',
    defaultValues: {
      name: category?.name ?? '',
      identifierLabel: category?.identifierLabel ?? '',
      usageUnit: category?.usageUnit ?? 'Fechas',
    },
  })

  const onSubmit = async (datos: CategorySchemaType) => {
    try {
      setErrorServidor(null)
      if (category) {
        await updateCategoryAsync(category.id, datos)
        onSaved({ id: category.id, ...datos })
      } else {
        onSaved(await createCategoryAsync(datos))
      }
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([campo, mensaje]) =>
        setError(campo as keyof CategorySchemaType, { message: mensaje }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField label="Nombre" htmlFor="name" error={errors.name?.message}>
        <input id="name" autoFocus placeholder="Celular, Laptop, Consola…" className={inputClass(!!errors.name)} {...register('name')} />
      </FormField>
      <FormField label="¿Cómo se identifica?" htmlFor="identifierLabel" error={errors.identifierLabel?.message}
        hint="Nombre del dato único del equipo: IMEI, N° de serie, código de activo…">
        <input id="identifierLabel" placeholder="IMEI" className={inputClass(!!errors.identifierLabel)} {...register('identifierLabel')} />
      </FormField>
      <FormField label="Medida de uso" htmlFor="usageUnit" error={errors.usageUnit?.message}
        hint="“Horas” para equipos con horómetro; “Fechas” para el resto. Define cómo se calculan los recordatorios.">
        <select id="usageUnit" className={selectClass(!!errors.usageUnit)} {...register('usageUnit')}>
          <option value="Fechas">Fechas</option>
          <option value="Horas">Horas</option>
        </select>
      </FormField>

      <ServerErrorBanner message={errorServidor} />

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
        <Button type="submit" variant="accent" disabled={!isValid} loading={isSubmitting}>
          {category ? 'Guardar cambios' : 'Crear categoría'}
        </Button>
      </div>
    </form>
  )
}
