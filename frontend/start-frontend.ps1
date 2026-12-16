# ====================================================================
# LocalMart Frontend Launcher (React 18 + Vite + Tailwind CSS)
# ====================================================================

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "       Starting LocalMart React Frontend (Vite)           " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Configure Node.js PATH
$nodeInstallPath = "C:\Program Files\nodejs"
if (Test-Path $nodeInstallPath) {
    $env:PATH = "$nodeInstallPath;" + $env:PATH
    Write-Host "[OK] Using Node.js at: $nodeInstallPath" -ForegroundColor Green
}

# Verify Node.js and npm
try {
    $nodeVer = node -v 2>&1
    Write-Host "[OK] Node.js version: $nodeVer" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js is not detected. Please verify C:\Program Files\nodejs exists." -ForegroundColor Red
    exit 1
}

Set-Location $PSScriptRoot

# 2. Install dependencies if node_modules is missing
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies (npm.cmd install)..." -ForegroundColor Yellow
    npm.cmd install
}

# 3. Start Vite dev server
Write-Host ""
Write-Host "Launching Vite development server on http://localhost:5173..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C at any time to stop the server." -ForegroundColor Gray
Write-Host "----------------------------------------------------------" -ForegroundColor DarkGray

npm.cmd run dev
