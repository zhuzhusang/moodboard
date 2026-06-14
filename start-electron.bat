@echo off
echo 🎨 Aesthetic Moodboard - Electron Desktop App
echo.

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js version:
node --version
echo.

REM Check dependencies
if not exist "node_modules" (
    echo ⚙️  Installing root dependencies...
    call npm install
)

if not exist "frontend\node_modules" (
    echo ⚙️  Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

if not exist "backend\node_modules" (
    echo ⚙️  Installing backend dependencies...
    cd backend
    call npm install
    cd ..
)

REM Check Claude API Key configuration
set CONFIG_FILE=%USERPROFILE%\.aesthetic-moodboard\config.json
if not exist "%CONFIG_FILE%" (
    echo.
    echo ⚙️  First time setup - need to configure Claude API Key
    echo.
    node electron\configure.js
)

REM Start application
echo.
echo 🚀 Starting Aesthetic Moodboard...
echo.
call npm run electron:dev
