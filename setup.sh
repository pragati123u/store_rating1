#!/bin/bash

echo "Setting up Store Rating Application..."

# Check if PostgreSQL is running
if ! pg_isready -q; then
    echo "PostgreSQL is not running. Please start PostgreSQL first."
    exit 1
fi

# Install dependencies
echo "Installing dependencies..."
npm install
cd server && npm install
cd ../client && npm install
cd ..

# Create database (you may need to adjust the database name and user)
echo "Creating database..."
createdb store_rating_db 2>/dev/null || echo "Database might already exist"

# Initialize database schema
echo "Initializing database schema..."
cd server
npm run init-db
cd ..

echo "Setup complete!"
echo ""
echo "To start the application:"
echo "1. Make sure PostgreSQL is running"
echo "2. Update server/.env with your database credentials"
echo "3. Run: npm run dev"
echo ""
echo "The application will be available at:"
echo "- Frontend: http://localhost:3000"
echo "- Backend API: http://localhost:5000"
