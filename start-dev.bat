@echo off
echo Starting File Manager Development Environment
echo ============================================
echo.

REM Check if Go is installed
go version >nul 2>&1
if %errorlevel% equ 0 (
    echo Go detected - using full backend
    echo Installing Go dependencies...
    cd backend
    go mod tidy
    if %errorlevel% neq 0 (
        echo Failed to install Go dependencies
        pause
        exit /b 1
    )
    cd ..
    echo Starting Go backend and Electron...
    start /b cmd /c "cd backend && go run main.go"
    timeout /t 3 /nobreak >nul
    npm run dev:frontend-win
) else (
    echo Go not found - using Node.js mock backend
    echo Install Go 1.21+ for full functionality: https://golang.org/dl/
    echo.
    echo Starting mock backend and Electron...
    start /b cmd /c "node mock-backend/server.js"
    timeout /t 3 /nobreak >nul
    npm run dev:frontend-win
)