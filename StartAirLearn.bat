
@echo off
title AirLearn AI Pro Launcher
color 0A

cd /d "%~dp0"

echo ==========================================
echo          AIRLEARN AI PRO
echo        Intelligent Learning System
echo ==========================================

if not exist "venv\Scripts\python.exe" (
    echo Virtual environment not found.
    pause
    exit /b 1
)

echo Starting Ollama AI...

start "AirLearn Ollama" cmd /k "ollama run qwen2.5:0.5b"

timeout /t 5 /nobreak >nul

echo Starting FastAPI Backend...

start "AirLearn Backend" cmd /k "venv\Scripts\python.exe -m uvicorn backend.api:app --host 127.0.0.1 --port 8000"

timeout /t 5 /nobreak >nul

echo Starting React Frontend...

start "AirLearn Frontend" /D "%~dp0frontend" cmd /k "npm run dev -- --host 127.0.0.1 --port 5173 --strictPort"

timeout /t 8 /nobreak >nul

echo Opening AirLearn AI Pro...

start "" "http://127.0.0.1:5173/"

echo ==========================================
echo Startup commands completed.
echo Check service terminals for any errors.
echo ==========================================

timeout /t 5 /nobreak >nul

exit
