@echo off
title LocalMart Backend (Spring Boot 3 + H2)
echo ==========================================================
echo        Starting LocalMart E-Commerce Backend
echo ==========================================================
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.21.9-hotspot"
set "PATH=%JAVA_HOME%\bin;%~dp0maven\apache-maven-3.9.6\bin;%PATH%"

cd /d "%~dp0"
echo Using Java:
"%JAVA_HOME%\bin\java.exe" -version
echo.
echo Launching Spring Boot with Embedded H2 Database on port 8080...
call "%~dp0maven\apache-maven-3.9.6\bin\mvn.cmd" clean spring-boot:run
pause
