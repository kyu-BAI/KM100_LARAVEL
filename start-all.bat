@echo off
setlocal
title KM100 Launcher
echo ========================================================
echo   Launching KM100 (MySQL + Backend + Frontend + ngrok)
echo ========================================================

REM 1. Ensure MySQL (port 3306) is running (start Laragon MySQL directly, fallback to Laragon GUI)
powershell -NoProfile -Command "try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 3306); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
  echo [1/4] MySQL is already running on port 3306.
  goto mysql_ready
)
echo [1/4] MySQL not running. Starting Laragon MySQL...
powershell -NoProfile -Command "$q = [char]34; $m = Get-ChildItem 'C:\laragon\bin\mysql\*\bin\mysqld.exe' -ErrorAction SilentlyContinue | Select-Object -First 1; if ($m) { $ini = Join-Path $m.Directory.Parent.FullName 'my.ini'; if (Test-Path $ini) { Start-Process -FilePath $m.FullName -ArgumentList ('--defaults-file=' + $q + $ini + $q) -WindowStyle Hidden } else { Start-Process -FilePath $m.FullName -WindowStyle Hidden }; exit 0 } elseif (Test-Path 'C:\laragon\laragon.exe') { Start-Process 'C:\laragon\laragon.exe'; exit 0 } else { exit 1 }" >nul 2>&1
for /l %%i in (1,1,15) do (
  timeout /t 1 >nul
  powershell -NoProfile -Command "try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 3306); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
  if not errorlevel 1 goto mysql_ready
)
echo   [Warning] MySQL port 3306 did not open within 15s. Make sure MySQL is started in Laragon.
:mysql_ready

REM 2. Start Laravel Backend (Port 8000) if not already listening
powershell -NoProfile -Command "try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 8000); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
  echo [2/4] Starting Laravel Backend on port 8000...
  start "KM100 Backend (Port 8000)" cmd /k call "%~dp0start-backend.bat"
) else (
  echo [2/4] Laravel Backend is already running on port 8000.
)

REM 3. Start Frontend (Port 3000) if not already listening
powershell -NoProfile -Command "try { $c = New-Object Net.Sockets.TcpClient('127.0.0.1', 3000); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
if errorlevel 1 (
  echo [3/4] Starting Frontend on port 3000...
  start "KM100 Frontend (Port 3000)" cmd /k call "%~dp0start-frontend.bat"
) else (
  echo [3/4] Frontend is already running on port 3000.
)

REM 4. Start ngrok Tunnel if not already running
set "NGROK_EXE="
if exist "%LOCALAPPDATA%\Programs\ngrok\ngrok.exe" (
  set "NGROK_EXE=%LOCALAPPDATA%\Programs\ngrok\ngrok.exe"
) else (
  where ngrok >nul 2>&1
  if not errorlevel 1 set "NGROK_EXE=ngrok"
)
if defined NGROK_EXE (
  tasklist /FI "IMAGENAME eq ngrok.exe" 2>nul | find /I "ngrok.exe" >nul
  if errorlevel 1 (
    echo [4/4] Starting ngrok Tunnel...
    start "KM100 ngrok Tunnel" cmd /k ""%NGROK_EXE%" http --url=steam-cannot-unluckily.ngrok-free.dev http://127.0.0.1:8000"
  ) else (
    echo [4/4] ngrok Tunnel is already running.
  )
) else (
  echo [4/4] [Note] ngrok not found. Install ngrok to enable public tunnel.
)

echo.
echo Waiting for Laravel health check...
for /l %%i in (1,1,15) do (
  powershell -NoProfile -Command "try { $r = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/v1/health' -TimeoutSec 2; if ($r.status -eq 'healthy') { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
  if not errorlevel 1 goto health_ok
  timeout /t 1 >nul
)
echo   [Warning] Health check did not respond yet. Check the Backend window.
goto done

:health_ok
echo   Backend is HEALTHY and connected to MySQL!
echo   - Local API:  http://127.0.0.1:8000
echo   - Tunnel API: https://steam-cannot-unluckily.ngrok-free.dev
echo   - Local UI:   http://localhost:3000

:done
endlocal
