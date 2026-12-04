@echo off
title KM100 - Start with Windows
setlocal
set "SHORTCUT=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\KM100 Backend.lnk"

if exist "%SHORTCUT%" (
  echo KM100 already starts with Windows.
  echo Run disable-autostart.bat to remove it.
  echo.
  pause
  exit /b 0
)

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%SHORTCUT%'); $s.TargetPath = '%~dp0start-all.bat'; $s.WorkingDirectory = '%~dp0'; $s.WindowStyle = 7; $s.Description = 'Start KM100 backend, frontend and ngrok tunnel'; $s.Save()"

if exist "%SHORTCUT%" (
  echo Done. KM100 now starts automatically after you log in or restart.
  echo Shutdown/restart still needs Laragon's MySQL to be running; start
  echo Laragon on boot, or set Laragon to auto-start MySQL.
) else (
  echo Could not create the startup shortcut. Create it manually:
  echo   %SHORTCUT%
  echo   Target: %~dp0start-all.bat
)
echo.
pause
endlocal
