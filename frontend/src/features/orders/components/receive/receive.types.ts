import type { CustomerSchemaType } from '../../../customers/schemas/customer.schema'
import type { NewEquipmentSchemaType } from '../../schemas/receive.schema'

// Lo que se va eligiendo en cada paso del asistente (todavia no se guarda nada en la API)
export type CustomerChoice =
  | { kind: 'existing'; id: string; name: string }
  | { kind: 'new'; data: CustomerSchemaType }
  | { kind: 'workshop' }

export type EquipmentChoice =
  | { kind: 'existing'; id: string; description: string }
  | { kind: 'new'; data: NewEquipmentSchemaType; categoryName: string }

export const nombreCliente = (c: CustomerChoice) =>
  c.kind === 'existing' ? c.name : c.kind === 'new' ? c.data.fullName : 'Equipo del taller'

export const descripcionEquipo = (e: EquipmentChoice) =>
  e.kind === 'existing' ? e.description : `${e.data.brand} ${e.data.model} · ${e.data.identifier}`
