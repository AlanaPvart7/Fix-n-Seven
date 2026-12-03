# Fix n' Seven

SaaS multi-empresa para talleres de reparación de equipos electrónicos: clientes, equipos, órdenes de servicio,
pagos y **certificados de estado verificables por QR**, con cuenta para el comprador y catálogo público de talleres.

| Carpeta | Contenido |
|---|---|
| `backend/` | API REST en .NET 10 (Clean Architecture + EF Core + PostgreSQL + JWT). Ver su `Dockerfile`. |
| `frontend/` | SPA en React 19 + TypeScript + Vite (Vertical Slicing). Ver [`frontend/README.md`](frontend/README.md). |
| `infra/` | `docker-compose.yml` con **solo PostgreSQL**, para desarrollar con `dotnet run` + `pnpm dev`. |
| `docker-compose.yml` | **Sistema completo** (BD + API + Web) con un solo comando. |

## Levantar todo con Docker (Fase 4)

Requisito: Docker Desktop. Desde la raíz del repositorio:

```bash
docker compose up --build
```

| Servicio | Contenedor | URL |
|---|---|---|
| Web (React + Nginx) | `fixnseven-web` | http://localhost:8080 |
| API (.NET) | `fixnseven-api` | http://localhost:5093 · documentación en http://localhost:5093/scalar/v1 |
| PostgreSQL 16 | `fixnseven-db` | `localhost:5433` (usuario `fixnseven`, clave `fixnseven-dev`, BD `FixnSevenDB`) |

- La API **aplica las migraciones sola** al arrancar (`Database__MigrateOnStartup=true`) y espera a que PostgreSQL esté listo (*healthcheck*).
- Nginx sirve la SPA (con `try_files … /index.html` para que funcionen rutas como `/verificar/ABC`) y **reenvía `/api` al contenedor de la API** por la red interna: el navegador ve un solo origen.
- Los datos de la BD (`pgdata`) y los archivos subidos (`storage`) viven en volúmenes: sobreviven a `docker compose down`.

| Comando | Qué hace |
|---|---|
| `docker compose up --build -d` | Igual, pero en segundo plano |
| `docker compose logs -f api` | Ver los logs de la API |
| `docker compose down` | Detener (conserva los datos) |
| `docker compose down -v` | Detener y **borrar** la base de datos y los archivos (empezar de cero) |

Las claves tienen valores de desarrollo por defecto. Para cambiarlas, copie `example.env` como `.env` en la raíz.

### Imágenes (multi-stage)

| Imagen | Etapa 1 (compilar) | Etapa 2 (ejecutar) |
|---|---|---|
| `backend/Dockerfile` | `dotnet/sdk:10.0-alpine`: `restore` (en cache) + `publish -c Release` | `dotnet/aspnet:10.0-alpine` + ICU (cultura `es-HN`) y `tzdata`, usuario sin privilegios `app` |
| `frontend/Dockerfile` | `node:22-alpine` + pnpm: `pnpm install --frozen-lockfile` + `pnpm build` | `nginx:1.27-alpine` con solo la carpeta `dist/` |

## Desarrollo sin Docker

```bash
# 1. Base de datos
cd infra && cp example.env .env && docker compose up -d
# 2. API  (http://localhost:5093)
cd backend && cp FixnSeven.API/example.env FixnSeven.API/.env
dotnet ef database update --project FixnSeven.Infrastructure --startup-project FixnSeven.API
dotnet run --project FixnSeven.API
# 3. Web  (http://localhost:5173)
cd frontend && cp example.env .env && pnpm install && pnpm dev
```

## Integración continua (GitHub Actions)

`.github/workflows/ci.yml` corre en cada *push* o *pull request* a `main`, en 3 etapas:

| Job | Qué revisa |
|---|---|
| `backend` | `dotnet restore` + `dotnet build -c Release` de la API |
| `frontend` | `pnpm install --frozen-lockfile` + `pnpm lint` (ESLint) + `pnpm build` (TypeScript + Vite) |
| `docker` | Construye las dos imágenes (solo si los dos jobs anteriores pasaron) |

Si un job falla, GitHub marca el commit con ❌ y **Render no despliega** esa versión.

## Despliegue continuo (nube)

| Pieza | Servicio | Cómo se actualiza |
|---|---|---|
| Base de datos | **Neon** (PostgreSQL administrado) | La API aplica las migraciones al arrancar (`Database__MigrateOnStartup=true`) |
| API | **Render** (imagen de `backend/Dockerfile`) | Solo, en cada push a `main`, **después de que pase la CI** · salud en `/health` |
| Web | **Vercel** (`frontend/`, `vercel.json` para las rutas de la SPA) | Solo, en cada push a `main` |

Los secretos (cadena de conexión, clave JWT, `CORS_ALLOWED_ORIGINS`, `VITE_API_BASE_URL`) viven en las variables
de entorno de cada servicio, **nunca** en el repositorio.

## En otra computadora

```bash
git clone <url-del-repositorio> && cd Fix-n-Seven
docker compose up --build          # todo listo en http://localhost:8080
```

Para programar sin Docker, siga **Desarrollo sin Docker** (arriba). Si alguien agregó una migración nueva,
corra `dotnet ef database update` antes de `dotnet run`.

## Seguridad en el frontend

- **JWT** guardado en `localStorage` (sobrevive a F5); el interceptor de Axios lo envía en cada petición.
- Si la API responde **401**, el interceptor borra la sesión y manda al login con el aviso “Su sesión venció”.
- **Cierre por inactividad:** tras 15 minutos sin usar la página aparece un aviso de 1 minuto y luego se cierra la
  sesión (`shared/hooks/useIdleLogout.ts`). La actividad se comparte entre pestañas.
- Rutas privadas con `ProtectedRoute` por rol; la API vuelve a validar con `[Authorize(Roles = ...)]`.
- De la tarjeta de la mensualidad solo se guardan la **marca y los últimos 4 dígitos** (modo demostración, sin cobro real).
