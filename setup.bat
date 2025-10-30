@echo off
echo 🏛️ Government Scheme Portal Setup
echo ===========================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v16+ first.
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

REM Check if MongoDB is running (basic check)
echo.
echo ⚠️  Please ensure MongoDB is running on port 27017
echo.
echo To start MongoDB on Windows:
echo 1. Open Command Prompt as Administrator
echo 2. Run: net start MongoDB
echo    OR
echo 3. Run: mongod
echo.
pause

REM Setup Backend
echo.
echo 📦 Setting up Backend...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed

REM Seed database
echo.
echo 🌱 Seeding database with sample data...
node data/seedData.js
if %errorlevel% neq 0 (
    echo ⚠️  Database seeding failed - make sure MongoDB is running
) else (
    echo ✅ Database seeded successfully
)

REM Setup Frontend
echo.
echo 🎨 Setting up Frontend...
cd ..\frontend
call npm install
echo ✅ Frontend setup complete

echo.
echo 🎉 Setup Complete!
echo.
echo To start the application:
echo.
echo 1. Start Backend (in backend directory):
echo    npm start
echo.
echo 2. Start Frontend (in frontend directory):
echo    npm start
echo.
echo 3. Open http://localhost:4200 in your browser
echo.
echo API will be available at http://localhost:3000/api
echo.
pause