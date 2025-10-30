# Government Scheme Portal

A comprehensive MEAN stack platform that aggregates central and state government schemes with advanced filter and search features for the public.

## Features

- 🏛️ **Comprehensive Scheme Database**: Aggregates both central and state government schemes
- 🔍 **Advanced Search**: Full-text search across scheme titles and descriptions
- 🎯 **Smart Filtering**: Filter by category, state, eligibility criteria, and scheme type
- 📱 **Responsive Design**: Mobile-first approach for accessibility
- ⚡ **Real-time Updates**: Live search and filtering without page reloads
- 📊 **Categorized View**: Organized display by scheme categories

## Tech Stack

- **Frontend**: Angular 15+ with TypeScript
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Styling**: Bootstrap 5 + Custom CSS
- **API**: RESTful API architecture

## Project Structure

```
government-scheme-portal/
├── backend/                 # Node.js + Express API
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── controllers/        # Business logic
│   ├── middleware/         # Custom middleware
│   ├── config/            # Configuration files
│   └── data/              # Sample data
├── frontend/               # Angular application
│   ├── src/
│   │   ├── app/           # Angular components
│   │   ├── services/      # API services
│   │   ├── models/        # TypeScript interfaces
│   │   └── assets/        # Static assets
│   └── dist/              # Build output
└── README.md
```

## Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (Community Edition)

### Step 1: Setup Backend
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start MongoDB service (Windows)
# Make sure MongoDB is installed and running on default port 27017

# Seed database with sample data (optional)
node data/seedData.js

# Start the server
npm start
```

The backend API will be available at: http://localhost:3000/api

### Step 2: Setup Frontend
```bash
# Navigate to frontend directory  
cd frontend

# Install dependencies (if using live-server for development)
npm install -g live-server

# Start the frontend (simple HTML/CSS/JS)
# Option 1: Using live-server
live-server --port=4200

# Option 2: Using Python (if Python is installed)
python -m http.server 4200

# Option 3: Using Node.js http-server
npx http-server . -p 4200 -o
```

The frontend will be available at: http://localhost:4200

### Access Application
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000/api
- **API Health Check**: http://localhost:3000/api/health

### Troubleshooting
- **MongoDB Connection Error**: Ensure MongoDB is running on port 27017
- **API Not Available**: Check if backend server is running on port 3000
- **CORS Issues**: Backend includes CORS middleware for frontend on port 4200

## API Endpoints

- `GET /api/schemes` - Get all schemes with optional filters
- `GET /api/schemes/:id` - Get specific scheme details
- `GET /api/schemes/search` - Search schemes by query
- `GET /api/categories` - Get all scheme categories
- `GET /api/states` - Get all states

## Project Information

**Project**: Government Scheme Portal  
**Technology Stack**: MEAN (MongoDB, Express.js, Angular, Node.js)

## License

This project is created for educational purposes.