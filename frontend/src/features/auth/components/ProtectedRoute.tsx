import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '../../../shared/types/api.types'
import { ForbiddenView } from '../../../shared/components/StatusViews'
import { useAuth } from '../context/useAuth'

interface ProtectedRouteProps {
  roles?: Role[]          // si se indica, solo esos roles entran
  loginPath?: string      // a donde mandar si no hay sesion
}

// Guardia de navegacion: sin JWT -> /login; con JWT pero rol equivocado -> 403
export function ProtectedRoute({ roles, loginPath = '/login' }: ProtectedRouteProps) {
  const { session } = useAuth()
  const location = useLocation()

  if (!session) return <Navigate to={loginPath} replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(session.role)) return <ForbiddenView />
  return <Outlet />
}
