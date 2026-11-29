import { Link, Outlet } from 'react-router-dom'
import { Brand } from './Brand'

// Cascaron de las paginas publicas (verificacion por QR, reportes)
export function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-slate-800 bg-slate-950/80 px-5 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link to="/"><Brand size="sm" /></Link>
          <Link to="/login" className="text-sm text-slate-400 hover:text-white">Soy del taller</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  )
}
