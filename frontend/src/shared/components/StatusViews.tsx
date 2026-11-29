import { Link } from 'react-router-dom'

export function NotFoundView() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-6xl font-black text-teal-500">404</p>
      <h1 className="mt-4 text-2xl font-bold text-white">Esta página no existe</h1>
      <p className="mt-2 text-slate-400">Revise la dirección o vuelva al inicio.</p>
      <Link to="/" className="mt-6 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-500">Ir al inicio</Link>
    </div>
  )
}

export function ForbiddenView() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-6xl font-black text-amber-500">403</p>
      <h1 className="mt-4 text-2xl font-bold text-white">Su rol no tiene acceso a esta sección</h1>
      <p className="mt-2 text-slate-400">Si cree que es un error, pida acceso al administrador del taller.</p>
      <Link to="/" className="mt-6 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-500">Ir al inicio</Link>
    </div>
  )
}

export function RouteErrorView() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 p-6 text-center">
      <p className="text-5xl">🛠️</p>
      <h1 className="mt-4 text-2xl font-bold text-white">Algo salió mal al cargar esta pantalla</h1>
      <p className="mt-2 text-slate-400">Recargue la página. Si sigue pasando, avise al administrador.</p>
      <a href="/" className="mt-6 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-500">Ir al inicio</a>
    </div>
  )
}
