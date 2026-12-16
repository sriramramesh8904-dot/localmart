@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    https://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.
@REM ----------------------------------------------------------------------------

@REM ----------------------------------------------------------------------------
@REM Maven Start Up Batch script
@REM ----------------------------------------------------------------------------

@IF "%DEBUG%" == "" @ECHO OFF
@REM set %ENABLE_DELAYED_EXPANSION% to on if you need it
IF "%OS%"=="Windows_NT" SETLOCAL enableextensions

SET ERROR_CODE=0

@REM To isolate internal variables from possible environment collisions, use a specified prefix.
SET MAVEN_PROJECTBASEDIR=%~dp0
SET MAVEN_WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar

@REM Check if JAVA_HOME or java is on PATH
IF NOT "%JAVA_HOME%"=="" (
  IF EXIST "%JAVA_HOME%\bin\java.exe" (
    SET "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
    GOTO OkJava
  )
)

SET "JAVA_EXE=java.exe"
%JAVA_EXE% -version >NUL 2>&1
IF %ERRORLEVEL% EQU 0 GOTO OkJava

ECHO.
ECHO ERROR: JAVA_HOME is not set and no 'java' command could be found in your PATH.
ECHO Please install Java 17+ (e.g. from https://adoptium.net) and set JAVA_HOME.
ECHO.
GOTO error

:OkJava
@REM Check if Maven is already downloaded locally or download it
SET MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.9.6
IF EXIST "%MAVEN_HOME%\bin\mvn.cmd" (
  GOTO RunMaven
)

ECHO Downloading Apache Maven 3.9.6 for local execution...
powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $dest = '%USERPROFILE%\.m2\wrapper\dists'; New-Item -ItemType Directory -Force -Path $dest | Out-Null; $zip = Join-Path $dest 'apache-maven-3.9.6-bin.zip'; Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.zip' -OutFile $zip; Expand-Archive -Path $zip -DestinationPath $dest -Force; Remove-Item $zip -Force"

:RunMaven
IF EXIST "%MAVEN_HOME%\apache-maven-3.9.6\bin\mvn.cmd" (
  SET "MAVEN_EXEC=%MAVEN_HOME%\apache-maven-3.9.6\bin\mvn.cmd"
) ELSE IF EXIST "%MAVEN_HOME%\bin\mvn.cmd" (
  SET "MAVEN_EXEC=%MAVEN_HOME%\bin\mvn.cmd"
) ELSE (
  ECHO Maven download failed or could not be located.
  GOTO error
)

CALL "%MAVEN_EXEC%" %*
GOTO end

:error
SET ERROR_CODE=1

:end
@REM End local scope for the variables with windows NT shell
IF "%OS%"=="Windows_NT" ENDLOCAL

@REM Optional code to exit the shell with an error code
IF "%MAVEN_SKIP_RC%"=="" EXIT /B %ERROR_CODE%
