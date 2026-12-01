import { useNavigate } from 'react-router-dom'

// "← Volver": regresa a la pagina anterior; si se entro directo por un enlace, va a la de respaldo
export function BackButton({ fallback = '/', label = 'Volver', className = '' }: { fallback?: string; label?: string; className?: string }) {
  const navigate = useNavigate()
  const hayAnterior = ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0
  return (
    <button type="button" onClick={() => (hayAnterior ? navigate(-1) : navigate(fallback))}
      className={`inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-gray-500 hover:text-violet-600 dark:text-gray-400 dark:hover:text-violet-400 ${className}`}>
      <span aria-hidden="true">←</span> {label}
    </button>
  )
}
