@echo off
setlocal
cd /d "%~dp0" || exit /b 1
where.exe node.exe >nul 2>nul
if errorlevel 1 (
  echo Corgi Dreams needs Node.js. Install Node.js, then run this file again.
  pause
  exit /b 1
)
if not exist "game\index.html" (
  echo The game folder is missing. Build from the development folder first.
  pause
  exit /b 1
)
node.exe "game\corgi-dreams-server.mjs" %*
if errorlevel 1 pause
