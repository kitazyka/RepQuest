@echo off
cd /d "%~dp0"
where node >nul 2>nul || set "PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%"
where pwsh >nul 2>nul || set "PATH=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\powershell;%PATH%"
set "PORT=4273"
echo Open http://127.0.0.1:4273
curl.exe -fsS --max-time 2 http://127.0.0.1:4273/manifest.webmanifest 2>nul | findstr "RepQuest" >nul
if not errorlevel 1 (
  echo RepQuest is already running.
  if exist .local\fingerprint.txt type .local\fingerprint.txt
  pause
  exit /b
)
pwsh -NoProfile -File "%~dp0lan.ps1"
pause
