@echo off
echo Starting Document Categorization System...
echo =========================================

:: Check if virtual environment exists
if not exist "venv\Scripts\python.exe" (
    echo Virtual environment not found. Running setup...
    call setup.bat
    if %ERRORLEVEL% NEQ 0 (
        echo Setup failed. Please check the error messages above.
        pause
        exit /b 1
    )
)

:: Activate the virtual environment and run the app
echo Starting the application...
call venv\Scripts\activate.bat && python app.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Failed to start the application.
    pause
)
