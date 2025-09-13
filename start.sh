#!/bin/bash

# AI-Powered Evidence Bot Startup Script

echo "🚀 Starting AI-Powered Evidence Bot..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "📦 Installing dependencies..."

# Install frontend dependencies
echo "Installing frontend dependencies..."
npm install

# Install backend dependencies
echo "Installing backend dependencies..."
cd src/services
npm install
cd ../..

echo "✅ Dependencies installed successfully!"

# Check if .env file exists
if [ ! -f "src/services/.env" ]; then
    echo "⚠️  No .env file found. Creating template..."
    cat > src/services/.env << EOL
# GitHub API Configuration
GITHUB_TOKEN=your_github_personal_access_token_here

# Jira API Configuration
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@company.com
JIRA_API_TOKEN=your_jira_api_token_here

# Server Configuration
PORT=5000
NODE_ENV=development
EOL
    echo "📝 Created .env template. Please update with your API tokens."
fi

echo "🔧 Starting backend server..."
cd src/services
npm start &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

echo "🎨 Starting frontend..."
cd ../..
npm start &
FRONTEND_PID=$!

echo "✅ Application started successfully!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:5000"
echo ""
echo "📚 Documentation:"
echo "   - Setup Guide: SETUP.md"
echo "   - Demo Script: DEMO.md"
echo ""
echo "🛑 To stop the application, press Ctrl+C"

# Function to cleanup processes on exit
cleanup() {
    echo ""
    echo "🛑 Stopping application..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Application stopped."
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for processes
wait
