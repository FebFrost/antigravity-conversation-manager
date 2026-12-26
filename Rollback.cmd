@echo off
setlocal
chcp 65001 >nul
pushd "%~dp0"
node patch.cjs rollback
if errorlevel 1 (echo Rollback failed. See details above.) else (echo Restored. Start Antigravity normally.)
popd
pause
