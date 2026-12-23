@echo off
cd /d "%~dp0"
set "PATH=%CD%\.runtime;%PATH%"
node node_modules\vite\bin\vite.js --host 127.0.0.1
pause
