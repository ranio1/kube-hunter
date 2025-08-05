#!/bin/bash

echo "🚀 Starting Kube-hunter UI Development Environment"
echo "================================================"

# Check if Docker is available
if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo "✅ Docker and Docker Compose found"
    echo "🐳 Starting with Docker Compose..."
    docker-compose up --build
else
    echo "⚠️  Docker not found, starting manually..."
    
    # Check if Python is available
    if ! command -v python3 &> /dev/null; then
        echo "❌ Python 3 is required but not installed."
        exit 1
    fi
    
    # Check if Node.js is available
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js is required but not installed."
        exit 1
    fi
    
    echo "📦 Installing Python dependencies..."
    pip install -r requirements.txt
    pip install -r api/requirements.txt
    
    echo "📦 Installing Node.js dependencies..."
    cd ui && npm install && cd ..
    
    echo "🔧 Starting Flask API..."
    cd api
    python app.py &
    API_PID=$!
    cd ..
    
    echo "🎨 Starting React UI..."
    cd ui
    npm start &
    UI_PID=$!
    cd ..
    
    echo "✅ Services started!"
    echo "🌐 Web UI: http://localhost:3000"
    echo "🔌 API: http://localhost:5000"
    echo ""
    echo "Press Ctrl+C to stop all services"
    
    # Wait for interrupt
    trap 'kill $API_PID $UI_PID; exit' INT
    wait
fi