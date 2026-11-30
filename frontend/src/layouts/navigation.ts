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
      { to: '/app/ordenes', label: 'Órdenes', icon: 'orders', roles: ['Admin', 'Reception', 'Technician'] },
      { to: '/app/clientes', label: 'Clientes', icon: 'customers', roles: ['Admin', 'Reception'] },
      { to: '/app/equipos', label: 'Equipos', icon: 'equipment', roles: ['Admin', 'Reception'] },
      { to: '/app/recordatorios', label: 'Recordatorios', icon: 'reminders', roles: ['Admin', 'Reception'] },
      { to: '/app/reportes', label: 'Reportes', icon: 'reports', roles: ['Admin'] },
    ],
  },
  {
    title: 'Administración',
    items: [
      { to: '/app/ingresos', label: 'Ingresos', icon: 'income', roles: ['Admin'] },
      { to: '/app/empleados', label: 'Equipo de trabajo', icon: 'team', roles: ['Admin'] },
      { to: '/app/categorias', label: 'Categorías', icon: 'equipment', roles: ['Admin'] },
      { to: '/app/empresa', label: 'Mi empresa', icon: 'settings', roles: ['Admin'] },
    ],
  },
]

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items)
