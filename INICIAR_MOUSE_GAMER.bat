@echo off
::
:: Project: MouseGamerPRO
:: Version: 4.0.0
:: Last_Updated: 2026-09-02
::
title 🎮 Mouse Gamer PRO v4.0
color 0b
cd /d "%~dp0"

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║   🎮  MOUSE GAMER PRO  v4.0              ║
echo  ║   Antigraviti © 2026                     ║
echo  ╚══════════════════════════════════════════╝
echo.

:: Verificar Node.js
where node >nul 2>&1
if %errorLevel% neq 0 (
    echo  ❌ Node.js no encontrado.
    echo  Descarga desde: https://nodejs.org
    pause
    exit /b 1
)

:: Instalar dependencias si faltan
if not exist node_modules\ws (
    echo  📦 Instalando dependencias...
    npm install
    echo.
)

:: Reglas de Firewall (silencioso)
netsh advfirewall firewall show rule name="MouseGamerPRO-IN" >nul 2>&1
if %errorLevel% neq 0 (
    echo  🔧 Configurando Firewall...
    netsh advfirewall firewall add rule name="MouseGamerPRO-IN"  dir=in  action=allow protocol=TCP localport=8080 profile=any >nul 2>&1
    netsh advfirewall firewall add rule name="MouseGamerPRO-OUT" dir=out action=allow protocol=TCP localport=8080 profile=any >nul 2>&1
    echo  ✅ Firewall configurado.
    echo.
)

echo  🚀 Iniciando servidor en puerto 8080...
echo  ─────────────────────────────────────────
echo.
node server.js

pause
