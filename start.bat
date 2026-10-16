@echo off
title Hack The World CTF Platform
color 06
echo ========================================================
echo   [+] HACK THE WORLD - CTF ARENA & CRM PLATFORM
echo   [+] Inspired by Hack The Box
echo ========================================================
echo.
echo [*] Brauzerda http://localhost:3000 ochilmoqda...
start http://localhost:3000
echo [*] Server ishga tushirildi...
echo [*] Serverni to'xtatish uchun: CTRL + C
echo.
node server.js
pause
