#!/bin/bash

echo "Starting Document Categorization System..."
echo "========================================="

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Running setup..."
    chmod +x setup.sh
    ./setup.sh
    if [ $? -ne 0 ]; then
        echo "Setup failed. Please check the error messages above."
        exit 1
    fi
fi

echo "Starting the application..."
source venv/bin/activate
python app.py

if [ $? -ne 0 ]; then
    echo
    echo "Failed to start the application."
fi
