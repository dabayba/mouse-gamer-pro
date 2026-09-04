@echo off
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] ERROR: Debes ejecutar este archivo como ADMINISTRADOR para configurar el Firewall.
    echo [!] Clic derecho -^> Ejecutar como administrador
    pause
    exit /b 1
)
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
powershell -Command "if (!(Get-NetFirewallRule -DisplayName 'MouseGamerPRO' -ErrorAction SilentlyContinue)) { New-NetFirewallRule -DisplayName 'MouseGamerPRO' -Direction Inbound -LocalPort 8080 -Protocol TCP -Action Allow } else { Set-NetFirewallRule -DisplayName 'MouseGamerPRO' -LocalPort 8080 -Action Allow }"

echo.
echo [OK] El servidor se esta iniciando...
echo.
node server.js
pause
