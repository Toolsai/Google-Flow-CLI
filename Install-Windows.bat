@echo off
setlocal EnableExtensions DisableDelayedExpansion
set "FLOW_ROOT=%~dp0"
set "FLOW_TEMP="
set "FLOW_RESULT=1"
echo Google Flow CLI - installing for this user, with Codex and Claude Code skills.
for %%N in (node.exe) do set "FLOW_NODE=%%~$PATH:N"
if not defined FLOW_NODE goto getnode
for %%N in ("%FLOW_NODE%") do if not exist "%%~dpNnode_modules\npm\bin\npm-cli.js" goto getnode
"%FLOW_NODE%" -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||a===22&&b>=13?0:1)" 2>nul
if errorlevel 1 goto getnode
"%FLOW_NODE%" "%FLOW_ROOT%program\install.mjs"
set "FLOW_RESULT=%errorlevel%"
goto finish

:getnode
set "FLOW_ARCH=%PROCESSOR_ARCHITECTURE%"
if defined PROCESSOR_ARCHITEW6432 set "FLOW_ARCH=%PROCESSOR_ARCHITEW6432%"
if /i "%FLOW_ARCH%"=="AMD64" goto x64
if /i "%FLOW_ARCH%"=="ARM64" goto arm64
echo This CPU requires a compatible Node.js 22.13+ with npm.
goto finish
:x64
set "FLOW_DIST=node-v24.19.0-win-x64"
set "FLOW_SHA=57f71ab3652e797d84acddc79c81cc9ff1c6ddb2a1974cdb83f00fee9bff4c73"
goto fetch
:arm64
set "FLOW_DIST=node-v24.19.0-win-arm64"
set "FLOW_SHA=8502f4a50b458d4cc38ed8f2001556c2cd239d464920f74017926ccb1e1c157f"
:fetch
echo Downloading and checking a private copy of Node.js from nodejs.org.
set "FLOW_NEW=%TEMP%\flow-runtime-%RANDOM%-%RANDOM%-%RANDOM%"
mkdir "%FLOW_NEW%" || goto finish
set "FLOW_TEMP=%FLOW_NEW%"
"%SystemRoot%\System32\curl.exe" --silent --show-error --proto "=https" --proto-redir "=https" --fail --location --retry 2 --max-time 240 --output "%FLOW_TEMP%\node.zip" "https://nodejs.org/dist/v24.19.0/%FLOW_DIST%.zip"
if errorlevel 1 goto finish
"%SystemRoot%\System32\certutil.exe" -hashfile "%FLOW_TEMP%\node.zip" SHA256 > "%FLOW_TEMP%\hash.txt"
if errorlevel 1 goto finish
"%SystemRoot%\System32\findstr.exe" /i /x /c:"%FLOW_SHA%" "%FLOW_TEMP%\hash.txt" >nul
if errorlevel 1 (
  echo Node.js SHA-256 check failed.
  goto finish
)
"%SystemRoot%\System32\tar.exe" -xf "%FLOW_TEMP%\node.zip" -C "%FLOW_TEMP%"
if errorlevel 1 goto finish
set "PATH=%FLOW_TEMP%\%FLOW_DIST%;%PATH%"
"%FLOW_TEMP%\%FLOW_DIST%\node.exe" "%FLOW_ROOT%program\install.mjs" --portable
set "FLOW_RESULT=%errorlevel%"

:finish
if defined FLOW_TEMP rmdir /s /q "%FLOW_TEMP%"
if not "%FLOW_RESULT%"=="0" echo Setup did not finish. Check network access, extract the full ZIP and try again.
if not "%FLOW_CLI_NONINTERACTIVE%"=="1" pause
exit /b %FLOW_RESULT%
