import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute'
import { LoginView } from '../features/auth/components/LoginView'
import { RegisterEnterpriseView } from '../features/auth/components/RegisterEnterpriseView'
import { LandingView } from '../features/landing/components/LandingView'
import { AppLayout } from '../layouts/AppLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { NotFoundView, RouteErrorView } from '../shared/components/StatusViews'

// Enrutamiento SPA. Las pantallas internas se cargan bajo demanda (lazy) para que el
// paquete inicial sea liviano: cada feature es su propio archivo .js.
export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorView />,
    children: [
      { path: '/', element: <LandingView /> },

      // Publico: login y registro
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginView /> },
          { path: '/registro', element: <RegisterEnterpriseView /> },
        ],
      },

      // Publico: verificacion del certificado por QR (HU-16)
      {
        element: <PublicLayout />,
        children: [
          {
            path: '/verificar/:code',
            lazy: async () => ({
              Component: (await import('../features/certificates/components/PublicCertificateView')).PublicCertificateView,
            }),
          },
        ],
      },

      // Privado: personal del taller (cualquier rol de empleado)
      {
        element: <ProtectedRoute roles={['Admin', 'Reception', 'Technician']} />,
        children: [
          {
            path: '/app',
            element: <AppLayout />,
            children: [
              {
                index: true,
                lazy: async () => ({ Component: (await import('../features/home/components/HomeView')).HomeView }),
              },
              // Solo Admin y Recepcion
              {
                element: <ProtectedRoute roles={['Admin', 'Reception']} />,
                children: [
                  {
                    path: 'clientes',
                    lazy: async () => ({ Component: (await import('../features/customers/components/CustomersView')).CustomersView }),
                  },
                ],
              },
              { path: '*', element: <NotFoundView /> },
            ],
          },
        ],
      },

      { path: '/inicio', element: <Navigate to="/app" replace /> },
      { path: '*', element: <div className="p-10"><NotFoundView /></div> },
    ],
  },
])
