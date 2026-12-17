@echo off
setlocal
cd /d "%~dp0" || exit /b 1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0game\create-corgi-dreams-shortcut.ps1"
if errorlevel 1 pause
