@echo off
if /i not "%~1"=="--minimized" (
  start "" /min "%~f0" --minimized
  exit /b
)

setlocal
cd /d "%~dp0"
title Phoring Cafe Website

powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0Keep-Phoring-Awake.ps1"
set "RESULT=%ERRORLEVEL%"

if not "%RESULT%"=="0" (
  echo The Phoring Cafe launcher stopped with an error.
  pause
)

exit /b %RESULT%
