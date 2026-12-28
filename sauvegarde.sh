#!/usr/bin/env bash
# Sauvegarde nocturne : copie cohérente de la base + des images, 14 jours de
# rétention, envoi optionnel vers un stockage distant (RCLONE_REMOTE, ex.
# "b2:mon-bucket/oraclek" — voir LISEZ-MOI-SERVEUR.txt).
set -e
RACINE="$(dirname "$0")"
DATA_DIR="${DATA_DIR:-/var/lib/oraclek}"
DEST="$DATA_DIR/sauvegardes"
mkdir -p "$DEST"
HORODATE="$(date +%Y-%m-%d_%H%M)"
NODE="$RACINE/bin/node"; "$NODE" -v >/dev/null 2>&1 || NODE="$(command -v node)"
if [ -f "$DATA_DIR/oraclek/oraclek.db" ]; then
  "$NODE" "$RACINE/sauvegarde.js" "$DATA_DIR/oraclek/oraclek.db" "$DEST/oraclek-$HORODATE.db"
fi
if [ -d "$DATA_DIR/uploads" ]; then
  tar -czf "$DEST/uploads-$HORODATE.tar.gz" -C "$DATA_DIR" uploads
fi
find "$DEST" -type f \( -name 'oraclek-*.db' -o -name 'uploads-*.tar.gz' \) -mtime +14 -delete
if [ -n "${RCLONE_REMOTE:-}" ] && command -v rclone >/dev/null 2>&1; then
  rclone copy "$DEST" "$RCLONE_REMOTE" --quiet
fi
