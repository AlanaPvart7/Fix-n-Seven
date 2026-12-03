import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/context/useAuth'
import { BillingAlert } from '../features/billing/components/BillingAlert'
import { IdleSessionGuard } from '../shared/components/IdleSessionGuard'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

// Cascaron de la aplicacion del taller (estructura del Dashboard de Mosaic)
export function AppLayout() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!session) return null

  const salir = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex h-[100dvh] overflow-hidden">
      <Sidebar role={session.role} open={sidebarOpen} setOpen={setSidebarOpen} />

      <div className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
        <Header session={session} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} onLogout={salir} />
        {session.role === 'Admin' && <BillingAlert />}
        <main className="grow">
          <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
      <IdleSessionGuard loginPath="/login" />
    </div>
  )
}
