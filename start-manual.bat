@echo off
echo ==================================================
echo File Manager - Manual Setup Instructions
echo ==================================================
echo.
echo You need to run these commands in 3 separate terminals:
echo.
echo TERMINAL 1 - Backend:
echo   cd backend
echo   go mod tidy
echo   go run main.go
echo   (OR use mock backend: node mock-backend/server.js)
echo.
echo TERMINAL 2 - Vite Dev Server:
echo   npm run dev:vite-only
echo.
echo TERMINAL 3 - Electron (wait for Vite to start first):
echo   electron .
echo.
echo ==================================================
echo Press any key to start Terminal 1 (Backend)...
pause >nul

REM Check if Go is available
go version >nul 2>&1
if %errorlevel% equ 0 (
    echo Starting Go backend...
    cd backend
    go mod tidy
    go run main.go
) else (
    echo Go not found - starting mock backend...
    node mock-backend/server.js
)