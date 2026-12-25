@echo off
title V4 Cab - local start
cd /d "%~dp0"
echo Starting V4 Cab...
if not exist "node_modules" (
  echo Installing frontend packages, first time only...
  call npm install
)
if not exist "server\node_modules" (
  echo Installing backend packages, first time only...
  pushd server && call npm install && popd
)
if not exist "server\.env" copy "server\.env.example" "server\.env" >nul
start "V4 Cab API (4100)" cmd /k "cd /d %~dp0server && npm run dev"
start "V4 Cab Website (5175)" cmd /k "cd /d %~dp0 && npm run dev"
timeout /t 6 /nobreak >nul
start "" http://localhost:5175
echo.
echo Website : http://localhost:5175
echo Admin   : http://localhost:5175/admin/login  (admin / ChangeMe@123 - change in server\.env)
echo API     : http://localhost:4100/api/health
echo Keep the two black windows open while using the site. Close them to stop.
pause
