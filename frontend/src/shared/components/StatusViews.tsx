import { Link } from 'react-router-dom'

function Status({ code, title, text, tone }: { code: string; title: string; text: string; tone: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className={`text-6xl font-extrabold ${tone}`}>{code}</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-800 dark:text-gray-100">{title}</h1>
      <p className="mt-2 text-gray-500 dark:text-gray-400">{text}</p>
      <Link to="/" className="btn mt-6 bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white">
        Volver al inicio
      </Link>
    </div>
  )
}

export function NotFoundView() {
  return <Status code="404" title="Esta página no existe" text="Revise la dirección o vuelva al inicio." tone="text-violet-500" />
}

export function ForbiddenView() {
  return (
    <Status code="403" title="Su rol no tiene acceso a esta sección"
      text="Si cree que es un error, pida acceso al administrador del taller." tone="text-yellow-500" />
  )
}

export function RouteErrorView() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-6 text-center dark:bg-gray-900">
      <p className="text-5xl">🛠️</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-800 dark:text-gray-100">Algo salió mal al cargar esta pantalla</h1>
      <p className="mt-2 text-gray-500 dark:text-gray-400">Recargue la página. Si sigue pasando, avise al administrador.</p>
      <a href="/" className="btn mt-6 bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800">Ir al inicio</a>
    </div>
  )
}
