# Geko Share Awards — Landing de votación

Monorepo con dos aplicaciones:

| Carpeta     | Tecnología            | Qué hace                                         |
|-------------|-----------------------|--------------------------------------------------|
| `backend/`  | Laravel 12 (PHP 8.2+) | API REST, base de datos MySQL, control de votos  |
| `frontend/` | Next.js 16 + Tailwind | Landing pública, votación y panel admin (export estático en `frontend/out`) |

## Categorías

Risa del año · Vejiga inquieta · Apetito voraz · Salud de cristal · Espíritu protector

## Base de datos

| Tabla        | Descripción |
|--------------|-------------|
| `categories` | Categorías (nombre, slug, descripción, imagen, orden, activa). |
| `nominees`   | Nominados de cada categoría (nombre, descripción, foto, orden). |
| `votes`      | Un voto por **dispositivo y categoría** (cookie `geko_voter`, índice único `category_id + voter_id`). Guarda la IP solo como referencia. Guarda también el user-agent. |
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

## Producción (Hostinger, hosting compartido)

Un solo subdominio sirve todo: el frontend se exporta como sitio estático (`frontend/out`, se versiona en Git)
y Laravel lo sirve desde `backend/public`; la API responde en `/api`. El servidor no necesita Node.

**Antes de cada despliegue (en tu PC):** si cambiaste algo del frontend, ejecuta `npm run build` dentro de
`frontend/` y sube a GitHub la carpeta `frontend/out` actualizada.

**Primera vez (por SSH):**

```bash
cd ~/domains/frajarele.dev            # o la carpeta donde quieras el código (fuera de public_html)
git clone https://github.com/frankiller95/GekoSearchAwwards.git gekoawards-app
cd gekoawards-app/backend
cp .env.example .env                  # edita: APP_ENV=production, APP_DEBUG=false, APP_URL, DB_*, ADMIN_KEY,
nano .env                             #        CORS_ALLOWED_ORIGINS=https://gekoawards.frajarele.dev
composer install --no-dev --optimize-autoloader
php artisan key:generate
php artisan migrate --force --seed    # tablas + categorías + nominados
cd .. && bash deploy.sh               # copia el frontend a backend/public y cachea la configuración
```

Después apunta el subdominio a `gekoawards-app/backend/public` (reemplazando su `public_html` por un enlace
simbólico: `ln -s ~/domains/frajarele.dev/gekoawards-app/backend/public <carpeta-del-subdominio>`).

**Actualizaciones:** `cd ~/domains/frajarele.dev/gekoawards-app && bash deploy.sh`

**Verifica la IP de los votantes:** abre `/admin` y luego `https://gekoawards.frajarele.dev/api/admin/ip` con la
cabecera `X-Admin-Key`. Si `ip` es la de un proxy/CDN y no la tuya, configura `TRUSTED_PROXIES` en `.env`.

## Nominados y fotos

- La lista oficial está en `backend/database/seeders/NomineeSeeder.php`. Al volver a ejecutar `php artisan db:seed` se sincroniza:
  los nominados que salgan de la lista se borran junto con sus votos.
- Las fotos están en `frontend/public/nominados/*.webp` (1200 px de ancho, unos 45 KB cada una) y el campo `photo_url` guarda la ruta relativa al frontend.
- El logo dorado de Geko está en `frontend/public/logo-geko.svg`.
