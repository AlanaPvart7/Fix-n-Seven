import type { ReactNode } from 'react'
import { Button } from './Button'

export function LoadingState({ text = 'Cargando...' }: { text?: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-10 text-center">
      <p className="animate-pulse font-semibold text-teal-400">⏳ {text}</p>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-6 text-center">
      <p className="mb-1 font-bold text-red-400">🚨 No se pudo cargar la información</p>
      <p className="text-sm text-slate-300">{message}</p>
      {onRetry && (
        <Button variant="ghost" className="mt-4" onClick={onRetry}>Reintentar</Button>
      )}
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center">
      <p className="font-semibold text-slate-200">{title}</p>
      {children && <div className="mt-2 text-sm text-slate-400">{children}</div>}
    </div>
  )
}

// Rechazo del servidor (.NET): el mensaje exacto que devolvio la API
export function ServerErrorBanner({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/60 p-3 text-sm text-red-300">
      <span>🛡️</span>
      <span>{message}</span>
    </div>
  )
}

export function SuccessBanner({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/50 p-3 text-sm text-emerald-300">
      <span>✅</span>
      <span>{message}</span>
    </div>
  )
}
