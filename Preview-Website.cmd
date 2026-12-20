@echo off
setlocal
cd /d "%~dp0website" || exit /b 1
title Ladies and Gentlemen - Website preview
if not exist "node_modules\vite\bin\vite.js" goto missing
if not exist "dist\index.html" goto missing
echo Opening the website on this PC. Close this window to stop the preview.
echo Guest saves stay in this browser. Use Export JSON to keep your work.
echo Signing in uses the normal online account service.
node node_modules\vite\bin\vite.js preview --host 127.0.0.1 --port 4275 --strictPort --open /ladies-and-gentlemen/
if errorlevel 1 pause
exit /b
:missing
echo Build the website first. See documentation\Installation.md under Portal development.
pause
exit /b 1
