@echo off
cd /d "%~dp0"
title Mouse Gamer Virtual PRO v3.3
color 0b

echo ==========================================
echo    MOUSE GAMER VIRTUAL PRO - v3.3
echo ==========================================
echo.

:: Iniciar el servidor único (HTTP + WebSocket)
echo Iniciando Servidor en Puerto 8080...
node server.js

pause
