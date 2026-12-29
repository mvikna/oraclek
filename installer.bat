@echo off
setlocal EnableExtensions
chcp 65001 >nul
rem ORACLEK — installation sur un PC Windows 10 / 11 (64 bits), équivalent de
rem installer.sh pour un poste local : dépendances, build de production,
rem dossiers de données, sauvegarde quotidienne planifiée et raccourci Bureau.
set "RACINE=%~dp0"
if not exist "%RACINE%app\package.json" (
  echo [!] Dossier « app » introuvable à côté de installer.bat.
  exit /b 1
)

rem == 1. runtime Node (bin\node.exe s'il est fourni, sinon celui du système)
set "NODE=%RACINE%bin\node.exe"
if exist "%NODE%" goto node_ok
set "NODE=node"
where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js introuvable. Installez Node 24 depuis https://nodejs.org puis relancez installer.bat.
  exit /b 1
)
:node_ok
"%NODE%" -e "if (parseInt(process.versions.node, 10) < 20) process.exit(1)"
if errorlevel 1 (
  echo [!] Node.js 20 ou plus est requis ^(Node 24 recommande^).
  exit /b 1
)
"%NODE%" -v

where npm >nul 2>nul
if errorlevel 1 (
  echo [!] npm introuvable. Utilisez une installation Node.js standard ^(avec npm^).
  exit /b 1
)

rem == 2. dépendances et build de production
if not exist "%RACINE%app\node_modules\zod" (
  echo == Installation des dependances ^(npm ci^)
  pushd "%RACINE%app"
  call npm ci
  if errorlevel 1 (
    popd
    echo [!] Echec de npm ci.
    exit /b 1
  )
  popd
)

if exist "%RACINE%app\.next\BUILD_ID" goto build_ok
echo == Construction de l'application ^(npm run build^)
pushd "%RACINE%app"
call npm run build
if errorlevel 1 (
  popd
  echo [!] Echec du build Next.js.
  exit /b 1
)
popd
:build_ok

rem == 3. dossiers de données
if defined DATA_DIR goto data_ok
if defined LOCALAPPDATA (
  set "DATA_DIR=%LOCALAPPDATA%\ORACLEK\data"
) else (
  set "DATA_DIR=%RACINE%data"
)
:data_ok
if not exist "%DATA_DIR%\oraclek" mkdir "%DATA_DIR%\oraclek"
if not exist "%DATA_DIR%\reports" mkdir "%DATA_DIR%\reports"
if not exist "%DATA_DIR%\uploads" mkdir "%DATA_DIR%\uploads"
echo == Donnees : %DATA_DIR%

rem == 4. sauvegarde quotidienne a 02:30 (equivalent de la tache cron)
schtasks /Create /F /SC DAILY /ST 02:30 /TN "ORACLEK-Sauvegarde" /TR "\"%RACINE%sauvegarde.bat\"" >nul 2>nul
if errorlevel 1 (
  echo [!] Tache planifiee non creee : lancez sauvegarde.bat manuellement ou creez la tache dans le Planificateur de taches.
) else (
  echo == Sauvegarde quotidienne planifiee a 02h30 ^(tache : ORACLEK-Sauvegarde^)
)

rem == 5. raccourci sur le Bureau
powershell -NoProfile -Command "$w = New-Object -ComObject WScript.Shell; $s = $w.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'ORACLEK.lnk')); $s.TargetPath = Join-Path $env:RACINE 'start.bat'; $s.WorkingDirectory = $env:RACINE; $s.Description = 'ORACLEK - Assistant de consultation'; $s.Save()" >nul 2>nul
if errorlevel 1 (
  echo [!] Raccourci Bureau non cree.
) else (
  echo == Raccourci « ORACLEK » cree sur le Bureau
)

echo.
echo ORACLEK est installe.
echo    Demarrage      : start.bat ^(ou le raccourci Bureau^)
echo    Application    : http://localhost:3000 ^(compte cree a la premiere visite^)
echo    Etat           : status.bat
echo    Arret          : stop.bat
echo    Sauvegarde     : sauvegarde.bat ^(quotidienne a 02h30^)
echo    Donnees        : %DATA_DIR%
echo.
endlocal
