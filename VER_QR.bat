@echo off
::
:: Project: MouseGamerPRO — QR Connect Launcher
:: Version: 4.2.0
:: Last_Updated: 2026-09-02
::
title MGP // QR CONNECT
color 0e

echo.
echo  ==========================================
echo   MGP // QR CONNECT — Herramienta PC
echo  ==========================================
echo.

:: Verificar si port.txt existe de una sesion anterior y borrarlo
if exist "%~dp0port.txt" del "%~dp0port.txt"

:: Verificar que el servidor esté corriendo
echo  Iniciando servidor MGP...
start "SERVIDOR MGP" cmd /k "cd /d "%~dp0" && node server.js"
echo  Esperando a que el servidor asigne un puerto libre...

:WAIT_PORT
if not exist "%~dp0port.txt" (
    timeout /t 1 /nobreak >nul
    goto WAIT_PORT
)

set /p MGP_PORT=<"%~dp0port.txt"
echo  [OK] Servidor corriendo en puerto %MGP_PORT%.

:: Abrir la herramienta QR en el navegador
echo  Abriendo herramienta QR en el navegador...
start "" "http://localhost:%MGP_PORT%/qr-connect.html"

echo.
echo  ==========================================
echo   INSTRUCCIONES:
echo   1. La pagina QR se abrio en tu navegador
echo   2. Escanea el codigo QR con tu celular
echo   3. Tu celular y PC deben estar en el
echo      mismo WiFi
echo  ==========================================
echo.
timeout /t 5 /nobreak >nul
