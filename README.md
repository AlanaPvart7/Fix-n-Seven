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
