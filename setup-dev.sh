#!/bin/bash

echo "🚀 Setting up CrowdSolve development environment..."

# Create backend .env file
cat > backend/.env << EOF
# Database (SQLite for development)
DATABASE_URL="file:./dev.db"

# JWT Secrets
JWT_SECRET="your-super-secret-jwt-key-here-change-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here-change-in-production"

# Server
PORT=5000
NODE_ENV=development

# Frontend URL
FRONTEND_URL="http://localhost:3000"
EOF

echo "✅ Created backend/.env file"

# Generate Prisma client
echo "📦 Generating Prisma client..."
cd backend && npx prisma generate

# Create database and run migrations
echo "🗄️ Setting up database..."
npx prisma db push

# Seed the database
echo "🌱 Seeding database with sample data..."
npx prisma db seed

echo "✅ Database setup complete!"

# Go back to root
cd ..

echo "🎉 Setup complete! You can now run:"
echo "  npm run dev  # Start both frontend and backend"
echo ""
echo "The application will be available at:"
echo "  Frontend: http://localhost:3000"
echo "  Backend: http://localhost:5000"
echo "  API Docs: http://localhost:5000/api-docs"
