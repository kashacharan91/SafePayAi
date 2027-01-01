# SafePay AI - One-Command Local Launcher (Windows PowerShell)
# Usage: .\start-all.ps1

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$PSExe = "C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe"
if (-not (Test-Path $PSExe)) {
    $PSExe = (Get-Process -Id $PID).Path
}

Write-Host "=== SafePay AI Local Launcher ===" -ForegroundColor Cyan

# 0. Ensure uploaded scam-awareness illustrations are copied into frontend\public\images\
if ((Test-Path "$Root\copy-images.ps1") -and (-not (Test-Path "$Root\frontend\public\images\scam-police-video.png"))) {
    & "$Root\copy-images.ps1"
}

# 1. Ensure environment files exist
if (-not (Test-Path "$Root\ml-service\.env")) {
    Copy-Item "$Root\ml-service\.env.example" "$Root\ml-service\.env"
    Write-Host "Created ml-service\.env" -ForegroundColor Green
}
if (-not (Test-Path "$Root\backend\.env")) {
    Copy-Item "$Root\backend\.env.example" "$Root\backend\.env"
    Write-Host "Created backend\.env (local demo mode active by default)" -ForegroundColor Green
}
if (-not (Test-Path "$Root\frontend\.env.local")) {
    Copy-Item "$Root\frontend\.env.local.example" "$Root\frontend\.env.local"
    Write-Host "Created frontend\.env.local" -ForegroundColor Green
}

# 2. Launch Python ML Service (Port 8000)
Write-Host "Starting Python ML Service on http://localhost:8000 ..." -ForegroundColor Yellow
Start-Process $PSExe -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$Root\ml-service'; " +
    "if (-not (Test-Path '.venv')) { python -m venv .venv }; " +
    ".\.venv\Scripts\Activate.ps1; " +
    "pip install -q -r requirements.txt; " +
    "python train_model.py; " +
    "python app.py"
)

# 3. Launch Express Backend API (Port 5000)
Write-Host "Starting Express Backend on http://localhost:5000 ..." -ForegroundColor Yellow
Start-Process $PSExe -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$Root\backend'; " +
    "if (-not (Test-Path 'node_modules')) { npm install }; " +
    "npm run dev"
)

# 4. Launch Next.js Frontend (Port 3000)
Write-Host "Starting Next.js Frontend on http://localhost:3000 ..." -ForegroundColor Yellow
Start-Process $PSExe -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$Root\frontend'; " +
    "if (-not (Test-Path 'node_modules')) { npm install }; " +
    "npm run dev"
)

Write-Host ""
Write-Host "All 3 SafePay AI services are starting in separate windows!" -ForegroundColor Green
Write-Host "  Frontend:   http://localhost:3000"
Write-Host "  Backend:    http://localhost:5000/api/health"
Write-Host "  ML Service: http://localhost:8000/health"
Write-Host "  Demo Login: demo@safepay.ai / SafePay@2026"
