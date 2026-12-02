# PowerShell launcher for DocuCraft AI
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  DocuCraft AI: Intelligent PDF Automation Platform" -ForegroundColor Cyan
Write-Host "  Backend: FastAPI (Python) on port 8000" -ForegroundColor Yellow
Write-Host "  Frontend: Next.js (Bun Runtime) on port 3000" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan

$root = $PSScriptRoot

# Start backend in a new process
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; python run.py"

# Start frontend in a new process
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; & '$HOME\.bun\bin\bun.exe' run dev"

Write-Host "Services started! Frontend: http://localhost:3000 | Backend: http://localhost:8000" -ForegroundColor Green
