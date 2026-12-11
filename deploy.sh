#!/usr/bin/env bash
# Despliegue en Hostinger (hosting compartido, sin Node en el servidor).
# Uso, desde la carpeta del repo en el servidor:   bash deploy.sh
# Si el "php" del SSH no es 8.2+, indica otro binario:  PHP=/opt/alt/php83/usr/bin/php bash deploy.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PHP="${PHP:-php}"
COMPOSER_BIN="${COMPOSER_BIN:-$(command -v composer)}"

cd "$APP_DIR"
echo "==> Actualizando código"
git pull --ff-only

cd "$APP_DIR/backend"
echo "==> Dependencias PHP"
# --no-scripts: en Hostinger proc_open está deshabilitado y Composer falla al lanzar
# los scripts de Laravel. Se ejecuta package:discover directamente con artisan.
"$PHP" "$COMPOSER_BIN" install --no-dev --optimize-autoloader --no-interaction --no-scripts
"$PHP" artisan package:discover --ansi

echo "==> Migraciones (solo las pendientes; no borra tablas ni datos)"
# IMPORTANTE: usar únicamente "migrate". Nunca migrate:fresh, migrate:refresh,
# migrate:reset ni db:wipe aquí: esos comandos borran la base de datos.
"$PHP" artisan migrate:status --pending --no-ansi || true
"$PHP" artisan migrate --force --no-interaction

echo "==> Frontend (frontend/out -> backend/public)"
for item in index.html 404.html 404 _next _not-found admin control-maestro categorias ganadores nominados logo-geko.svg favicon.ico; do
  rm -rf "public/$item"
done
find public -maxdepth 1 -name '*.txt' ! -name robots.txt -delete
cp -R "$APP_DIR/frontend/out/." public/

echo "==> Caché de Laravel"
"$PHP" artisan optimize

echo "Listo ✔"
