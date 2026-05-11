@echo off
title ANTIGRAVITI LINK - PRO LAUNCHER
color 0b
cd /d "%~dp0"

echo ===========================================
echo    INICIANDO ANTIGRAVITI LINK v3.3
echo ===========================================
echo.
echo [1/2] Verificando dependencias...
if not exist node_modules (
    echo [!] Instalando modulos necesarios...
    call npm install
)

echo [2/2] Abriendo puerto 8080 en el Firewall...
powershell -Command "if (!(Get-NetFirewallRule -DisplayName 'MouseGamerPRO' -ErrorAction SilentlyContinue)) { New-NetFirewallRule -DisplayName 'MouseGamerPRO' -Direction Inbound -LocalPort 8080 -Protocol TCP -Action Allow } else { Set-NetFirewallRule -DisplayName 'MouseGamerPRO' -Action Allow }"

echo.
echo [OK] El servidor se esta iniciando...
echo.
node server.js
pause
