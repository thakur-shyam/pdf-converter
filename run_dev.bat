@echo off
title DocuCraft AI - PDF Automation Platform
echo ========================================================
echo   DocuCraft AI: Intelligent PDF Automation Platform
echo   Backend: FastAPI (Python) on port 8000
echo   Frontend: Next.js (Bun Runtime) on port 3000
echo ========================================================

start "DocuCraft Backend" cmd /k "cd /d %~dp0backend && python run.py"
start "DocuCraft Frontend" cmd /k "cd /d %~dp0frontend && bun run dev"

echo Both services launched!
echo Access frontend at: http://localhost:3000
echo Access backend docs at: http://localhost:8000/docs
