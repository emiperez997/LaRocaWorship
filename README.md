# La Roca Worship

Aplicación de letras y acordes (clon de La Cuerda). Monorepo con:

- `backend/`: NestJS + Prisma + PostgreSQL (API en `http://localhost:5000/api`, Swagger en `/docs`).
- `frontend/`: Angular 18 (`http://localhost:4200`).

## Prerrequisitos

- Node.js 20 o 22 LTS (con Node 26 los tests del backend fallan por una dependencia de `jsonwebtoken`).
- [pnpm](https://pnpm.io/) 9+
- Docker (para PostgreSQL)
- Chrome/Chromium (para los tests del frontend)

## Backend

```bash
cd backend
pnpm install

# Base de datos (PostgreSQL en el puerto 5432)
docker compose up -d

# Variables de entorno
cp .env.example .env
```

Completar `backend/.env`:

```env
DATABASE_URL="postgresql://emi:admin@localhost:5432/la_roca_worship"  # coincide con docker-compose.yml
JWT_SECRET="un-secreto-largo"
JWT_DURATION="1d"
```

Migraciones, cliente de Prisma y datos de ejemplo:

```bash
npx prisma migrate dev   # o: pnpm update:db
pnpm seed                # BORRA los datos existentes y crea usuarios, artistas y canciones
```

> `backend/request/seed.http` apunta a un endpoint `/api/seeder/users` que ya no existe; el seed se ejecuta con `pnpm seed`.

Ejecutar:

```bash
pnpm start:dev   # http://localhost:5000/api
```

Tests y build:

```bash
pnpm test
pnpm build
```

## Frontend

```bash
cd frontend
pnpm install
pnpm start       # ng serve, usa la configuración "development"
```

La URL del backend se define en `frontend/src/environments/`:

| Archivo                      | Uso                                                              |
| ---------------------------- | ---------------------------------------------------------------- |
| `environment.ts`             | Build de producción (`pnpm build`)                               |
| `environment.development.ts` | `ng serve` / `ng build -c development` (reemplaza al anterior)   |

Ambos exponen `backendUrl` (por defecto `http://localhost:5000/api`). Ajustar `environment.ts` al desplegar.
Los servicios importan siempre `environments/environment`.

Tests y build:

```bash
pnpm ng test --watch=false --browsers=ChromeHeadless   # definir CHROME_BIN si Chrome no se detecta
pnpm build
```

## Autenticación

El backend espera `Authorization: Bearer <token>` (`backend/src/auth/guards/auth.guard.ts`).
En el frontend, `authInterceptor` lo agrega a las peticiones a `environment.backendUrl`, ejecuta
`AuthService.logout()` ante un 401 y muestra un toast ante errores de servidor. `authGuard`
(`core/guards/auth.guard.ts`) protege rutas que requieren sesión redirigiendo a `/auth/login`.
