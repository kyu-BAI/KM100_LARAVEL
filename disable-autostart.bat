@echo off
title KM100 - Remove from Windows startup
setlocal
set "SHORTCUT=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\KM100 Backend.lnk"

if not exist "%SHORTCUT%" (
  echo KM100 is not set to start with Windows.
  echo.
  pause
  exit /b 0
)

del "%SHORTCUT%"
if exist "%SHORTCUT%" (
  echo Could not remove the shortcut. Delete it manually:
  echo   %SHORTCUT%
) else (
  echo Removed. KM100 will no longer start with Windows.
)
echo.
pause
endlocal
