@echo off
TITLE AgriScope Platform Launcher
COLOR 0A

echo ===============================================================================
echo                AGRISCOPE & CROPAI PLATFORM LAUNCHER
echo          Precision Agriculture, Remote Sensing & Crop Classification
echo ===============================================================================
echo.

:: Detect root directory
set "CURRENT_DIR=%~dp0"
if exist "%CURRENT_DIR%agriscope" (
    cd /d "%CURRENT_DIR%agriscope"
    set "ROOT_DIR=%CURRENT_DIR%agriscope"
) else (
    cd /d "%CURRENT_DIR%"
    set "ROOT_DIR=%CURRENT_DIR%"
)

:: Strip trailing backslash if present
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"

echo [1/4] Setting up Python and Node.js environment paths...
set "PYTHONPATH=%ROOT_DIR%;%ROOT_DIR%\backend;%ROOT_DIR%\ml"

echo [2/4] Clearing conflicting local ports (8000, 8001, 5173)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 " 2^>nul') do (
    if not "%%a"=="" taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8001 " 2^>nul') do (
    if not "%%a"=="" taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173 " 2^>nul') do (
    if not "%%a"=="" taskkill /F /PID %%a >nul 2>&1
)

echo [3/4] Launching microservices...

:: 1. Launch ML Microservice on port 8001
echo       - Starting AgriScope ML Microservice on http://127.0.0.1:8001 ...
start "AgriScope ML Service [8001]" cmd /k "cd /d "%ROOT_DIR%" && set PYTHONPATH=%ROOT_DIR%;%ROOT_DIR%\ml && python -m uvicorn ml.service.main:app --host 127.0.0.1 --port 8001"

:: 2. Launch FastAPI Backend Gateway on port 8000
echo       - Starting AgriScope Backend API Gateway on http://127.0.0.1:8000 ...
start "AgriScope Backend API [8000]" cmd /k "cd /d "%ROOT_DIR%\backend" && set PYTHONPATH=%ROOT_DIR%\backend;%ROOT_DIR% && python -m uvicorn app.main:create_app --factory --host 127.0.0.1 --port 8000 --reload"

:: 3. Launch React Vite Frontend on port 5173
echo       - Starting AgriScope Frontend Web Application on http://localhost:5173 ...
start "AgriScope Frontend UI [5173]" cmd /k "cd /d "%ROOT_DIR%\frontend" && npm run dev"

echo.
echo [4/4] Waiting 5 seconds for services to warm up...
ping -n 5 127.0.0.1 >nul

echo.
echo ===============================================================================
echo                       ALL SERVICES RUNNING SUCCESSFULLY!
echo ===============================================================================
echo   * Frontend Web UI:      http://localhost:5173
echo   * Backend REST API:     http://127.0.0.1:8000
echo   * Interactive Swagger:  http://127.0.0.1:8000/docs
echo   * ML Microservice:      http://127.0.0.1:8001
echo   * CropAI Model:         9-Layer Custom CNN (Rice, Wheat, Pulses, Bajra, Jowar, Sugarcane)
echo ===============================================================================
echo.
echo Opening AgriScope in your default web browser...
start http://localhost:5173

echo.
echo Note: Keep the spawned console windows open while running the application.
echo To stop all services, you can simply close those terminal windows.
echo.
pause
