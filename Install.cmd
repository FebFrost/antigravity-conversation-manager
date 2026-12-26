@echo off
setlocal
chcp 65001 >nul
pushd "%~dp0"
node patch.cjs build && node patch.cjs install
if errorlevel 1 (echo Installation failed. See details above.) else (echo Installed. Start Antigravity normally.)
popd
pause
