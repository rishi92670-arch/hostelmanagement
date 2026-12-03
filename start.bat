@echo off
title HostelHub Launcher
echo ===================================================
echo           Starting HostelHub Application           
echo ===================================================
echo.
echo [1/3] Starting Backend Server on http://localhost:5000...
start "HostelHub Backend" cmd /k "cd /d "%~dp0server" && node server.js"

timeout /t 3 /nobreak >nul

echo [2/3] Starting Frontend Server on http://localhost:5173...
start "HostelHub Frontend" cmd /k "cd /d "%~dp0client" && npm run dev"

timeout /t 2 /nobreak >nul

echo [3/3] Opening browser at http://localhost:5173...
start http://localhost:5173

echo.
echo ===================================================
echo HostelHub is now running!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo ===================================================
