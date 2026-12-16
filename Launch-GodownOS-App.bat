@echo off
title GodownOS Desktop App Launcher
cd /d "%~dp0"

:: Start backend server in background if port 3000 is not already listening
netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul
if errorlevel 1 (
  start /min "GodownOS Server" cmd /c "node server.js"
  timeout /t 2 /nobreak >nul
)

:: Launch standalone native app window (Edge or Chrome app mode)
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
  start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app=http://localhost:3000
  exit /b
)
if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
  start "" "C:\Program Files\Microsoft\Edge\Application\msedge.exe" --app=http://localhost:3000
  exit /b
)
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
  start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app=http://localhost:3000
  exit /b
)

:: Fallback to default browser
start "" "http://localhost:3000"
