@echo off
cd /d "%~dp0V1.4\weiyu"
call pnpm install --frozen-lockfile
if errorlevel 1 (
  pause
  exit /b 1
)
node start-local.mjs
if errorlevel 1 (
  pause
  exit /b 1
)
start "" "http://127.0.0.1:5273/"