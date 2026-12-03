# Base de datos de Fix n' Seven

| Archivo | Qué es |
|---|---|
| `FixnSevenDB.sql` | Script SQL completo de PostgreSQL: tablas, llaves, índices, restricciones CHECK y datos iniciales (planes, tipos de empresa y roles). Sale de las migraciones de EF Core. |

## Cómo se genera (y se vuelve a generar)

El script **no se escribe a mano**: EF Core lo genera desde las migraciones (Code-First). Desde `backend/`:

```powershell
dotnet ef migrations script --idempotent --project FixnSeven.Infrastructure --startup-project FixnSeven.API -o ..\database\FixnSevenDB.sql
```

- `--idempotent`: se puede correr varias veces sin romper nada (revisa qué migraciones ya están aplicadas).
- Vuelvan a generarlo cada vez que agreguen una migración nueva.

## Cómo se usa

En una base vacía de PostgreSQL 16 (por ejemplo la del `docker-compose`, puerto 5433):

```powershell
docker exec -i fixnseven-db psql -U fixnseven -d FixnSevenDB < database\FixnSevenDB.sql
```

> Normalmente no hace falta: la API aplica las migraciones sola al arrancar (`Database__MigrateOnStartup=true`).

## Aislamiento multi-empresa

Toda tabla del taller lleva `EnterpriseId` (FK a `Enterprises`) y EF Core le aplica un **Global Query Filter**
con el `enterprise_id` del JWT. Las tablas globales (sin empresa) son los catálogos (`Plans`, `EnterpriseTypes`,
`RoleEmployees`) y las cuentas de compradores (`CustomerAccounts`, `CustomerDevices`, `CustomerDeviceFiles`).
