import { useEffect, useState } from 'react'
import { MiniQr } from './MiniQr'

const pasos = [
  { icono: '🔧', titulo: 'El taller recibe y repara', texto: 'Registra el equipo, asigna un técnico y anota trabajos y repuestos. Todo queda en el historial.' },
  { icono: '📜', titulo: 'Emite un certificado con QR', texto: 'Al terminar, el técnico califica el estado del equipo. El QR sale en el PDF que se entrega al cliente.' },
  { icono: '📱', titulo: 'Cualquiera lo verifica', texto: 'El dueño, o quien se lo va a comprar, escanea el QR y ve el estado certificado. Sin crear cuenta.' },
]

const panel = 'rounded-2xl bg-white p-5 shadow-lg ring-1 ring-black/5 dark:bg-gray-800 dark:ring-white/10'

// Mini pantallas de ejemplo de cada paso
function Pantalla({ paso }: { paso: number }) {
  if (paso === 0) {
    return (
      <div key="p0" className={`${panel} motion-safe:animate-aparecer`}>
        <div className="flex items-center justify-between">
          <p className="font-bold text-gray-800 dark:text-gray-100">Orden #A1B2 · iPhone 13</p>
          <span className="rounded-full bg-yellow-500/20 px-2 py-0.5 text-xs font-medium text-yellow-700 dark:text-yellow-400">En reparación</span>
        </div>
        <p className="mt-1 text-sm text-gray-500">Problema: pantalla rota · Técnico: Carlos</p>
        <ul className="mt-4 space-y-2 text-sm">
          {[['Repuesto', 'Pantalla OLED', 'L 2,500'], ['Trabajo', 'Cambio de pantalla', 'L 400']].map(([k, d, p], i) => (
            <li key={d} className="flex justify-between rounded-lg bg-gray-50 px-3 py-2 motion-safe:animate-aparecer dark:bg-gray-900/40" style={{ animationDelay: `${0.3 + i * 0.4}s` }}>
              <span><span className={`mr-2 text-xs font-semibold uppercase ${k === 'Trabajo' ? 'text-violet-500' : 'text-sky-500'}`}>{k}</span>{d}</span>
              <span className="font-medium">{p}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-right font-bold text-gray-800 dark:text-gray-100">Total L 2,900</p>
      </div>
    )
  }
  if (paso === 1) {
    return (
      <div key="p1" className={`${panel} border-l-4 border-green-500 motion-safe:animate-aparecer`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">Certificado de calidad</p>
            <p className="mt-1 text-lg font-bold text-gray-800 dark:text-gray-100">iPhone 13</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-400">Excelente · 95/100</span>
              <span className="rounded-full bg-green-500/20 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:text-green-400">Vigente 30 días</span>
            </div>
          </div>
          <MiniQr size="h-20 w-20" />
        </div>
        <div className="mt-4 rounded-lg border-2 border-dashed border-violet-400/60 bg-violet-500/10 p-3 text-center">
          <p className="text-[10px] font-semibold uppercase text-violet-700 dark:text-violet-400">Código privado para el dueño</p>
          <p className="font-mono text-lg font-bold tracking-wider text-gray-800 dark:text-gray-100">K7PM-2QXA-9TRB</p>
        </div>
      </div>
    )
  }
  return (
    <div key="p2" className="flex justify-center motion-safe:animate-aparecer">
      <div className="w-60 rounded-[2rem] border-[6px] border-gray-900 bg-gray-100 p-3 shadow-2xl dark:border-gray-700 dark:bg-gray-900">
        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-gray-300 dark:bg-gray-700" />
        <div className="rounded-xl bg-green-500 p-3 text-center text-white">
          <p className="text-2xl">✓</p>
          <p className="text-sm font-bold">Certificado válido</p>
        </div>
        <div className="mt-2 rounded-xl bg-white p-3 text-xs dark:bg-gray-800">
          <p className="font-bold text-gray-800 dark:text-gray-100">iPhone 13 · Excelente 95/100</p>
          <p className="mt-1 text-gray-500">Inspeccionado por Taller El Rápido</p>
          <p className="text-gray-500">Vence en 30 días</p>
        </div>
        <p className="mt-2 text-center text-[10px] text-gray-500">No muestra datos del dueño</p>
      </div>
    </div>
  )
}

// "Asi funciona": avanza solo cada 4.5 s; al tocar un paso se queda en ese
export function HowItWorks() {
  const [paso, setPaso] = useState(0)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    if (!auto) return
    const id = setInterval(() => setPaso((p) => (p + 1) % pasos.length), 4500)
    return () => clearInterval(id)
  }, [auto])

  return (
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <ol className="space-y-3">
        {pasos.map((p, i) => {
          const activo = i === paso
          return (
            <li key={p.titulo}>
              <button type="button" onClick={() => { setPaso(i); setAuto(false) }}
                className={`relative w-full cursor-pointer overflow-hidden rounded-2xl p-5 text-left transition ${activo
                  ? 'bg-white shadow-md ring-2 ring-violet-500 dark:bg-gray-800'
                  : 'bg-white/50 hover:bg-white dark:bg-gray-800/40 dark:hover:bg-gray-800'}`}>
                <div className="flex items-start gap-4">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl ${activo ? 'bg-violet-500/15' : 'bg-gray-100 dark:bg-gray-700'}`}>{p.icono}</span>
                  <div>
                    <p className={`font-bold ${activo ? 'text-gray-800 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
                      <span className="mr-1 text-violet-500">{i + 1}.</span>{p.titulo}
                    </p>
                    {activo && <p className="mt-1 text-sm text-gray-600 motion-safe:animate-aparecer dark:text-gray-400">{p.texto}</p>}
                  </div>
                </div>
                {activo && auto && (
                  <span key={`barra-${paso}`} className="absolute bottom-0 left-0 h-1 bg-violet-500 motion-safe:animate-progreso" aria-hidden="true" />
                )}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="min-h-80"><Pantalla paso={paso} /></div>
    </div>
  )
}
