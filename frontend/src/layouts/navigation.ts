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
    title: 'Día a día',
    items: [
      { to: '/app', label: 'Inicio', icon: 'home', roles: ['Admin', 'Reception', 'Technician'] },
      { to: '/app/recibir', label: 'Recibir equipo', icon: 'receive', roles: ['Admin', 'Reception'] },
      { to: '/app/ordenes', label: 'Órdenes', icon: 'orders', roles: ['Admin', 'Reception', 'Technician'] },
      { to: '/app/recordatorios', label: 'Recordatorios', icon: 'reminders', roles: ['Admin', 'Reception'] },
    ],
  },
  {
    title: 'Registros',
    items: [
      { to: '/app/clientes', label: 'Clientes', icon: 'customers', roles: ['Admin', 'Reception'] },
      { to: '/app/equipos', label: 'Equipos', icon: 'equipment', roles: ['Admin', 'Reception'] },
    ],
  },
  {
    title: 'Administración',
    items: [
      { to: '/app/reportes', label: 'Reportes de certificados', icon: 'reports', roles: ['Admin'] },
      { to: '/app/ingresos', label: 'Ingresos', icon: 'income', roles: ['Admin'] },
      { to: '/app/empleados', label: 'Equipo de trabajo', icon: 'team', roles: ['Admin'] },
      { to: '/app/categorias', label: 'Tipos de equipo', icon: 'devices', roles: ['Admin'] },
      { to: '/app/empresa', label: 'Mi empresa', icon: 'settings', roles: ['Admin'] },
      { to: '/app/plan', label: 'Mi plan y pagos', icon: 'billing', roles: ['Admin'] },
    ],
  },
  {
    title: 'Ayuda',
    items: [
      { to: '/app/guia', label: 'Guía rápida', icon: 'help', roles: ['Admin', 'Reception', 'Technician'] },
      { to: '/app/soporte', label: 'Soporte', icon: 'support', roles: ['Admin', 'Reception', 'Technician'] },
    ],
  },
]

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items)
