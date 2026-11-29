$ErrorActionPreference = "Stop"

Write-Host "SmartTiffin Backend Setup" -ForegroundColor Green
$username = Read-Host "MySQL username [root]"
if ([string]::IsNullOrWhiteSpace($username)) { $username = "root" }
$securePassword = Read-Host "Enter MySQL password (input is hidden)" -AsSecureString
$env:DB_USERNAME = $username
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password

Write-Host "Starting Spring Boot on http://localhost:8080 ..." -ForegroundColor Green
mvn spring-boot:run
