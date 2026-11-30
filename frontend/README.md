# Fix n' Seven · Frontend

SPA del SaaS multi-empresa para talleres de reparación de equipos electrónicos.
**React 19 + TypeScript + Vite + Tailwind CSS 4**, organizada por funcionalidades (*Vertical Slicing*).

| Librería | Para qué |
|---|---|
| `react-router-dom` 7 | Enrutamiento SPA, rutas protegidas por rol y carga diferida (`lazy`) por pantalla |
| `axios` | Cliente HTTP con interceptores (JWT y sesión vencida) |
| `zod` 4 + `react-hook-form` 7 | Validación en vivo (`mode: 'onChange'`), espejo de FluentValidation |
| `leaflet` + `react-leaflet` | Mapas del catálogo de talleres (OpenStreetMap, sin API key) |
| `tailwindcss` 4 + `@tailwindcss/forms` | Estilos (diseño adaptado de Mosaic Lite) |
| React Compiler | Memorización automática de componentes |

## Correr en local

Requisitos: Node 22+, pnpm y la API (.NET) corriendo (ver `../backend`).

```bash
cp example.env .env        # ajustar VITE_API_BASE_URL si la API usa otro puerto
pnpm install
pnpm dev                   # http://localhost:5173
```

| Script | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo con recarga en caliente |
| `pnpm build` | `tsc -b` (chequeo de tipos) + build de producción en `dist/` |
| `pnpm lint` | ESLint (reglas de hooks, React Compiler y React Refresh) |
| `pnpm preview` | Sirve el build de `dist/` |

**Variables de entorno** (`.env`, no se sube a git):

| Variable | Ejemplo |
|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5093/api` |

## Estructura

```
src/
├── main.tsx                 ThemeProvider > AuthProvider > RouterProvider
├── router/router.tsx        Todas las rutas (públicas, taller, comprador) con lazy()
├── layouts/                 AppLayout (sidebar + header), AuthLayout, PublicLayout, CustomerLayout
├── shared/                  Lo que usan todas las features
│   ├── api/apiClient.ts     Instancia de Axios + interceptores
│   ├── api/errors.ts        Extractor universal de errores del backend
│   ├── auth/sessionStore.ts Sesión en localStorage y lectura de claims del JWT
│   ├── components/          Button, FormField, Modal, Badge, Pagination, DataItem, Feedback…
│   ├── hooks/               useFetch (GET con carga/error/reintentar), useDebouncedValue
│   ├── theme/               Modo claro/oscuro
│   └── utils/               Formato de fechas y dinero (Honduras), clases de estilo, roles
└── features/                Una carpeta por funcionalidad (Vertical Slicing)
    └── <feature>/
        ├── api/             Llamadas HTTP de la feature (una función por endpoint)
        ├── types/           Interfaces espejo de los DTOs de .NET
        ├── schemas/         Esquemas Zod espejo de los validadores de FluentValidation
        ├── hooks/           Custom hooks (filtros, paginación, descargas)
        └── components/      Pantallas y formularios
```

### Features

| Carpeta | Qué contiene | Quién la usa |
|---|---|---|
| `auth` | Login y registro de empresa (HU-01, HU-02), login y registro del comprador, `AuthProvider`, `ProtectedRoute` | Todos |
| `landing`, `home` | Portada pública e inicio del taller | Todos |
| `customers` | Clientes del taller (HU-05) | Admin, Recepción |
| `equipment` | Equipos, categorías y ficha con historial (HU-06, HU-07) | Admin, Recepción (la ficha también el Técnico) |
| `orders` | Órdenes de servicio: recepción, asignación, trabajos, cierre, PDF y pagos (HU-08 a HU-13) | Todo el personal (el técnico solo ve las suyas) |
| `certificates` | Emitir y revocar certificados, verificación pública por QR (HU-14 a HU-16) | Admin, Técnico / público |
| `reminders` | Recordatorios de mantenimiento (HU-17) | Admin, Recepción |
| `reports` | Reportes de certificados: formulario público con pruebas, seguimiento, revisión y resolución | Público / Admin |
| `employees` | Equipo de trabajo (cuentas del personal) | Admin |
| `income` | Ingresos por periodo y por técnico (HU-21) | Admin |
| `settings` | Mi empresa: vigencia y escala de los certificados | Admin |
| `workshops` | Perfil público del taller y catálogo `/talleres` con mapa | Admin / público |
| `customer-account` | Mis equipos: vincular, fotos, información pública y transferencia | Comprador |

## Requisitos de la Fase 3

### Rutas protegidas
`ProtectedRoute` (`features/auth/components`) envuelve las rutas privadas en `router.tsx`:
- **sin JWT** → redirige al login (guarda la ruta para volver después);
- **con JWT pero rol equivocado** → muestra la pantalla 403.

| Prefijo | Roles |
|---|---|
| `/app/*` | Admin, Reception, Technician (y anidadas más estrictas: `clientes`, `equipos`, `recordatorios` solo Admin y Recepción; `empleados`, `ingresos`, `empresa`, `categorias`, `reportes` solo Admin) |
| `/mi-cuenta/*` | Customer (login en `/cuenta/login`) |
| `/`, `/login`, `/registro`, `/verificar/:code`, `/seguimiento`, `/talleres` | Públicas |

La API vuelve a validar cada rol con `[Authorize(Roles = ...)]`; el menú lateral solo muestra lo que cada rol puede abrir.

### Validación en vivo simétrica con FluentValidation
Cada formulario usa `useForm({ resolver: zodResolver(schema), mode: 'onChange' })` y el botón de enviar se desactiva mientras el formulario no es válido. Cada esquema indica de qué validador .NET es espejo y repite **los mismos límites y mensajes**, por ejemplo:

```ts
// features/orders/schemas/order.schema.ts — espejo de AddServiceItemValidator
description: z.string().trim().min(1, 'La descripción es obligatoria.').max(300, …),
quantity:    z.string().refine((v) => /^\d+$/.test(v) && Number(v) > 0, 'La cantidad debe ser mayor que 0.'),
```

Las reglas que dependen de datos de la empresa también se validan antes de enviar: el puntaje del certificado según la escala de la empresa, y el monto del pago según el saldo pendiente.

### Resiliencia HTTP
- **Interceptor de petición** (`shared/api/apiClient.ts`): agrega `Authorization: Bearer <token>` a cada llamada.
- **Interceptor de respuesta**: ante un `401` con sesión abierta, la borra y avisa a la app (`fixnseven:session-expired`) para mostrar "Su sesión venció".
- **Extractor universal** (`shared/api/errors.ts`):
  - `extraerMensajeErrorBackend(error)` convierte cualquier respuesta en un mensaje para el usuario: `ValidationProblemDetails` del middleware, `ProblemDetails` de los servicios (`detail`), 401, 403, 404, API apagada o bloqueada por CORS.
  - `extraerErroresPorCampo(error)` pone los errores de FluentValidation **debajo de cada campo** del formulario.

## Créditos

El diseño (colores, sidebar, cabecera, botones y formularios) está adaptado de la plantilla
[Mosaic Lite](https://github.com/cruip/tailwind-dashboard-template) de [Cruip](https://cruip.com/), licencia GPL-3.0.
Mapas © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright).
