@echo off
setlocal EnableExtensions
chcp 65001 >nul
rem ORACLEK — sauvegarde nocturne sous Windows (équivalent de sauvegarde.sh) :
rem copie cohérente de la base (API backup de better-sqlite3, serveur allumé ou
rem non), archive des images, rétention 14 jours, envoi distant optionnel
rem (RCLONE_REMOTE, ex. "b2:mon-bucket/oraclek").
set "RACINE=%~dp0"
if not defined DATA_DIR set "DATA_DIR=%LOCALAPPDATA%\ORACLEK\data"
set "DEST=%DATA_DIR%\sauvegardes"
if not exist "%DEST%" mkdir "%DEST%"

set "NODE=%RACINE%bin\node.exe"
if not exist "%NODE%" set "NODE=node"
"%NODE%" -v >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js introuvable : installez Node 24 ou lancez installer.bat.
  exit /b 1
)

for /f %%I in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set "HORODATE=%%I"

if exist "%DATA_DIR%\oraclek\oraclek.db" (
  "%NODE%" "%RACINE%sauvegarde.js" "%DATA_DIR%\oraclek\oraclek.db" "%DEST%\oraclek-%HORODATE%.db"
  if errorlevel 1 (
    echo [!] Échec de la sauvegarde de la base.
    exit /b 1
  )
)

if exist "%DATA_DIR%\uploads" (
  tar -czf "%DEST%\uploads-%HORODATE%.tar.gz" -C "%DATA_DIR%" uploads
)

rem Rétention : 14 jours sur les sauvegardes de la base et des images.
powershell -NoProfile -Command "Get-ChildItem -LiteralPath $env:DEST -File | Where-Object { ($_.Name -like 'oraclek-*.db' -or $_.Name -like 'uploads-*.tar.gz') -and $_.LastWriteTime -lt (Get-Date).AddDays(-14) } | Remove-Item -Force"

if defined RCLONE_REMOTE (
  where rclone >nul 2>nul
  if not errorlevel 1 rclone copy "%DEST%" "%RCLONE_REMOTE%" --quiet
)
