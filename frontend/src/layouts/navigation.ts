import type { Role } from '../shared/types/api.types'

export interface NavItem {
  to: string
  label: string
  icon: string
  roles: Role[]
}

// Menu del taller: cada opcion indica que roles la ven (la API vuelve a validar con [Authorize(Roles)])
export const NAV_ITEMS: NavItem[] = [
  { to: '/app', label: 'Inicio', icon: '🏠', roles: ['Admin', 'Reception', 'Technician'] },
  { to: '/app/clientes', label: 'Clientes', icon: '👥', roles: ['Admin', 'Reception'] },
]
