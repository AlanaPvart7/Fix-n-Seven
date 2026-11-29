import type { ReactNode } from 'react'

interface FormFieldProps {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  children: ReactNode
}

// Etiqueta + control + mensaje de Zod en vivo, igual que en la clase 16
export function FormField({ label, htmlFor, error, hint, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-gray-800 dark:text-gray-100">{label}</label>
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-yellow-600 dark:text-yellow-500">⚡ {error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      ) : null}
    </div>
  )
}
