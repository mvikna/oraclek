#!/usr/bin/env bash
# Construit le dossier de déploiement .zcode-site/stage pour ORACLEK v4.
# Usage : bash scripts/build_stage.sh   (à exécuter après npm run build)
set -euo pipefail
cd "$(dirname "$0")/.."

STAGE=".zcode-site/stage"

# 0. Checkpoint WAL : fusionner oraclek.db-wal dans oraclek.db avant copie.
node -e '
const Database = require("better-sqlite3");
const db = new Database("data/oraclek/oraclek.db");
db.pragma("wal_checkpoint(TRUNCATE)");
db.close();
console.log("WAL checkpoint OK");
'

# 1. Stage propre.
rm -rf "$STAGE"
mkdir -p "$STAGE/.next/standalone" "$STAGE/.next" "$STAGE/data/oraclek"

# 2. Sortie standalone du build.
cp -r .next/standalone/. "$STAGE/.next/standalone/"

# 3. Ressources statiques (start.sh les copie dans le standalone au démarrage,
#    cf. correctif CSS : copier le dossier, pas seulement son contenu).
cp -r .next/static "$STAGE/.next/static"

# 4. Public (images, pictos).
cp -r public "$STAGE/public"

# 5. Base de démonstration.
cp data/oraclek/oraclek.db "$STAGE/data/oraclek/oraclek.db"

# 6. start.sh de production.
cat > "$STAGE/start.sh" << 'EOF'
#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
export NODE_ENV=production
export PORT="${PORT:-3000}"
export HOSTNAME="0.0.0.0"
export DATA_DIR="${DATA_DIR:-/data}"
export ORACLEK_PUBLIC_DEMO=1
export ORACLEK_COOKIE_SECURE=true
mkdir -p "$DATA_DIR/oraclek"
# Base de démonstration pré-remplie (clients et consultations d'exemple).
if [ ! -f "$DATA_DIR/oraclek/oraclek.db" ] && [ -f "data/oraclek/oraclek.db" ]; then
  cp data/oraclek/oraclek.db "$DATA_DIR/oraclek/oraclek.db"
fi
mkdir -p .next/standalone/public .next/standalone/.next
# Next standalone sert /_next/static depuis <app>/.next/static : copier le dossier,
# pas seulement son contenu (sinon les fichiers CSS/JS ne sont jamais publiés).
cp -r public/. .next/standalone/public/
rm -rf .next/standalone/.next/static
cp -r .next/static .next/standalone/.next/static
cd .next/standalone
exec node server.js
EOF
chmod +x "$STAGE/start.sh"

# 7. Le traceur de Next copie déjà les dépendances runtime dans
#    standalone/node_modules (next, react, better-sqlite3…). On y ajoute
#    uniquement pdfkit et sa chaîne de requires paresseux (fontkit,
#    linebreak, png-js, fflate, @noble), invisibles pour le traceur.
CWD=$(pwd)
for pkg in pdfkit fontkit linebreak png-js fflate; do
  rm -rf "$STAGE/.next/standalone/node_modules/$pkg"
  cp -r "node_modules/$pkg" "$STAGE/.next/standalone/node_modules/$pkg"
done
for pkg in hashes curves ciphers; do
  if [ -d "node_modules/@noble/$pkg" ]; then
    mkdir -p "$STAGE/.next/standalone/node_modules/@noble"
    rm -rf "$STAGE/.next/standalone/node_modules/@noble/$pkg"
    cp -r "node_modules/@noble/$pkg" "$STAGE/.next/standalone/node_modules/@noble/$pkg"
  fi
done

# 8. Élaguer les binaires natifs qui ne tournent pas sur linux x86-64 :
#    le contrat d'emballage ZCode les refuse (darwin, win32, arm64).
#    On conserve linux-x64.node ET linuxmusl-x64.node : le runtime distant
#    peut être glibc ou musl, les deux loaders doivent trouver leur binding.
find "$STAGE" -type d -name prebuilds | while read -r dir; do
  for f in "$dir"/*; do
    case "$(basename "$f")" in
      linux-x64.node|linuxmusl-x64.node) ;;
      *) rm -f "$f" ;;
    esac
  done
done

echo "Stage prêt : $STAGE"
du -sh "$STAGE"
