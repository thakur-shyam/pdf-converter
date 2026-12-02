# Stop DocuCraft AI servers
Write-Host "Stopping servers on port 8501 (Streamlit), 3000 (Next.js), and 8000 (FastAPI)..." -ForegroundColor Yellow

$ports = @(8501, 3000, 8000)
foreach ($port in $ports) {
    $conns = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($conns) {
        $pids = $conns.OwningProcess | Select-Object -Unique
        foreach ($p in $pids) {
            Stop-Process -Id $p -Force -ErrorAction SilentlyContinue
            Write-Host "Killed process $p on port $port" -ForegroundColor Green
        }
    }
}

Write-Host "All DocuCraft AI servers have been stopped!" -ForegroundColor Green
