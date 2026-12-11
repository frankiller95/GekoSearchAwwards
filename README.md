# Geko Share Awards — Landing de votación

Monorepo con dos aplicaciones:

| Carpeta     | Tecnología            | Qué hace                                         |
|-------------|-----------------------|--------------------------------------------------|
| `backend/`  | Laravel 12 (PHP 8.2+) | API REST, base de datos MySQL, control de votos  |
| `frontend/` | Next.js 16 + Tailwind | Landing pública, página de votación y panel admin|

## Categorías

Risa del año · Vejiga inquieta · Apetito voraz · Salud de cristal · Espíritu protector

## Base de datos

| Tabla        | Descripción |
|--------------|-------------|
| `categories` | Categorías (nombre, slug, descripción, imagen, orden, activa). |
| `nominees`   | Nominados de cada categoría (nombre, descripción, foto, orden). |
| `votes`      | Un voto por **IP y categoría** (índice único `category_id + ip_address`). Guarda también el user-agent. |
| `winners`    | Ganador de cada categoría (único por categoría) con el total de votos y la fecha en que se reveló. |

## API (`/api`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/categories` | Categorías, si la IP ya votó y el ganador si fue revelado. |
| GET    | `/categories/{slug}` | Categoría con sus nominados y el voto de la IP actual. |
| POST   | `/categories/{slug}/vote` | Body `{ "nominee_id": 1 }`. 409 si la IP ya votó en esa categoría. |
| GET    | `/winners` | Ganadores revelados. |
| GET    | `/admin/results` | Conteo de votos (cabecera `X-Admin-Key`). |
| POST   | `/admin/categories/{slug}/reveal-winner` | Calcula y guarda el ganador (cabecera `X-Admin-Key`). |
| DELETE | `/admin/categories/{slug}/winner` | Oculta el ganador (cabecera `X-Admin-Key`). |

El panel `/admin` del frontend pide la `ADMIN_KEY` y tiene el botón **Revelar ganador** por categoría.

## Desarrollo local

### Backend

```bash
cd backend
composer install
cp .env.example .env        # configura DB_* y ADMIN_KEY
php artisan key:generate
php artisan migrate --seed  # categorías + nominados oficiales
php artisan serve           # http://localhost:8000
php artisan test
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:8000/api
npm run dev                 # http://localhost:3000
```

## Producción (Hostinger)

- **Backend**: sube `backend/`, apunta el dominio/subdominio de la API a `backend/public`, ejecuta
  `composer install --no-dev --optimize-autoloader`, crea `.env` con `APP_ENV=production`, `APP_DEBUG=false`,
  datos de la base, `ADMIN_KEY` segura y `CORS_ALLOWED_ORIGINS=https://tu-dominio-del-frontend`; luego
  `php artisan migrate --force && php artisan db:seed --force`.
- **Frontend**: necesita hosting con Node.js. Directorio raíz `frontend/`, build `npm run build`,
  start `npm start`, variable `NEXT_PUBLIC_API_URL=https://tu-api/api` (se fija en el build).
- Si la API queda detrás de un proxy o CDN (p. ej. Cloudflare), configura `TRUSTED_PROXIES` para que la IP real del votante se lea bien.

## Nominados y fotos

- La lista oficial está en `backend/database/seeders/NomineeSeeder.php`. Al volver a ejecutar `php artisan db:seed` se sincroniza:
  los nominados que salgan de la lista se borran junto con sus votos.
- Las fotos están en `frontend/public/nominados/*.webp` (1200 px de ancho, unos 45 KB cada una) y el campo `photo_url` guarda la ruta relativa al frontend.
- El logo dorado de Geko está en `frontend/public/logo-geko.svg`.
