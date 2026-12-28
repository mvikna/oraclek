#!/usr/bin/env bash
# Paquet de déploiement ORACLEK pour serveur Linux (Debian 12 / Ubuntu 22.04+,
# x86-64) : application autonome, lanceur, service systemd, Caddy (HTTPS),
# sauvegarde nocturne, installer.sh et guide en français.
# Usage : bash scripts/build_serveur.sh   (après npm run build)
set -euo pipefail
cd "$(dirname "$0")/.."

R="/home/z/my-project/build-serveur/ORACLEK-serveur"
APP="$R/app"
mkdir -p "$APP" "$R/bin"
rm -rf "$APP"/*

echo "== 1. application autonome (linux x86-64)"
cp -r .next/standalone/. "$APP/"
rm -rf "$APP/.next/static"
cp -r .next/static "$APP/.next/static"
cp -r public "$APP/public"
for pkg in pdfkit fontkit linebreak png-js fflate; do
  rm -rf "$APP/node_modules/$pkg"
  cp -r "node_modules/$pkg" "$APP/node_modules/$pkg"
done
for pkg in hashes curves ciphers; do
  if [ -d "node_modules/@noble/$pkg" ]; then
    mkdir -p "$APP/node_modules/@noble"
    rm -rf "$APP/node_modules/@noble/$pkg"
    cp -r "node_modules/@noble/$pkg" "$APP/node_modules/@noble/$pkg"
  fi
done
find "$APP/node_modules" -type d -name prebuilds | while read -r dir; do
  for f in "$dir"/*; do
    case "$(basename "$f")" in
      linux-x64.node|linuxmusl-x64.node) ;;
      *) rm -f "$f" ;;
    esac
  done
done
rm -rf "$APP/node_modules/better-sqlite3/build" "$APP/node_modules/better-sqlite3/deps" "$APP/node_modules/better-sqlite3/src"
# pas de base ni de démonstration : le serveur démarre vierge (compte créé à la première visite)
rm -rf "$APP/data"
# runtime Node linux embarqué (secours si le serveur n'a pas Node 24)
cp "$(command -v node)" "$R/bin/node" 2>/dev/null || true

echo "== 2. lanceur, service, proxy, sauvegarde, installer"
cat > "$R/start.sh" <<'EOF'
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
EOF
chmod +x "$R/start.sh"

cat > "$R/oraclek.service" <<'EOF'
[Unit]
Description=ORACLEK — Assistant de consultation (Maison de Vie IKNA)
After=network.target

[Service]
Type=simple
User=oraclek
Group=oraclek
WorkingDirectory=/opt/oraclek
Environment=DATA_DIR=/var/lib/oraclek
Environment=ORACLEK_COOKIE_SECURE=true
Environment=ORACLEK_HOST=127.0.0.1
Environment=PORT=3000
ExecStart=/opt/oraclek/start.sh
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/oraclek
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF

cat > "$R/Caddyfile" <<'EOF'
# ORACLEK derrière Caddy — HTTPS automatique (Let's Encrypt).
# Remplacez oraclek.example.com par votre domaine (DNS pointant vers le serveur).
oraclek.example.com {
    encode gzip
    reverse_proxy 127.0.0.1:3000
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "no-referrer"
    }
    log {
        output file /var/log/caddy/oraclek.log
    }
}
EOF

cat > "$R/sauvegarde.js" <<'EOF'
/* Sauvegarde cohérente de la base (API backup de better-sqlite3 : copie
 * pendant que le serveur tourne, sans le arrêter). */
const path = require("path");
const Database = require(path.join(__dirname, "app", "node_modules", "better-sqlite3"));
const [source, cible] = process.argv.slice(2);
const db = new Database(source, { readonly: true });
db.backup(cible)
  .then(() => { db.close(); console.log("sauvegarde :", cible); })
  .catch((erreur) => { console.error("échec de sauvegarde :", erreur.message); process.exit(1); });
EOF

cat > "$R/sauvegarde.sh" <<'EOF'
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
EOF
chmod +x "$R/sauvegarde.sh"

cat > "$R/installer.sh" <<'EOF'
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
EOF
chmod +x "$R/installer.sh"

cat > "$R/LISEZ-MOI-SERVEUR.txt" <<'EOF'
ORACLEK — Assistant de consultation (Maison de Vie IKNA)
Paquet serveur Linux x86-64 (Debian 12 / Ubuntu 22.04+). Données persistantes
sur le serveur, accessibles depuis tous les postes du cabinet par navigateur.

1. PRÉREQUIS
- Un serveur (VPS) Debian 12 ou Ubuntu 22.04+, 1 vCPU / 1 Go RAM / 10 Go, acces root (ssh).
- Facultatif : un domaine (ex. oraclek-moncabinet.com) dont le DNS pointe vers
  l'adresse du serveur — nécessaire pour le HTTPS automatique.

2. INSTALLATION (3 commandes)
   scp ORACLEK-Serveur-Linux-x64.tar.gz root@VOTRE-SERVEUR:/root/
   ssh root@VOTRE-SERVEUR
   tar -xzf ORACLEK-Serveur-Linux-x64.tar.gz && cd ORACLEK-serveur && sudo bash installer.sh oraclek-moncabinet.com
   (sans domaine : sudo bash installer.sh — l'application répond sur le port 3000)
L'installateur crée l'utilisateur « oraclek », installe l'application dans
/opt/oraclek, les données dans /var/lib/oraclek, le service systemd
(redémarrage automatique), la sauvegarde nocturne et, si vous donnez un
domaine, Caddy avec HTTPS automatique.

3. PREMIÈRE UTILISATION
Ouvrez https://votre-domaine (ou http://ip:3000) : la page de création du
compte s'affiche. Ce compte est celui de l'oracle ; il gère clients,
consultations, référentiel et sauvegardes.

4. DONNÉES ET SAUVEGARDES
- Tout vit dans /var/lib/oraclek (base SQLite, images, rapports).
- Sauvegarde automatique chaque nuit à 02h30 dans /var/lib/oraclek/sauvegardes
  (base copiée à chaud, 14 jours conservés).
- Copie hors site recommandée : installez rclone, configurez un stockage
  (Backblaze B2 gratuit, sans carte ; ou S3), puis ajoutez dans
  /etc/cron.d/oraclek-sauvegarde : RCLONE_REMOTE=b2:mon-bucket/oraclek
  (et rechargez la ligne). Ou copiez simplement le dossier sur une clé USB.
- Restauration : Administration → Sauvegarde → restaurer un ZIP exporté,
  ou arrêtez le service et remplacez oraclek.db par une sauvegarde.

5. MISE À JOUR
   scp ORACLEK-Serveur-Linux-x64.tar.gz root@SERVEUR:/root/ && ssh root@SERVEUR
   tar -xzf ORACLEK-Serveur-Linux-x64.tar.gz && cd ORACLEK-serveur && sudo bash installer.sh [domaine]
Les données (/var/lib/oraclek) ne sont pas touchées.

6. SÉCURITÉ (recommandé)
- Pare-feu : ufw allow 22,80,443/tcp && ufw enable
- SSH par clé, mot de passe root désactivé.
- HTTPS obligatoire dès que le serveur est accessible hors réseau local.
- Le serveur n'écoute que sur 127.0.0.1 : seul Caddy (ou un proxy local)
  est exposé.

7. DÉPANNAGE
- journalctl -u oraclek -n 50        (journaux de l'application)
- journalctl -u caddy -n 50          (proxy/HTTPS)
- systemctl restart oraclek
- Port 3000 occupé : l'application tourne déjà (ou vérifiez ss -ltnp | grep 3000)
EOF

echo "== 3. archive"
mkdir -p /home/z/my-project/download
tar -czf /home/z/my-project/download/ORACLEK-Serveur-Linux-x64.tar.gz -C /home/z/my-project/build-serveur ORACLEK-serveur
echo "archive : $(du -h /home/z/my-project/download/ORACLEK-Serveur-Linux-x64.tar.gz | cut -f1)"
ls -la "$R" | sed -n '1,14p'
