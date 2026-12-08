@echo off
start "BizStarter API" /d "%~dp0server" cmd /k npm run dev
start "BizStarter Web" /d "%~dp0client" cmd /k npm run dev
echo API:  http://localhost:4000/api/v1/health
echo Web:  http://localhost:5173
