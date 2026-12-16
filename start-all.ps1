# Launch Backend in new window
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "$PSScriptRoot\backend\start-backend.ps1"

# Launch Frontend in new window
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "$PSScriptRoot\frontend\start-frontend.ps1"

Write-Host "LocalMart Backend and Frontend launched in dedicated windows!" -ForegroundColor Green
Write-Host "Backend API:  http://localhost:8080" -ForegroundColor Cyan
Write-Host "Frontend App: http://localhost:5173" -ForegroundColor Cyan
