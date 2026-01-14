@echo off
echo Setting up Document Categorization System...
echo =========================================

:: Check if Python is installed
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: Python is not installed or not in PATH.
    echo Please install Python 3.8 or later from https://www.python.org/downloads/
    pause
    exit /b 1
)

echo Creating Python virtual environment...
python -m venv venv
if %ERRORLEVEL% NEQ 0 (
    echo Failed to create virtual environment.
    pause
    exit /b 1
)

:: Activate the virtual environment and install requirements
echo Installing required packages...
call venv\Scripts\activate.bat && pip install --upgrade pip && pip install -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo Failed to install required packages.
    pause
    exit /b 1
)

echo.
echo =========================================
echo Setup completed successfully!
echo.
echo To start the application, run:
echo   1. venv\Scripts\activate.bat
echo   2. python app.py
echo.
echo Then open your browser and navigate to:
echo    http://localhost:5000
echo =========================================
pause
