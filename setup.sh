#!/bin/bash

echo "Setting up Document Categorization System..."
echo "========================================="

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed. Please install Python 3.8 or later from https://www.python.org/downloads/"
    exit 1
fi

# Check Python version
PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
if [[ "$(printf '%s\n' "3.8" "$PYTHON_VERSION" | sort -V | head -n1)" != "3.8" ]]; then
    echo "Error: Python 3.8 or later is required. Found Python $PYTHON_VERSION"
    exit 1
fi

echo "Creating Python virtual environment..."
python3 -m venv venv
if [ $? -ne 0 ]; then
    echo "Failed to create virtual environment."
    exit 1
fi

echo "Installing required packages..."
source venv/bin/activate && \
pip install --upgrade pip && \
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "Failed to install required packages."
    exit 1
fi

echo
echo "========================================="
echo "Setup completed successfully!"
echo
if [[ "$SHELL" == *"zsh"* ]]; then
    echo "To start the application, run:"
    echo "   1. source venv/bin/activate"
    echo "   2. python app.py"
else
    echo "To start the application, run:"
    echo "   .\venv\Scripts\activate"
    echo "   python app.py"
fi
echo
echo "Then open your browser and navigate to:"
echo "   http://localhost:5000"
echo "========================================="
