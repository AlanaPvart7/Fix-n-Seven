import { MiniQr } from './MiniQr'

const tarjeta = 'rounded-2xl bg-white shadow-lg ring-1 ring-black/5 dark:bg-gray-800 dark:ring-white/10'

// Ilustracion del hero: cambia segun quien visita (taller o comprador). Datos de ejemplo, no reales.
export function HeroVisual({ para }: { para: 'taller' | 'comprador' }) {
  if (para === 'comprador') {
    return (
      <div key="comprador" className="relative mx-auto flex w-full max-w-md items-center justify-center gap-4 motion-safe:animate-aparecer">
        {/* El QR del equipo */}
        <div className={`${tarjeta} hidden p-4 text-center sm:block`}>
          <MiniQr size="h-24 w-24" />
          <p className="mt-2 font-mono text-[10px] text-gray-500">EJEMPLO123</p>
          <p className="text-[10px] text-gray-400">en el PDF o el equipo</p>
        </div>
        <span className="hidden text-2xl text-sky-500 sm:block motion-safe:animate-pulse">→</span>
        {/* El celular del comprador */}
        <div className="w-56 rounded-[2rem] border-[6px] border-gray-900 bg-gray-100 p-3 shadow-2xl motion-safe:animate-flotar dark:border-gray-700 dark:bg-gray-900">
          <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-gray-300 dark:bg-gray-700" />
          <div className="rounded-xl border-l-4 border-green-500 bg-white p-3 dark:bg-gray-800">
            <p className="text-[9px] font-semibold uppercase text-gray-400">Certificado</p>
            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">Galaxy A54</p>
            <div className="mt-2 flex flex-wrap gap-1">
              <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[9px] font-medium text-green-700 dark:text-green-400">✓ Vigente</span>
              <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[9px] font-medium text-violet-700 dark:text-violet-400">Excelente · 95</span>
            </div>
            <p className="mt-2 text-[10px] text-gray-500">Batería nueva, pantalla original.</p>
          </div>
          <div className="mt-2 rounded-xl bg-white p-3 dark:bg-gray-800">
            <p className="text-[9px] font-semibold uppercase text-gray-400">Lo que compartió el dueño</p>
            <div className="mt-1 grid grid-cols-3 gap-1">
              {['bg-sky-200', 'bg-violet-200', 'bg-gray-200'].map((c) => <span key={c} className={`aspect-square rounded ${c}`} />)}
            </div>
            <p className="mt-1 text-[10px] text-gray-500">Incluye cargador y caja.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div key="taller" className="relative mx-auto w-full max-w-md motion-safe:animate-aparecer">
      <div className={`${tarjeta} p-4`}>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-bold text-gray-800 dark:text-gray-100">Buenas tardes, Ana 👋</p>
          <span className="rounded-lg bg-violet-500 px-2 py-1 text-[10px] font-semibold text-white">+ Recibir equipo</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[['Esperando técnico', '2', 'text-yellow-600'], ['En reparación', '5', 'text-sky-600'], ['Terminadas', '12', 'text-green-600']].map(([l, v, c]) => (
            <div key={l} className="rounded-lg bg-gray-50 p-2 dark:bg-gray-900/40">
              <p className="text-[9px] font-semibold uppercase text-gray-400">{l}</p>
              <p className={`text-lg font-bold ${c}`}>{v}</p>
            </div>
          ))}
        </div>
        <p className="mb-1 mt-3 text-[10px] font-semibold uppercase text-gray-400">Últimas órdenes</p>
        <ul className="space-y-1.5 text-xs">
          {[['iPhone 13 · pantalla', 'En proceso', 'bg-yellow-500/20 text-yellow-700'], ['Laptop HP · no enciende', 'Recibida', 'bg-sky-500/20 text-sky-700'], ['Galaxy A54 · batería', 'Cerrada', 'bg-green-500/20 text-green-700']].map(([t, e, c]) => (
            <li key={t} className="flex items-center justify-between rounded-md bg-gray-50 px-2 py-1.5 dark:bg-gray-900/40">
              <span className="text-gray-700 dark:text-gray-300">{t}</span>
              <span className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${c}`}>{e}</span>
            </li>
          ))}
        </ul>
      </div>
      {/* Certificado flotando */}
      <div className={`${tarjeta} absolute -bottom-8 -right-3 flex w-52 items-center gap-2 border-l-4 border-green-500 p-3 motion-safe:animate-flotar sm:-right-8`}>
        <MiniQr size="h-12 w-12" />
        <div>
          <p className="text-[9px] font-semibold uppercase text-gray-400">Certificado emitido</p>
          <p className="text-xs font-bold text-gray-800 dark:text-gray-100">Galaxy A54</p>
          <p className="text-[10px] text-green-600">✓ Vigente · Bueno 85</p>
        </div>
      </div>
    </div>
  )
}
