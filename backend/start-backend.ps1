# ====================================================================
# LocalMart Backend Automatic Launcher (Spring Boot 3 + Java 17 + H2)
# ====================================================================

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "       Starting LocalMart E-Commerce Backend              " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Configure Java 17 PATH
$javaInstallPath = "C:\Program Files\Eclipse Adoptium\jdk-17.0.21.9-hotspot"
if (Test-Path $javaInstallPath) {
    $env:JAVA_HOME = $javaInstallPath
    $env:PATH = "$javaInstallPath\bin;" + $env:PATH
    Write-Host "[OK] Using Java 17 at: $javaInstallPath" -ForegroundColor Green
} else {
    Write-Host "[WARN] Specific Java 17 folder not found, checking system PATH..." -ForegroundColor Yellow
}

# Verify java works
try {
    $javaVer = java -version 2>&1 | Out-String
    Write-Host "[OK] Java runtime active: $($javaVer.Split([Environment]::NewLine)[0])" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Java is not installed or not working. Please run: winget install EclipseAdoptium.Temurin.17.JDK" -ForegroundColor Red
    exit 1
}

# 2. Check for Maven (System or Local Portable)
$mvnCmd = "mvn"
$localMavenDir = Join-Path $PSScriptRoot "maven"
$localMavenBin = Join-Path $localMavenDir "apache-maven-3.9.6\bin"

if (Get-Command mvn -ErrorAction SilentlyContinue) {
    Write-Host "[OK] Found system Maven on PATH." -ForegroundColor Green
} elseif (Test-Path "$localMavenBin\mvn.cmd") {
    $env:PATH = "$localMavenBin;" + $env:PATH
    Write-Host "[OK] Using portable Maven at: $localMavenBin" -ForegroundColor Green
} else {
    Write-Host "Maven not detected on system. Downloading portable Apache Maven 3.9.6 (one-time setup)..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Force -Path $localMavenDir | Out-Null
    $zipPath = Join-Path $localMavenDir "maven.zip"
    
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Write-Host "Downloading Maven archive..." -ForegroundColor Gray
    Invoke-WebRequest -Uri "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.zip" -OutFile $zipPath
    
    Write-Host "Extracting Maven..." -ForegroundColor Gray
    Expand-Archive -Path $zipPath -DestinationPath $localMavenDir -Force
    Remove-Item $zipPath -Force
    
    $env:PATH = "$localMavenBin;" + $env:PATH
    Write-Host "[OK] Portable Maven configured successfully!" -ForegroundColor Green
}

# 3. Launch Spring Boot with Zero-Setup H2 Profile
Write-Host ""
Write-Host "Booting Spring Boot 3 on http://localhost:8080..." -ForegroundColor Cyan
Write-Host "Profiles active: h2 (Embedded In-Memory Database with Pre-Seeded Shops)" -ForegroundColor Gray
Write-Host "Press Ctrl+C at any time to stop the server." -ForegroundColor Gray
Write-Host "----------------------------------------------------------" -ForegroundColor DarkGray

Set-Location $PSScriptRoot
mvn clean spring-boot:run
