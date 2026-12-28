@echo off
setlocal EnableExtensions
chcp 65001 >nul
rem ORACLEK — démarrage du serveur sous Windows (équivalent de start.sh).
rem Données persistantes dans DATA_DIR (défaut : %LOCALAPPDATA%\ORACLEK\data).
cd /d "%~dp0app"

set "NODE_ENV=production"
if not defined PORT set "PORT=3000"
rem ORACLEK_HOST évite le conflit avec la variable système HOSTNAME.
if not defined ORACLEK_HOST set "ORACLEK_HOST=127.0.0.1"
set "HOSTNAME=%ORACLEK_HOST%"
if not defined DATA_DIR set "DATA_DIR=%LOCALAPPDATA%\ORACLEK\data"
if not defined ORACLEK_COOKIE_SECURE set "ORACLEK_COOKIE_SECURE=false"
set "ORACLEK_PUBLIC_DEMO="

if not exist "%DATA_DIR%\oraclek" mkdir "%DATA_DIR%\oraclek"
if not exist "%DATA_DIR%\reports" mkdir "%DATA_DIR%\reports"
if not exist "%DATA_DIR%\uploads" mkdir "%DATA_DIR%\uploads"

set "NODE=%~dp0bin\node.exe"
if not exist "%NODE%" set "NODE=node"
"%NODE%" server.js
