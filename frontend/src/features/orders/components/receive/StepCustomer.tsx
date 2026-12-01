import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../../shared/components/Button'
import { FormField } from '../../../../shared/components/FormField'
import { InfoTip } from '../../../../shared/components/InfoTip'
import { GLOSARIO } from '../../../../shared/utils/glossary'
import { inputClass } from '../../../../shared/utils/styles'
import { CustomerPicker, type PickedCustomer } from '../../../equipment/components/CustomerPicker'
import { customerSchema, type CustomerSchemaType } from '../../../customers/schemas/customer.schema'
import type { CustomerChoice } from './receive.types'

type Modo = 'existing' | 'new' | 'workshop'

const opciones: { value: Modo; titulo: string; detalle: string }[] = [
  { value: 'existing', titulo: 'Cliente que ya vino antes', detalle: 'Búsquelo por nombre o teléfono.' },
  { value: 'new', titulo: 'Cliente nuevo', detalle: 'Registre sus datos aquí mismo.' },
  { value: 'workshop', titulo: 'Es del taller', detalle: 'Un equipo propio, sin cliente.' },
]

// Paso 1: ¿de quien es el equipo?
export function StepCustomer({ initial, onNext }: { initial: CustomerChoice | null; onNext: (c: CustomerChoice) => void }) {
  const [modo, setModo] = useState<Modo>(initial?.kind ?? 'existing')
  const [existente, setExistente] = useState<PickedCustomer | null>(
    initial?.kind === 'existing' ? { id: initial.id, name: initial.name } : null,
  )
  const { register, handleSubmit, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(customerSchema),
    mode: 'onChange',
    defaultValues: initial?.kind === 'new' ? initial.data : { fullName: '', phone: '', email: '' },
  })

  const continuarNuevo = (data: CustomerSchemaType) => onNext({ kind: 'new', data })

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {opciones.map((o) => (
          <button key={o.value} type="button" onClick={() => setModo(o.value)}
            className={`cursor-pointer rounded-xl border-2 p-4 text-left transition ${modo === o.value
              ? 'border-violet-500 bg-violet-500/5'
              : 'border-gray-200 hover:border-gray-300 dark:border-gray-700/60 dark:hover:border-gray-600'}`}>
            <span className="block font-semibold text-gray-800 dark:text-gray-100">
              {o.titulo}
              {o.value === 'workshop' && <InfoTip text={GLOSARIO.equipoTaller} />}
            </span>
            <span className="mt-1 block text-sm text-gray-500 dark:text-gray-400">{o.detalle}</span>
          </button>
        ))}
      </div>

      {modo === 'existing' && (
        <div className="space-y-4">
          <CustomerPicker value={existente} onChange={setExistente} />
          <div className="flex justify-end">
            <Button variant="accent" disabled={!existente}
              onClick={() => existente && onNext({ kind: 'existing', id: existente.id, name: existente.name })}>
              Continuar →
            </Button>
          </div>
        </div>
      )}

      {modo === 'new' && (
        <form onSubmit={handleSubmit(continuarNuevo)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nombre completo" htmlFor="fullName" error={errors.fullName?.message}>
              <input id="fullName" autoFocus className={inputClass(!!errors.fullName)} {...register('fullName')} />
            </FormField>
            <FormField label="Teléfono" htmlFor="phone" error={errors.phone?.message}>
              <input id="phone" inputMode="tel" placeholder="9999-9999" className={inputClass(!!errors.phone)} {...register('phone')} />
            </FormField>
          </div>
          <FormField label="Correo (opcional)" htmlFor="email" error={errors.email?.message}>
            <input id="email" type="email" className={inputClass(!!errors.email)} {...register('email')} />
          </FormField>
          <div className="flex justify-end">
            <Button type="submit" variant="accent" disabled={!isValid}>Continuar →</Button>
          </div>
        </form>
      )}

      {modo === 'workshop' && (
        <div className="flex justify-end">
          <Button variant="accent" onClick={() => onNext({ kind: 'workshop' })}>Continuar →</Button>
        </div>
      )}
    </div>
  )
}
