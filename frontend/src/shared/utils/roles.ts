import type { Role } from '../types/api.types'

export const ROLE_LABELS: Record<Role, string> = {
  Admin: 'Administrador',
  Reception: 'Recepción',
  Technician: 'Técnico',
  Customer: 'Comprador',
}

export const STAFF_ROLES: Role[] = ['Admin', 'Reception', 'Technician']
