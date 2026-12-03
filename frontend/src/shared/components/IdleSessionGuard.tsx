import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/context/useAuth'
import { IDLE_LIMIT_MS, useIdleLogout } from '../hooks/useIdleLogout'
import { Button } from './Button'

// Se monta dentro de las areas privadas (taller y comprador). Si nadie usa la pagina
// por 15 minutos, avisa durante 1 minuto y luego cierra la sesion y vuelve al login.
export function IdleSessionGuard({ loginPath }: { loginPath: string }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const salir = (reason: 'idle' | 'manual') => {
    logout(reason)
    navigate(reason === 'idle' ? loginPath : '/', { replace: true })
  }
  const { secondsLeft, stay } = useIdleLogout(() => salir('idle'))

  if (secondsLeft === null) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 px-4">
      <div role="alertdialog" aria-modal="true" aria-labelledby="idle-title"
        className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-lg dark:bg-gray-800">
        <p className="text-4xl">⏳</p>
        <h2 id="idle-title" className="mt-2 text-lg font-bold text-gray-800 dark:text-gray-100">¿Sigue ahí?</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Pasaron {IDLE_LIMIT_MS / 60_000 - 1} minutos sin actividad. Por seguridad cerraremos su sesión en
        </p>
        <p className="my-3 font-mono text-4xl font-bold text-violet-500" aria-live="polite">{secondsLeft}s</p>
        <div className="flex flex-col gap-2">
          <Button variant="accent" onClick={stay} autoFocus>Seguir conectado</Button>
          <Button variant="secondary" onClick={() => salir('manual')}>Cerrar sesión ahora</Button>
        </div>
      </div>
    </div>
  )
}
