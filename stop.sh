#!/usr/bin/env bash
# ORACLEK — arrêt du serveur (équivalent de stop.bat).
set -e
RACINE="$(cd "$(dirname "$0")" && pwd)"
NODE="$RACINE/bin/node"
if ! "$NODE" -v >/dev/null 2>&1; then NODE="$(command -v node)"; fi
exec "$NODE" "$RACINE/service.js" stop
