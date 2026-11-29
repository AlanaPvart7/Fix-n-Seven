import type { Role } from '../shared/types/api.types'
import type { IconName } from './icons'

export interface NavItem {
  to: string
  label: string
  icon: IconName
  roles: Role[]
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

// Menu del taller por grupos. Cada opcion indica que roles la ven
// (la API vuelve a validar con [Authorize(Roles = ...)])
export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Taller',
    items: [
      { to: '/app', label: 'Inicio', icon: 'home', roles: ['Admin', 'Reception', 'Technician'] },
      { to: '/app/clientes', label: 'Clientes', icon: 'customers', roles: ['Admin', 'Reception'] },
    ],
  },
]

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items)
