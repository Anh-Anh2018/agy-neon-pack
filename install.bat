@echo off
chcp 65001 >nul
echo ====================================================
echo   OBSIDIAN PRISM PRO PACK - CAI DAT TU DONG
echo ====================================================
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
echo.
pause
