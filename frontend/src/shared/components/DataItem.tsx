import type { ReactNode } from 'react'

// Par etiqueta / valor para las fichas de detalle (dentro de un <dl>)
export function DataItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm text-gray-800 dark:text-gray-100">{children}</dd>
    </div>
  )
}
