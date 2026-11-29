import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import { Brand } from '../../../layouts/Brand'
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
    <div className="min-h-screen bg-slate-950">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <Brand />
        <Link to="/login" className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800">Iniciar sesión</Link>
      </header>

      <section className="mx-auto max-w-5xl px-5 pb-16 pt-10 md:pt-20">
        <h1 className="max-w-3xl text-4xl font-black leading-tight text-white md:text-5xl">
          El cuaderno del taller, <span className="text-teal-400">en la nube</span>.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-400">
          Clientes, equipos, órdenes de servicio y certificados de calidad verificables con QR, para talleres y distribuidores de equipos electrónicos.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/registro" className="rounded-lg bg-teal-600 px-5 py-3 font-medium text-white hover:bg-teal-500">Registrar mi empresa</Link>
          <Link to="/login" className="rounded-lg bg-slate-800 px-5 py-3 font-medium text-slate-100 hover:bg-slate-700">Ya tengo cuenta</Link>
        </div>

        <form onSubmit={verificar} className="mt-14 max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="font-semibold text-white">🔎 Verificar un certificado</h2>
          <p className="mt-1 text-sm text-slate-400">Escriba el código del QR para ver el estado del equipo antes de comprarlo.</p>
          <div className="mt-4 flex gap-2">
            <input
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Ej. 5NH2W7X3R4"
              maxLength={20}
              className={`${inputClass()} font-mono uppercase`}
              aria-label="Código de verificación"
            />
            <button type="submit" disabled={!codigo.trim()} className="cursor-pointer rounded-lg bg-teal-600 px-4 text-sm font-medium text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500">
              Verificar
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
