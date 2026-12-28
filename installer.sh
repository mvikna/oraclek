#!/usr/bin/env bash
# ORACLEK — installation sur serveur Debian 12 / Ubuntu 22.04+ (root).
#   ./installer.sh oraclek.example.com      installe l'app + Caddy + HTTPS
#   ./installer.sh                          installe l'app seule (port 3000 en local)
set -euo pipefail
DOMAINE="${1:-}"
SRC="$(cd "$(dirname "$0")" && pwd)"
if [ "$(id -u)" -ne 0 ]; then echo "Lancez ce script en root : sudo bash installer.sh [domaine]"; exit 1; fi
. /etc/os-release 2>/dev/null || true
case "${ID:-}" in debian|ubuntu) ;; *) echo "Système non testé ($ID) : poursuivez à vos risques (Debian 12 / Ubuntu 22.04+ recommandés)."; ;; esac

echo "== paquets de base"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq curl ca-certificates rsync >/dev/null

echo "== utilisateur et dossiers"
id -u oraclek >/dev/null 2>&1 || useradd --system --home-dir /opt/oraclek --shell /usr/sbin/nologin oraclek
mkdir -p /opt/oraclek /var/lib/oraclek/oraclek /var/lib/oraclek/reports /var/lib/oraclek/uploads
rsync -a --delete "$SRC/" /opt/oraclek/ --exclude installer.sh
chown -R oraclek:oraclek /opt/oraclek /var/lib/oraclek

echo "== runtime Node"
if ! /opt/oraclek/bin/node -v >/dev/null 2>&1; then
  echo "Node embarqué incompatible avec ce système : installation de Node 24 (NodeSource)"
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi

echo "== service systemd"
cp /opt/oraclek/oraclek.service /etc/systemd/system/oraclek.service
if [ -z "$DOMAINE" ]; then
  # Sans HTTPS, le cookie de session « Secure » ne serait jamais posé par le
  # navigateur : on le désactive tant que le serveur n'est pas derrière Caddy.
  sed -i 's/Environment=ORACLEK_COOKIE_SECURE=true/Environment=ORACLEK_COOKIE_SECURE=false/' /etc/systemd/system/oraclek.service
fi
systemctl daemon-reload
systemctl enable oraclek >/dev/null 2>&1
systemctl restart oraclek
sleep 3
if ! curl -fsS -o /dev/null http://127.0.0.1:3000/setup; then
  echo "Le serveur ne répond pas encore sur le port 3000 — consultez : journalctl -u oraclek -n 50"; exit 1
fi

echo "== sauvegarde nocturne (02:30)"
printf 'SHELL=/bin/bash\nPATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\n30 2 * * * root /opt/oraclek/sauvegarde.sh >> /var/log/oraclek-sauvegarde.log 2>&1\n' > /etc/cron.d/oraclek-sauvegarde
chmod 0644 /etc/cron.d/oraclek-sauvegarde

if [ -n "$DOMAINE" ]; then
  echo "== Caddy + HTTPS pour $DOMAINE"
  if ! command -v caddy >/dev/null 2>&1; then
    apt-get install -y -qq debian-keyring debian-archive-keyring apt-transport-https >/dev/null
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
    apt-get update -qq && apt-get install -y -qq caddy >/dev/null
  fi
  sed "s/oraclek.example.com/$DOMAINE/" /opt/oraclek/Caddyfile > /etc/caddy/Caddyfile
  systemctl enable caddy >/dev/null 2>&1
  systemctl restart caddy
  echo ">> ORACLEK est en ligne : https://$DOMAINE"
else
  echo ">> ORACLEK écoute sur http://$(hostname -I 2>/dev/null | awk '{print $1}'):3000 — sans HTTPS (cookie non sécurisé) : à réserver à un usage privé ; relancez plus tard avec un domaine pour activer HTTPS :"
  echo "   bash /opt/oraclek/installer.sh oraclek-moncabinet.com"
fi
echo ">> Terminé. Données : /var/lib/oraclek — journaux : journalctl -u oraclek -f"
