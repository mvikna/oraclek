#!/usr/bin/env bash
# ORACLEK — démarrage du serveur.
# Sous systemd (INVOCATION_ID défini), le serveur reste au premier plan.
# Lancé à la main, il passe en arrière-plan, affiche son état et son URL,
# puis rend la console. Données dans DATA_DIR (défaut /var/lib/oraclek).
set -e
RACINE="$(cd "$(dirname "$0")" && pwd)"
export NODE_ENV=production
export PORT="${PORT:-3000}"
# HOSTNAME est aussi une variable du shell (nom de la machine) : on lit ORACLEK_HOST à la place.
export ORACLEK_HOST="${ORACLEK_HOST:-127.0.0.1}"
export HOSTNAME="$ORACLEK_HOST"
export DATA_DIR="${DATA_DIR:-/var/lib/oraclek}"
export ORACLEK_COOKIE_SECURE="${ORACLEK_COOKIE_SECURE:-true}"
unset ORACLEK_PUBLIC_DEMO
mkdir -p "$DATA_DIR/oraclek" "$DATA_DIR/reports" "$DATA_DIR/uploads"
NODE="$RACINE/bin/node"
if ! "$NODE" -v >/dev/null 2>&1; then NODE="$(command -v node)"; fi
if [ -n "${INVOCATION_ID:-}" ]; then
  cd "$RACINE/app"
  exec "$NODE" server.js
fi
exec "$NODE" "$RACINE/service.js" start
