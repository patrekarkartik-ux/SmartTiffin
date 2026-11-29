$ErrorActionPreference = "Stop"

Write-Host "Installing frontend dependencies..." -ForegroundColor Green
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed. Check your internet connection and try again." }

Write-Host "Starting SmartTiffin frontend..." -ForegroundColor Green
npm run dev
