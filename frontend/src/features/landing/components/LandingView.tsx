import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import { Brand } from '../../../layouts/Brand'
import { ThemeToggle } from '../../../shared/components/ThemeToggle'
import { inputClass } from '../../../shared/utils/styles'

// Portada publica: entrar como taller, registrar empresa o verificar un certificado
export function LandingView() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [codigo, setCodigo] = useState('')

  if (session) return <Navigate to={session.role === 'Customer' ? '/mi-cuenta' : '/app'} replace />

  const verificar = (e: FormEvent) => {
    e.preventDefault()
    const limpio = codigo.trim().toUpperCase()
    if (limpio) navigate(`/verificar/${limpio}`)
  }

  return (
    <div className="min-h-[100dvh] bg-gray-100 dark:bg-gray-900">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Brand />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link to="/login" className="btn border-gray-200 bg-white text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300">
            Iniciar sesión
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-10 md:grid-cols-2 md:pt-20">
        <div>
          <span className="inline-flex rounded-full bg-violet-500/20 px-3 py-1 text-xs font-medium text-violet-700 dark:text-violet-400">
            Para talleres y distribuidores de equipos electrónicos
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-gray-800 md:text-5xl dark:text-gray-100">
            El cuaderno del taller, <span className="text-violet-500">en la nube</span>.
          </h1>
          <p className="mt-5 text-lg">
            Clientes, equipos, órdenes de servicio y certificados de calidad verificables con QR.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/registro" className="btn-lg bg-violet-500 text-white hover:bg-violet-600">Registrar mi empresa</Link>
            <Link to="/login" className="btn-lg bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white">
              Ya tengo cuenta
            </Link>
          </div>
          <Link to="/talleres" className="mt-4 inline-block text-sm font-medium text-violet-500 hover:text-violet-600">
            🗺️ Buscar un taller cerca de mí →
          </Link>
        </div>

        <form onSubmit={verificar} className="self-center rounded-xl bg-white p-6 shadow-xs dark:bg-gray-800">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">🔎 Verificar un certificado</h2>
          <p className="mt-1 text-sm">Escriba el código del QR para ver el estado del equipo antes de comprarlo.</p>
          <div className="mt-4 flex gap-2">
            <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ej. 5NH2W7X3R4" maxLength={20}
              className={`${inputClass()} font-mono uppercase`} aria-label="Código de verificación" />
            <button type="submit" disabled={!codigo.trim()}
              className="btn bg-violet-500 text-white hover:bg-violet-600 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 dark:disabled:bg-gray-700 dark:disabled:text-gray-500">
              Verificar
            </button>
          </div>
          <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">No necesita cuenta. Nunca se muestran datos del dueño.</p>
          <Link to="/seguimiento" className="mt-2 inline-block text-xs font-medium text-violet-500 hover:text-violet-600">
            ¿Reportó un certificado? Consulte el seguimiento →
          </Link>
          <Link to="/cuenta/login" className="mt-1 block text-xs font-medium text-violet-500 hover:text-violet-600">
            ¿Compró un equipo certificado? Entre a su cuenta →
          </Link>
        </form>
      </section>
    </div>
  )
}
