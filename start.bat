@echo off
setlocal EnableExtensions
chcp 65001 >nul
rem ORACLEK — démarrage du serveur sous Windows (équivalent de start.sh).
rem Le serveur passe en arrière-plan, affiche son état et son URL, puis rend
rem la console. Données dans DATA_DIR (défaut : %LOCALAPPDATA%\ORACLEK\data).
set "RACINE=%~dp0"
set "NODE=%RACINE%bin\node.exe"
if not exist "%NODE%" set "NODE=node"
"%NODE%" -v >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js introuvable. Lancez installer.bat ou installez Node 24 depuis https://nodejs.org.
  exit /b 1
)
"%NODE%" "%RACINE%service.js" start
exit /b %errorlevel%
