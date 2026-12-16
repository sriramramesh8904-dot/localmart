@echo off
title LocalMart Frontend (React + Vite)
echo ==========================================================
echo        Starting LocalMart React Frontend (Vite)
echo ==========================================================
set "PATH=C:\Program Files\nodejs;%PATH%"

cd /d "%~dp0"
echo Using Node:
node -v
echo.
if not exist node_modules (
    echo Installing dependencies...
    call npm.cmd install
)

echo Launching Vite Dev Server on http://localhost:5173...
call npm.cmd run dev
pause
