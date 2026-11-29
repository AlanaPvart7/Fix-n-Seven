import type { ReactNode } from 'react'
import { Button } from './Button'

export function LoadingState({ text = 'Cargando...' }: { text?: string }) {
  return (
    <div className="rounded-xl bg-white p-10 text-center shadow-xs dark:bg-gray-800">
      <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{text}</p>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-500/30 dark:bg-red-500/10">
      <p className="mb-1 font-semibold text-red-700 dark:text-red-400">No se pudo cargar la información</p>
      <p className="text-sm text-red-600 dark:text-red-300">{message}</p>
      {onRetry && <Button variant="secondary" className="mt-4" onClick={onRetry}>Reintentar</Button>}
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-800">
      <p className="font-semibold text-gray-800 dark:text-gray-100">{title}</p>
      {children && <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">{children}</div>}
    </div>
  )
}

// Rechazo del servidor (.NET): el mensaje exacto que devolvio la API
export function ServerErrorBanner({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm text-white">
      <svg className="mt-[3px] shrink-0 fill-current opacity-80" width="16" height="16" viewBox="0 0 16 16">
        <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm3.5 10.1l-1.4 1.4L8 9.4l-2.1 2.1-1.4-1.4L6.6 8 4.5 5.9l1.4-1.4L8 6.6l2.1-2.1 1.4 1.4L9.4 8l2.1 2.1z" />
      </svg>
      <span>{message}</span>
    </div>
  )
}

export function SuccessBanner({ message, onClose }: { message: string | null; onClose?: () => void }) {
  if (!message) return null
  return (
    <div role="status" className="flex items-start justify-between gap-2 rounded-lg bg-green-500 px-3 py-2 text-sm text-white">
      <span className="flex items-start gap-2">
        <svg className="mt-[3px] shrink-0 fill-current opacity-80" width="16" height="16" viewBox="0 0 16 16">
          <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zM7 11.4L3.6 8 5 6.6l2 2 4-4L12.4 6 7 11.4z" />
        </svg>
        {message}
      </span>
      {onClose && <button onClick={onClose} aria-label="Cerrar aviso" className="cursor-pointer opacity-70 hover:opacity-100">✕</button>}
    </div>
  )
}
