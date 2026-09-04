@echo off
:: 
:: Project: MouseGamerPRO_Firewall_Fix
:: Version: 1.0.0
:: Last_Updated: 2026-05-12
::
title ARREGLAR FIREWALL - Mouse Gamer PRO
color 0a

net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ERROR: Ejecuta este archivo como ADMINISTRADOR
    echo Clic derecho ^> Ejecutar como administrador
    pause
    exit /b 1
)

echo ==========================================
echo   CONFIGURANDO FIREWALL - Puerto 8080
echo ==========================================
echo.

:: Eliminar reglas viejas si existen
netsh advfirewall firewall delete rule name="Mouse Gamer 8080" >nul 2>&1
netsh advfirewall firewall delete rule name="Mouse Gamer 8080 OUT" >nul 2>&1
netsh advfirewall firewall delete rule name="MouseGamerPRO" >nul 2>&1

:: Crear regla ENTRANTE (celular --> PC)
netsh advfirewall firewall add rule name="MouseGamerPRO-IN" dir=in action=allow protocol=TCP localport=8080 profile=any
echo [OK] Regla ENTRANTE creada

:: Crear regla SALIENTE (PC --> celular)
netsh advfirewall firewall add rule name="MouseGamerPRO-OUT" dir=out action=allow protocol=TCP localport=8080 profile=any
echo [OK] Regla SALIENTE creada

:: Verificar que node.exe tambien este permitido
netsh advfirewall firewall add rule name="Node.js-MouseGamer" dir=in action=allow program="%ProgramFiles%\nodejs\node.exe" profile=any >nul 2>&1
echo [OK] Node.js permitido en Firewall

echo.
echo ==========================================
echo   DIAGNOSTICO DE RED
echo ==========================================
echo.
echo Tu IP local (conecta tu celular a esta):
ipconfig | findstr /i "IPv4"
echo.
echo Puerto 8080 abierto:
netstat -an | findstr ":8080"
echo.
echo ==========================================
echo LISTO. Ahora inicia el servidor con:
echo    node server.js
echo ==========================================
pause
