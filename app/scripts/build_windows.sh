#!/usr/bin/env bash
# Construit le paquet Windows 64 bits d'ORACLEK (usage local, sur le PC de
# l'oracle) : application autonome + runtime Node pour Windows embarqué + base
# créée au premier lancement dans %LOCALAPPDATA%\ORACLEK + lanceur .bat et
# exécutable ORACLEK.exe (Node SEA : runtime avec lanceur intégré).
# Usage : bash scripts/build_windows.sh   (après npm run build)
set -euo pipefail
cd "$(dirname "$0")/.."

NODE_VERSION="$(node -v)"           # même version pour le runtime Windows embarqué
W="/home/z/my-project/build-windows/ORACLEK"
APP="$W/app"
SEA="/home/z/my-project/build-windows/sea"
mkdir -p "$APP" "$SEA"
rm -rf "$APP"/* "$SEA"/*

echo "== 1. application autonome"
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
# Dépendance native : uniquement le binaire Windows 64 bits.
find "$APP/node_modules" -type d -name prebuilds | while read -r dir; do
  for f in "$dir"/*; do
    case "$(basename "$f")" in
      win32-x64.node) ;;
      *) rm -f "$f" ;;
    esac
  done
done
rm -rf "$APP/node_modules/better-sqlite3/build" "$APP/node_modules/better-sqlite3/deps" "$APP/node_modules/better-sqlite3/src"

echo "== 2. runtime Node pour Windows ($NODE_VERSION)"
ZIP="node-$NODE_VERSION-win-x64.zip"
if [ ! -f "/home/z/my-project/build-windows/$ZIP" ]; then
  curl -sSL -o "/home/z/my-project/build-windows/$ZIP" "https://nodejs.org/dist/$NODE_VERSION/$ZIP"
fi
python3 - "$ZIP" "$W/node.exe" <<'EOF'
import sys, zipfile, os
zip_path = os.path.join("/home/z/my-project/build-windows", sys.argv[1])
membre = f"node-{sys.argv[1].removeprefix('node-').removesuffix('-win-x64.zip')}-win-x64/node.exe"
with zipfile.ZipFile(zip_path) as z:
    with z.open(membre) as src, open(sys.argv[2], "wb") as dst:
        dst.write(src.read())
print("node.exe extrait :", os.path.getsize(sys.argv[2]) // (1024 * 1024), "Mo")
EOF

echo "== 3. lanceur"
cat > "$SEA/launcher.js" <<'EOF'
/* ORACLEK — lanceur intégré à l'exécutable (Node SEA). Démarre le serveur sur
 * 127.0.0.1:3000 avec les données dans %LOCALAPPDATA%\ORACLEK, ouvre le
 * navigateur quand l'application répond ; si elle tourne déjà, ouvre simply
 * le navigateur et rend la main. */
const path = require("path");
const fs = require("fs");
const http = require("http");
const { spawn } = require("child_process");

const exeDir = path.dirname(process.execPath);
const appDir = path.join(exeDir, "app");
const port = Number(process.env.PORT || 3000);
const url = `http://localhost:${port}`;

function ouvrirNavigateur() {
  spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore", windowsHide: true }).on("error", () => {}).unref();
}

function repond(callback) {
  const req = http.get({ host: "127.0.0.1", port, path: "/", timeout: 1500 }, (res) => {
    res.resume();
    callback(true);
  });
  req.on("error", () => callback(false));
  req.on("timeout", () => { req.destroy(); callback(false); });
}

repond((dejaLa) => {
  if (dejaLa) {
    ouvrirNavigateur();
    process.exit(0);
  }
  if (!fs.existsSync(path.join(appDir, "server.js"))) {
    console.error("Dossier « app » introuvable à côté de ORACLEK.exe. Dézippez le paquet complet.");
    process.exit(1);
  }
  const dataDir = process.env.ORACLEK_DATA_DIR || path.join(process.env.LOCALAPPDATA || path.join(exeDir, "data"), "ORACLEK", "data");
  for (const sous of ["oraclek", "reports", "uploads"]) fs.mkdirSync(path.join(dataDir, sous), { recursive: true });
  process.env.NODE_ENV = "production";
  process.env.PORT = String(port);
  process.env.HOSTNAME = "127.0.0.1";
  process.env.DATA_DIR = dataDir;
  process.env.ORACLEK_COOKIE_SECURE = "false";
  delete process.env.ORACLEK_PUBLIC_DEMO;
  process.chdir(appDir);
  let ouvert = false;
  const minuterie = setInterval(() => {
    repond((ok) => {
      if (ok && !ouvert) {
        ouvert = true;
        clearInterval(minuterie);
        ouvrirNavigateur();
      }
    });
  }, 700);
  setTimeout(() => clearInterval(minuterie), 120000);
  require(path.join(appDir, "server.js"));
});
EOF
cat > "$SEA/sea-config.json" <<EOF
{
  "main": "$SEA/launcher.js",
  "output": "$SEA/launcher.blob",
  "disableExperimentalSEAWarning": true,
  "useSnapshot": false,
  "useCodeCache": false
}
EOF
node --experimental-sea-config "$SEA/sea-config.json" 2>&1 | tail -2
cp "$W/node.exe" "$W/ORACLEK.exe"
if npx --yes postject@latest "$W/ORACLEK.exe" NODE_SEA_BLOB "$SEA/launcher.blob" --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2 --overwrite >/dev/null 2>&1; then
  # Fenêtre console → application graphique : aucun écran noir à l'ouverture.
  python3 - "$W/ORACLEK.exe" <<'PY'
import struct, sys
p = sys.argv[1]
data = bytearray(open(p, "rb").read())
e_lfanew = struct.unpack_from("<I", data, 0x3C)[0]
optional = e_lfanew + 4 + 20
assert struct.unpack_from("<H", data, optional)[0] == 0x20B
struct.pack_into("<H", data, optional + 68, 2)
open(p, "wb").write(data)
PY
  echo "ORACLEK.exe généré (Node SEA, fenêtre graphique) : $(stat -c%s "$W/ORACLEK.exe") octets"
else
  echo "postject a échoué : ORACLEK.exe non généré — le lanceur .bat reste disponible"
  rm -f "$W/ORACLEK.exe"
fi

cat > "$W/ORACLEK.bat" <<'EOF'
@echo off
rem ORACLEK — lancement sans ORACLEK.exe (même effet).
cd /d "%~dp0"
set NODE_ENV=production
set PORT=3000
set HOSTNAME=127.0.0.1
set ORACLEK_COOKIE_SECURE=false
set ORACLEK_PUBLIC_DEMO=
if "%LOCALAPPDATA%"=="" (set DATA_DIR=%~dp0data\ORACLEK\data) else (set DATA_DIR=%LOCALAPPDATA%\ORACLEK\data)
if not exist "%DATA_DIR%\oraclek" mkdir "%DATA_DIR%\oraclek"
if not exist "%DATA_DIR%\reports" mkdir "%DATA_DIR%\reports"
if not exist "%DATA_DIR%\uploads" mkdir "%DATA_DIR%\uploads"
start "" /b cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:3000"
cd app
"%~dp0node.exe" server.js
pause
EOF

# Icône de l'application et raccourci Bureau
if [ -f /home/z/my-project/download/ORACLEK.ico ]; then
  cp /home/z/my-project/download/ORACLEK.ico "$W/ORACLEK.ico"
fi
cat > "$W/Créer-raccourci-bureau.bat" <<'RACCOURCI'
@echo off
chcp 65001 >nul
rem Crée le raccourci « ORACLEK » sur le Bureau, avec l'icône ORACLEK.
set "D=%~dp0"
> "%TEMP%\oraclek_raccourci.ps1" echo $d='%D%'; $b=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $b 'ORACLEK.lnk')); $s.TargetPath=(Join-Path $d 'ORACLEK.exe'); $s.WorkingDirectory=$d; $s.IconLocation=(Join-Path $d 'ORACLEK.ico'); $s.Description='ORACLEK - Assistant de consultation'; $s.Save()
powershell -NoProfile -ExecutionPolicy Bypass -File "%TEMP%\oraclek_raccourci.ps1"
del "%TEMP%\oraclek_raccourci.ps1" >nul 2>&1
echo.
echo Raccourci « ORACLEK » créé sur le Bureau.
echo.
pause
RACCOURCI

cat > "$W/LISEZ-MOI.txt" <<'EOF'
ORACLEK — Assistant de consultation (Maison de Vie IKNA)
Version pour Windows 10 / 11 — 64 bits. Fonctionne hors ligne, sur votre PC.

PREMIER LANCEMENT
1. Dézippez ce dossier où vous voulez (Bureau, C:\ORACLEK…). Ne séparez pas
   ORACLEK.exe du dossier « app ».
2. Double-cliquez sur ORACLEK.exe. Windows peut afficher « Éditeur inconnu » :
   cliquez sur « Informations complimentaires » puis « Exécuter quand même ».
3. Votre navigateur s'ouvre sur http://localhost:3000. Créez votre compte
   (première utilisation) : c'est votre accès personnel à l'application.
4. Pour arrêter : fermez la fenêtre noire d'ORACLEK (ou Ctrl+C dedans).

RACCOURCI SUR LE BUREAU
Double-cliquez sur « Créer-raccourci-bureau.bat » : un raccourci ORACLEK avec
son icône apparaît sur le Bureau. Vous pouvez ensuite supprimer ce fichier.

VOS DONNÉES
- Elles restent sur ce PC, dans %LOCALAPPDATA%\ORACLEK (clients, consultations,
  images). Aucune donnée ne quitte votre ordinateur.
- Sauvegarde : Administration → Sauvegarde → télécharger le ZIP, à copier sur
  une clé USB régulièrement. Restauration : même page.
- Pour déplacer ORACLEK vers un autre PC : copiez le dossier ET ce ZIP, puis
  restaurez-le sur le nouvel ordinateur.

MISE À JOUR
Fermez ORACLEK, remplacez le dossier par la nouvelle version (gardez vos
données : elles ne sont pas dans ce dossier). Si ORACLEK.exe ne démarre pas,
utilisez ORACLEK.bat (même effet).

DÉPANNAGE
- « Le port 3000 est occupé » : une autre instance tourne déjà — rouvrez
  http://localhost:3000 dans votre navigateur.
- Rien ne s'ouvre : lancez ORACLEK.bat et lisez le message.
- Antivirus : il peut signaler ORACLEK.exe la première fois (exécutable non
  signé) ; autorisez-le.
EOF

echo "== 4. archive"
mkdir -p /home/z/my-project/download
( cd /home/z/my-project/build-windows && python3 -c "
import zipfile, os
sortie = '/home/z/my-project/download/ORACLEK-Windows-x64.zip'
racine = 'ORACLEK'
avec = zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED, compresslevel=6)
for dossier, _, fichiers in os.walk(racine):
    for f in fichiers:
        p = os.path.join(dossier, f)
        avec.write(p, p)
avec.close()
print('archive :', os.path.getsize(sortie) // (1024*1024), 'Mo')
" )
echo "== fin : $(du -sh "$W" | cut -f1) décompressé"
ls -la "$W" | sed -n '1,12p'
