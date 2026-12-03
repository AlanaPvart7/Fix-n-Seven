import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute'
import { LoginView } from '../features/auth/components/LoginView'
import { RegisterEnterpriseView } from '../features/auth/components/RegisterEnterpriseView'
import { LandingView } from '../features/landing/components/LandingView'
import { AppLayout } from '../layouts/AppLayout'
import { AuthLayout } from '../layouts/AuthLayout'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { CustomerLoginView } from '../features/auth/components/CustomerLoginView'
import { CustomerRegisterView } from '../features/auth/components/CustomerRegisterView'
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
          { path: '/cuenta/login', element: <CustomerLoginView /> },
          { path: '/cuenta/registro', element: <CustomerRegisterView /> },
        ],
      },

      // Publico: catalogo de talleres con mapa (pagina ancha)
      {
        element: <PublicLayout wide />,
        children: [
          {
            path: '/talleres',
            lazy: async () => ({ Component: (await import('../features/workshops/components/WorkshopsCatalogView')).WorkshopsCatalogView }),
          },
          {
            path: '/talleres/:id',
            lazy: async () => ({ Component: (await import('../features/workshops/components/WorkshopDetailView')).WorkshopDetailView }),
          },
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
          // Reportar un certificado y consultar el seguimiento, sin cuenta
          {
            path: '/verificar/:code/reportar',
            lazy: async () => ({ Component: (await import('../features/reports/components/PublicReportView')).PublicReportView }),
          },
          {
            path: '/seguimiento/:trackingCode?',
            lazy: async () => ({ Component: (await import('../features/reports/components/PublicReportStatusView')).PublicReportStatusView }),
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
                  {
                    path: 'recibir',
                    lazy: async () => ({ Component: (await import('../features/orders/components/receive/ReceiveEquipmentView')).ReceiveEquipmentView }),
                  },
                  {
                    path: 'recordatorios',
                    lazy: async () => ({ Component: (await import('../features/reminders/components/RemindersView')).RemindersView }),
                  },
                  {
                    path: 'equipos',
                    lazy: async () => ({ Component: (await import('../features/equipment/components/EquipmentView')).EquipmentView }),
                  },
                ],
              },
              {
                path: 'guia',
                lazy: async () => ({ Component: (await import('../features/help/components/GuideView')).GuideView }),
              },
              {
                path: 'soporte',
                lazy: async () => ({ Component: (await import('../features/help/components/SupportView')).SupportView }),
              },
              // Ordenes: todo el personal (el tecnico solo ve las suyas, lo filtra la API)
              {
                path: 'ordenes',
                lazy: async () => ({ Component: (await import('../features/orders/components/OrdersView')).OrdersView }),
              },
              {
                path: 'ordenes/:id',
                lazy: async () => ({ Component: (await import('../features/orders/components/OrderDetailView')).OrderDetailView }),
              },
              // Detalle de un reporte: Admin, o el tecnico si el certificado es suyo
              {
                element: <ProtectedRoute roles={['Admin', 'Technician']} />,
                children: [
                  {
                    path: 'reportes/:id',
                    lazy: async () => ({ Component: (await import('../features/reports/components/ReportDetailView')).ReportDetailView }),
                  },
                ],
              },
              // Ficha del equipo: el tecnico tambien la ve (HU-07)
              {
                path: 'equipos/:id',
                lazy: async () => ({ Component: (await import('../features/equipment/components/EquipmentDetailView')).EquipmentDetailView }),
              },
              // Solo Admin
              {
                element: <ProtectedRoute roles={['Admin']} />,
                children: [
                  {
                    path: 'reportes',
                    lazy: async () => ({ Component: (await import('../features/reports/components/ReportsView')).ReportsView }),
                  },
                  {
                    path: 'ingresos',
                    lazy: async () => ({ Component: (await import('../features/income/components/IncomeView')).IncomeView }),
                  },
                  {
                    path: 'empresa',
                    lazy: async () => ({ Component: (await import('../features/settings/components/EnterpriseView')).EnterpriseView }),
                  },
                  {
                    path: 'plan',
                    lazy: async () => ({ Component: (await import('../features/billing/components/BillingView')).BillingView }),
                  },
                  {
                    path: 'empleados',
                    lazy: async () => ({ Component: (await import('../features/employees/components/EmployeesView')).EmployeesView }),
                  },
                  {
                    path: 'categorias',
                    lazy: async () => ({ Component: (await import('../features/equipment/components/CategoriesView')).CategoriesView }),
                  },
                ],
              },
              { path: '*', element: <NotFoundView /> },
            ],
          },
        ],
      },

      // Privado: comprador (cuenta global, sin taller)
      {
        element: <ProtectedRoute roles={['Customer']} loginPath="/cuenta/login" />,
        children: [
          {
            path: '/mi-cuenta',
            element: <CustomerLayout />,
            children: [
              {
                index: true,
                lazy: async () => ({ Component: (await import('../features/customer-account/components/MyDevicesView')).MyDevicesView }),
              },
              {
                path: 'equipos/:id',
                lazy: async () => ({ Component: (await import('../features/customer-account/components/MyDeviceDetailView')).MyDeviceDetailView }),
              },
              {
                path: 'datos',
                lazy: async () => ({ Component: (await import('../features/customer-account/components/MyProfileView')).MyProfileView }),
              },
              {
                path: 'ayuda',
                lazy: async () => ({ Component: (await import('../features/customer-account/components/CustomerHelpView')).CustomerHelpView }),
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
