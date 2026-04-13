@echo off
echo ========================================
echo Starting Payment Server and Frontend
echo ========================================
echo.

REM Payment Server'i yeni bir pencerede baslat
echo [1/3] Starting Payment Server on port 3001...
start "Payment Server" cmd /k "cd server && npm install && node index.js"

REM 3 saniye bekle
timeout /t 3 /nobreak >nul

REM Frontend Dev Server'i yeni bir pencerede baslat
echo [2/3] Starting Frontend Dev Server on port 3000...
start "Frontend Dev Server" cmd /k "npm run dev"

echo.
echo [3/3] All servers started!
echo.
echo ========================================
echo Payment Server: http://localhost:3001
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to close this window...
pause >nul
