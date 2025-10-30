#!/bin/bash

echo "🏛️ Government Scheme Portal Setup"
echo "==========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if MongoDB is running
if ! nc -z localhost 27017 2>/dev/null; then
    echo "⚠️  MongoDB is not running on port 27017"
    echo "Please start MongoDB service before continuing"
    echo ""
    echo "Windows: Run 'mongod' in command prompt"
    echo "macOS: brew services start mongodb-community"
    echo "Linux: sudo systemctl start mongod"
    echo ""
    read -p "Press Enter once MongoDB is running..."
fi

echo "✅ MongoDB is running"

# Setup Backend
echo ""
echo "📦 Setting up Backend..."
cd backend
npm install
echo "✅ Backend dependencies installed"

# Seed database
echo ""
echo "🌱 Seeding database with sample data..."
node data/seedData.js
echo "✅ Database seeded successfully"

# Setup Frontend
echo ""
echo "🎨 Setting up Frontend..."
cd ../frontend

# Check if live-server is available globally, if not install locally
if ! command -v live-server &> /dev/null; then
    echo "📦 Installing live-server locally..."
    npm install
else
    echo "✅ live-server is already available"
fi

echo ""
echo "🎉 Setup Complete!"
echo ""
echo "To start the application:"
echo ""
echo "1. Start Backend (in backend directory):"
echo "   npm start"
echo ""
echo "2. Start Frontend (in frontend directory):"
echo "   npm start"
echo "   OR"
echo "   live-server --port=4200"
echo ""
echo "3. Open http://localhost:4200 in your browser"
echo ""
echo "API will be available at http://localhost:3000/api"