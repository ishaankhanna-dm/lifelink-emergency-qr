@echo off
title LIFE-LINK Emergency Vehicle QR Safety Platform
color 0A

:: Ensure working directory is always this script's directory
cd /d "%~dp0"

:: Add local project bin and Antigravity runtimes to session PATH
set "PATH=%~dp0bin;%APPDATA%\Antigravity\bin;%LOCALAPPDATA%\Programs\antigravity;C:\Program Files\nodejs;%ProgramFiles%\nodejs;%PATH%"

cls
echo ======================================================================
echo   LIFE-LINK - Emergency Vehicle QR Safety Platform
echo   "One Scan. One Life. One Connection."
echo ======================================================================
echo.

:: Detect Node Runtime
set "NODE_CMD="

where node >nul 2>&1
if %ERRORLEVEL% equ 0 (
    set "NODE_CMD=node"
    goto :FOUND_NODE
)

where agy-node >nul 2>&1
if %ERRORLEVEL% equ 0 (
    set "NODE_CMD=agy-node"
    goto :FOUND_NODE
)

if exist "%APPDATA%\Antigravity\bin\agy-node.cmd" (
    set "NODE_CMD=%APPDATA%\Antigravity\bin\agy-node.cmd"
    goto :FOUND_NODE
)

if exist "%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe" (
    set ELECTRON_RUN_AS_NODE=1
    set "NODE_CMD=%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe"
    goto :FOUND_NODE
)

if exist "%~dp0bin\node.cmd" (
    set "NODE_CMD=%~dp0bin\node.cmd"
    goto :FOUND_NODE
)

if exist "C:\Program Files\nodejs\node.exe" (
    set "NODE_CMD=C:\Program Files\nodejs\node.exe"
    goto :FOUND_NODE
)

:FOUND_NODE
if "%NODE_CMD%"=="" (
    color 0C
    echo [ERROR] No Node.js or Antigravity runtime was detected on this computer.
    echo Please ensure Antigravity or Node.js is installed.
    echo.
    pause
    exit /b 1
)

echo [OK] Using Node Engine: %NODE_CMD%
echo [OK] Port: 3000 (Default)
echo.
echo ======================================================================
echo   AVAILABLE URLS:
echo   * Emergency Scan Screen: http://localhost:3000/emergency/LL-DEMO-MH02-SAFE
echo   * Public Landing Page:   http://localhost:3000/
echo   * Staff Member Portal:   http://localhost:3000/staff
echo   * Superadmin Panel:      http://localhost:3000/admin
echo   * Register Customer:     http://localhost:3000/customer/new
echo.
echo   PRELOADED DEMO LOGINS:
echo   * Staff Member: 9876543211 / staff123
echo   * Super Admin:  9999999999 / admin123
echo ======================================================================
echo.
echo Launching server and opening your browser...
echo (Keep this window open while using LIFE-LINK)
echo.

:: Launch browser in background after 2 seconds
start "" /b cmd /c "ping 127.0.0.1 -n 3 >nul && start http://localhost:3000/emergency/LL-DEMO-MH02-SAFE"

:: Start LIFE-LINK Web Server
set ELECTRON_RUN_AS_NODE=1
call "%NODE_CMD%" src/server.ts

if %ERRORLEVEL% neq 0 (
    color 0C
    echo.
    echo [SERVER STOPPED OR CRASHED] Error Code: %ERRORLEVEL%
    echo.
    pause
)
