#!/usr/bin/env bash
# ORACLEK — démarrage du serveur (appelé par systemd). Données persistantes
# dans DATA_DIR (défaut /var/lib/oraclek).
set -e
cd "$(dirname "$0")/app"
export NODE_ENV=production
export PORT="${PORT:-3000}"
# HOSTNAME est aussi une variable du shell (nom de la machine) : on lit ORACLEK_HOST à la place.
export HOSTNAME="${ORACLEK_HOST:-127.0.0.1}"
export DATA_DIR="${DATA_DIR:-/var/lib/oraclek}"
export ORACLEK_COOKIE_SECURE="${ORACLEK_COOKIE_SECURE:-true}"
unset ORACLEK_PUBLIC_DEMO
mkdir -p "$DATA_DIR/oraclek" "$DATA_DIR/reports" "$DATA_DIR/uploads"
NODE="$(dirname "$0")/bin/node"
if ! "$NODE" -v >/dev/null 2>&1; then NODE="$(command -v node)"; fi
exec "$NODE" server.js
