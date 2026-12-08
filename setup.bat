@echo off
setlocal
echo === BizStarter setup (XAMPP MySQL) ===
where node >nul 2>nul || (echo Node.js 20 or newer is required: https://nodejs.org & exit /b 1)
echo.
echo 1) Open the XAMPP Control Panel and START "MySQL" (Apache is not needed).
echo 2) Then press any key here.
pause >nul
cd /d "%~dp0server"
if not exist .env copy .env.example .env >nul
call npm install || goto :fail
call npx prisma migrate dev --name init || goto :fail
call npm run seed || goto :fail
cd /d "%~dp0client"
if not exist .env copy .env.example .env >nul
call npm install || goto :fail
cd /d "%~dp0server"
call npm run doctor
echo.
echo Setup finished. Next: double-click start.bat, then run "npm run smoke" in the server folder.
exit /b 0
:fail
echo.
echo Setup stopped because of an error (see above). Run "npm run doctor" in the server folder, or read docs\xampp-setup.md
exit /b 1
