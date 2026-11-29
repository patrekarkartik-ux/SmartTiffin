@echo off
setlocal
set "WRAPPER_DIR=%~dp0.mvn\wrapper"
set "MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.9.9"
if exist "%MAVEN_HOME%\bin\mvn.cmd" goto runmaven
if exist "%MAVEN_HOME%\apache-maven-3.9.9\bin\mvn.cmd" (
  set "MAVEN_HOME=%MAVEN_HOME%\apache-maven-3.9.9"
  goto runmaven
)
where mvn >nul 2>nul
if %ERRORLEVEL%==0 (
  mvn %*
  exit /b %ERRORLEVEL%
)
echo Maven 3.9.9 is not installed. Downloading Maven Wrapper distribution...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $url='https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip'; $base=Join-Path $env:USERPROFILE '.m2\wrapper\dists\apache-maven-3.9.9'; New-Item -ItemType Directory -Force -Path $base | Out-Null; $zip=Join-Path $base 'maven.zip'; Invoke-WebRequest -Uri $url -OutFile $zip; Expand-Archive -Path $zip -DestinationPath $base -Force; Remove-Item $zip;"
if errorlevel 1 (
  echo Maven download failed. Install Maven or check your internet connection, then run this command again.
  exit /b 1
)
set "MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.9.9\apache-maven-3.9.9"
:runmaven
call "%MAVEN_HOME%\bin\mvn.cmd" %*
exit /b %ERRORLEVEL%
