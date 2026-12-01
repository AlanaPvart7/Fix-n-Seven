import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SessionActions } from '../../../layouts/SessionActions'
import { Brand } from '../../../layouts/Brand'
import { ThemeToggle } from '../../../shared/components/ThemeToggle'
import { inputClass } from '../../../shared/utils/styles'
import { HeroVisual } from './HeroVisual'
import { HowItWorks } from './HowItWorks'
import { PlansSection } from './PlansSection'

type Para = 'taller' | 'comprador'

const textos: Record<Para, { etiqueta: string; titulo: [string, string, string]; sub: string }> = {
  taller: {
    etiqueta: 'Software en la nube para talleres de reparación',
    titulo: ['Su taller ordenado y cada equipo ', 'certificado', '.'],
    sub: 'Órdenes, técnicos, cobros y certificados con QR en un solo lugar. Sin instalar nada: entre desde cualquier computadora o celular.',
  },
  comprador: {
    etiqueta: 'Para quien compra o tiene un equipo usado',
    titulo: ['Sepa en qué estado está el equipo ', 'antes de comprarlo', '.'],
    sub: 'Escanee el QR del certificado o escriba su código: verá lo que el taller revisó, el nivel y si sigue vigente.',
  },
}

// Portada: el visitante elige si es taller o comprador y solo ve lo suyo
export function LandingView() {
  const navigate = useNavigate()
  const [para, setPara] = useState<Para>('taller')
  const [codigo, setCodigo] = useState('')

  const verificar = (e: FormEvent) => {
    e.preventDefault()
    const limpio = codigo.trim().toUpperCase()
    if (limpio) navigate(`/verificar/${limpio}`)
  }
  const t = textos[para]

  return (
    <div className="min-h-[100dvh] bg-gray-100 text-gray-600 dark:bg-gray-900 dark:text-gray-400">
      <header className="sticky top-0 z-30 border-b border-gray-200/70 bg-gray-100/80 backdrop-blur dark:border-gray-700/60 dark:bg-gray-900/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Brand />
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <a href="#como-funciona" className="hover:text-gray-900 dark:hover:text-gray-100">Cómo funciona</a>
            <a href="#planes" className="hover:text-gray-900 dark:hover:text-gray-100">Planes</a>
            <Link to="/talleres" className="hover:text-gray-900 dark:hover:text-gray-100">Buscar taller</Link>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <SessionActions invitado={
              <Link to={para === 'comprador' ? '/cuenta/login' : '/login'}
                className="btn border-gray-200 bg-white text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300">
                Entrar
              </Link>
            } />
          </div>
        </div>
      </header>

      {/* Hero con selector de publico */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-500/10" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-10 md:grid-cols-2 md:pt-16">
          <div>
            <div className="mb-6 inline-flex rounded-full bg-white p-1 shadow-xs dark:bg-gray-800" role="tablist" aria-label="¿Quién es usted?">
              {([['taller', '🔧 Tengo un taller'], ['comprador', '📱 Voy a comprar un equipo']] as const).map(([v, l]) => (
                <button key={v} role="tab" aria-selected={para === v} onClick={() => setPara(v)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition ${para === v
                    ? v === 'taller' ? 'bg-violet-500 text-white shadow' : 'bg-sky-500 text-white shadow'
                    : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'}`}>
                  {l}
                </button>
              ))}
            </div>

            <div key={para} className="motion-safe:animate-aparecer">
              <p className={`text-sm font-semibold uppercase tracking-wide ${para === 'taller' ? 'text-violet-500' : 'text-sky-500'}`}>{t.etiqueta}</p>
              <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-gray-800 md:text-5xl dark:text-gray-100">
                {t.titulo[0]}<span className={para === 'taller' ? 'text-violet-500' : 'text-sky-500'}>{t.titulo[1]}</span>{t.titulo[2]}
              </h1>
              <p className="mt-5 max-w-lg text-lg">{t.sub}</p>

              {para === 'taller' ? (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/registro" className="btn-lg bg-violet-500 text-white shadow-lg shadow-violet-500/30 hover:bg-violet-600">Registrar mi taller</Link>
                  <a href="#planes" className="btn-lg border-gray-200 bg-white text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300">Ver planes</a>
                </div>
              ) : (
                <form onSubmit={verificar} className="mt-8 max-w-lg">
                  <div className="flex gap-2 rounded-2xl bg-white p-2 shadow-lg dark:bg-gray-800">
                    <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código del QR, ej. AB12CD34EF" maxLength={20}
                      className={`${inputClass()} border-0! font-mono uppercase shadow-none`} aria-label="Código del certificado" />
                    <button type="submit" disabled={!codigo.trim()}
                      className="btn shrink-0 bg-sky-500 text-white hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-50">Verificar</button>
                  </div>
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <Link to="/cuenta/registro" className="font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400">Ya es mío: guardarlo en mi cuenta →</Link>
                    <Link to="/talleres" className="font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400">Buscar un taller →</Link>
                  </p>
                </form>
              )}
            </div>
          </div>

          <HeroVisual para={para} />
        </div>
      </section>

      {/* Como funciona (interactivo) */}
      <section id="como-funciona" className="scroll-mt-16 bg-white/60 py-20 dark:bg-gray-800/30">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Así funciona</h2>
          <p className="mt-2 max-w-xl">Del mostrador del taller al celular de quien compra el equipo, en tres pasos.</p>
          <div className="mt-10"><HowItWorks /></div>
        </div>
      </section>

      {/* Por que en la nube (SaaS) */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ['☁️', 'En la nube, sin instalar', 'Entra desde el navegador de cualquier computadora o celular. Sus datos se guardan y respaldan solos.'],
            ['🔒', 'Cada taller, su espacio privado', 'Sus clientes, órdenes e ingresos solo los ve su equipo. Cada persona entra con su rol.'],
            ['🌐', 'Certificados que valen afuera', 'Cualquier comprador verifica los certificados de cualquier taller, y lo encuentra en el catálogo.'],
          ].map(([i, ti, tx]) => (
            <div key={ti} className="rounded-2xl bg-white p-6 shadow-xs dark:bg-gray-800">
              <span className="text-3xl">{i}</span>
              <h3 className="mt-3 font-bold text-gray-800 dark:text-gray-100">{ti}</h3>
              <p className="mt-1 text-sm">{tx}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Planes */}
      <section id="planes" className="scroll-mt-16 bg-white/60 py-20 dark:bg-gray-800/30">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Planes para talleres</h2>
            <p className="mt-2">Elija según el tamaño de su taller. Verificar certificados es siempre gratis para los compradores.</p>
          </div>
          <PlansSection />
        </div>
      </section>

      {/* Preguntas */}
      <section className="mx-auto max-w-3xl px-5 py-20">
        <h2 className="mb-6 text-center text-2xl font-bold text-gray-800 dark:text-gray-100">Preguntas frecuentes</h2>
        <div className="space-y-3">
          {[
            ['¿Necesito una cuenta para verificar un certificado?', 'No. Cualquiera escanea el QR o escribe el código y ve el estado del equipo. Nunca se muestran los datos del dueño.'],
            ['¿Qué garantiza el certificado?', 'Que un técnico identificado inspeccionó el equipo en esa fecha y obtuvo ese resultado. No garantiza el precio, la propiedad ni el funcionamiento futuro.'],
            ['¿Qué pasa si el certificado ya no es válido?', 'Si vence o el taller lo anula, la página del QR lo muestra claramente.'],
            ['Tengo un taller, ¿cómo empiezo?', 'Registre su taller, agregue a sus técnicos y use “Recibir equipo”. El inicio le muestra los primeros pasos.'],
          ].map(([p, r]) => (
            <details key={p} className="group rounded-2xl bg-white shadow-xs dark:bg-gray-800">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-gray-800 dark:text-gray-100">
                {p}<span className="text-xl text-violet-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="px-5 pb-5 text-sm">{r}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Cierre */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-linear-to-r from-violet-600 to-sky-500 p-8 text-white md:p-12">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">¿Listo para ordenar su taller?</h2>
            <p className="mt-1 text-white/80">Regístrelo hoy y entregue su primer equipo con certificado.</p>
          </div>
          <Link to="/registro" className="btn-lg bg-white text-violet-700 hover:bg-violet-50">Registrar mi taller</Link>
        </div>
      </section>

      <footer className="border-t border-gray-200 py-8 dark:border-gray-700/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-xs">
          <Brand />
          <div className="flex flex-wrap gap-4">
            <Link to="/talleres" className="hover:text-gray-800 dark:hover:text-gray-200">Catálogo de talleres</Link>
            <Link to="/seguimiento" className="hover:text-gray-800 dark:hover:text-gray-200">Seguimiento de reportes</Link>
            <Link to="/cuenta/login" className="hover:text-gray-800 dark:hover:text-gray-200">Mi cuenta de dueño</Link>
            <Link to="/login" className="hover:text-gray-800 dark:hover:text-gray-200">Entrada del taller</Link>
          </div>
          <span>Fix n' Seven · IS-912 · UNAH</span>
        </div>
      </footer>
    </div>
  )
}
