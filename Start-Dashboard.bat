@echo off
chcp 65001 >nul
echo Dang khoi chay Mini Dashboard tai http://127.0.0.1:4791 ...
start "" http://127.0.0.1:4791
node "%~dp0dashboard\server.mjs"
