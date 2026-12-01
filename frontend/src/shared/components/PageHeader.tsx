import type { ReactNode } from 'react'
import { InfoTip } from './InfoTip'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  help?: string           // explicacion corta (ⓘ) del concepto de la pantalla
}

// Cabecera de pagina de Mosaic: titulo a la izquierda, acciones a la derecha
export function PageHeader({ title, subtitle, actions, help }: PageHeaderProps) {
  return (
    <div className="mb-8 sm:flex sm:items-center sm:justify-between">
      <div className="mb-4 sm:mb-0">
        <h1 className="text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">{title}{help && <InfoTip text={help} className="ml-1" />}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
      </div>
      {actions && <div className="grid grid-flow-col justify-start gap-2 sm:auto-cols-max sm:justify-end">{actions}</div>}
    </div>
  )
}
