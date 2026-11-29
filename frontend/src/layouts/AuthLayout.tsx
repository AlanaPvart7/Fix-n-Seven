import { Link, Outlet } from 'react-router-dom'
import { ThemeToggle } from '../shared/components/ThemeToggle'
import { Brand } from './Brand'

// Pantallas de acceso (patron de Mosaic: formulario a la izquierda, panel de marca a la derecha)
export function AuthLayout() {
  return (
    <main className="bg-white dark:bg-gray-900">
      <div className="relative flex">
        <div className="w-full md:w-1/2">
          <div className="flex min-h-[100dvh] flex-col after:flex-1">
            <div className="flex-1">
              <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link to="/"><Brand /></Link>
                <ThemeToggle />
              </div>
            </div>
            <div className="mx-auto w-full max-w-sm px-4 py-8">
              <Outlet />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 right-0 top-0 hidden md:block md:w-1/2" aria-hidden="true">
          <div className="flex h-full flex-col justify-center bg-linear-to-br from-violet-600 via-violet-500 to-sky-500 p-12 text-white">
            <p className="text-sm font-semibold uppercase tracking-widest text-violet-100">Fix n' Seven</p>
            <p className="mt-4 max-w-md text-4xl font-bold leading-tight">El cuaderno del taller, en la nube.</p>
            <ul className="mt-8 space-y-3 text-violet-50">
              <li>✓ Historial de cada equipo y sus órdenes</li>
              <li>✓ Certificados de calidad verificables con QR</li>
              <li>✓ Recordatorios para llamar al cliente a tiempo</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}
