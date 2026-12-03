import { useCallback, useEffect, useRef, useState } from 'react'
import { readLastActivity, touchActivity } from '../auth/sessionStore'

// Cierre de sesion por inactividad: 15 minutos sin mover el mouse, teclear, tocar o desplazarse.
// El ultimo minuto se muestra un aviso con cuenta regresiva. La actividad se guarda en localStorage,
// asi todas las pestañas abiertas comparten el mismo reloj.
export const IDLE_LIMIT_MS = 15 * 60_000
export const IDLE_WARNING_MS = 60_000
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel'] as const

export function useIdleLogout(onTimeout: () => void) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  const timeoutRef = useRef(onTimeout)
  const warningRef = useRef(false)

  useEffect(() => { timeoutRef.current = onTimeout })

  useEffect(() => {
    if (readLastActivity() === null) touchActivity()
    let lastWrite = 0

    // Mientras el aviso esta abierto, mover el mouse no basta: hay que pulsar "Seguir conectado"
    const onActivity = () => {
      if (warningRef.current) return
      const now = Date.now()
      if (now - lastWrite > 5_000) {
        lastWrite = now
        touchActivity(now)
      }
    }

    const tick = () => {
      const idle = Date.now() - (readLastActivity() ?? Date.now())
      if (idle >= IDLE_LIMIT_MS) {
        warningRef.current = false
        setSecondsLeft(null)
        timeoutRef.current()
      } else if (idle >= IDLE_LIMIT_MS - IDLE_WARNING_MS) {
        warningRef.current = true
        setSecondsLeft(Math.ceil((IDLE_LIMIT_MS - idle) / 1000))
      } else {
        warningRef.current = false
        setSecondsLeft(null)
      }
    }

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    const timer = window.setInterval(tick, 1_000)
    tick()
    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity))
      window.clearInterval(timer)
    }
  }, [])

  const stay = useCallback(() => {
    warningRef.current = false
    touchActivity()
    setSecondsLeft(null)
  }, [])

  return { secondsLeft, stay }
}
