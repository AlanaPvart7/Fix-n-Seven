// Explica de donde salen los dos codigos para agregar un equipo (con un "recorte" del PDF de ejemplo)
export function HowToLink() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_16rem]">
      <ol className="space-y-4">
        {[
          ['Busque el código del certificado', 'Está debajo del código QR, en el PDF que le dio el taller (10 letras y números).'],
          ['Tenga a mano su código privado', 'El taller se lo entrega al certificar el equipo (formato XXXX-XXXX-XXXX). Si lo compró usado, el dueño anterior le da un código de transferencia.'],
          ['Agregue el equipo', 'Con “+ Agregar equipo” escriba los dos códigos. Después podrá subir fotos y mostrarlo a quien se lo quiera comprar.'],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500 text-sm font-bold text-white">{i + 1}</span>
            <div>
              <p className="font-semibold text-gray-800 dark:text-gray-100">{t}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{d}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* Recorte de ejemplo del PDF */}
      <div className="rounded-lg border border-dashed border-gray-300 bg-white p-3 text-[11px] text-gray-700 shadow-xs dark:border-gray-600" aria-hidden="true">
        <p className="mb-2 text-[10px] font-semibold uppercase text-gray-400">Así se ve en el PDF</p>
        <div className="flex gap-3">
          <div className="grid h-14 w-14 shrink-0 grid-cols-4 gap-0.5 bg-white p-1">
            {[1,0,1,1,0,1,0,1,1,1,0,0,1,0,1,1].map((b, i) => <span key={i} className={b ? 'bg-gray-900' : ''} />)}
          </div>
          <div>
            <p className="font-semibold">Certificado de calidad</p>
            <p>Nivel: Bueno (85/100)</p>
            <p className="mt-1 rounded bg-sky-100 px-1 font-mono font-bold text-sky-800">Código: AB12CD34EF</p>
          </div>
        </div>
        <p className="mt-3 rounded bg-violet-100 px-1 py-0.5 font-mono font-bold text-violet-800">Código del dueño: K7PM-2QXA-9TRB</p>
        <p className="mt-1 text-[10px] text-gray-400">← este lo entrega el taller aparte</p>
      </div>
    </div>
  )
}
