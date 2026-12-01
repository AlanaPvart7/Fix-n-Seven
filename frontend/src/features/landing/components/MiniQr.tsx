// QR decorativo (no es un QR real): solo para las ilustraciones de la portada
const PATRON = [1,1,1,0,1,0,1,1,1, 1,0,1,0,0,1,1,0,1, 1,1,1,0,1,0,1,1,1, 0,0,0,1,1,0,0,1,0, 1,0,1,1,0,1,1,0,0, 0,1,0,0,1,1,0,1,1, 1,1,1,0,0,1,0,0,1, 1,0,1,1,1,0,1,1,0, 1,1,1,0,1,1,0,1,1]

export function MiniQr({ size = 'h-14 w-14' }: { size?: string }) {
  return (
    <div className={`grid shrink-0 grid-cols-9 gap-px rounded bg-white p-1 ${size}`} aria-hidden="true">
      {PATRON.map((b, i) => <span key={i} className={b ? 'bg-gray-900' : ''} />)}
    </div>
  )
}
