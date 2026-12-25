@echo off
setlocal
set ELECTRON_RUN_AS_NODE=1
if exist "%APPDATA%\Antigravity\bin\agy-node.cmd" (
  call "%APPDATA%\Antigravity\bin\agy-node.cmd" %*
  exit /b %ERRORLEVEL%
)
if exist "%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe" (
  "%LOCALAPPDATA%\Programs\antigravity\Antigravity.exe" %*
  exit /b %ERRORLEVEL%
)
node %*
