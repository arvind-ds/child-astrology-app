#!/bin/bash

# Child Astrology App - Quick Setup Script

set -e

echo "🌟 Child Development Astrology Platform Setup"
echo "============================================="
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

if ! command -v python3 &> /dev/null; then
    echo "❌ Python is not installed. Please install Python 3.11+ first."
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. Docker is recommended for running databases."
    echo "   You can continue without it, but you'll need to setup PostgreSQL and Redis manually."
fi

echo "✅ Prerequisites check passed"
echo ""

# Setup frontend
echo "📦 Setting up frontend..."
cd frontend

if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local from example..."
    cp .env.example .env.local
    echo "⚠️  Please edit frontend/.env.local and add your API keys"
fi

echo "📥 Installing frontend dependencies..."
npm install

echo "🗄️  Generating Prisma client..."
npx prisma generate

echo "✅ Frontend setup complete"
echo ""

# Setup backend
echo "🐍 Setting up Python backend..."
cd ../astro-service

if [ ! -f .env ]; then
    echo "📝 Creating .env from example..."
    cp .env.example .env
fi

echo "📥 Installing Python dependencies..."
pip install -r requirements.txt

echo "✅ Backend setup complete"
echo ""

# Docker setup
cd ..
if command -v docker &> /dev/null; then
    echo "🐳 Docker detected. You can run services with:"
    echo "   docker-compose up"
    echo ""
fi

echo "🎉 Setup complete!"
echo ""
echo "📚 Next steps:"
echo "1. Edit frontend/.env.local with your API keys:"
echo "   - ANTHROPIC_API_KEY (get from https://console.anthropic.com/)"
echo "   - CLERK keys (get from https://clerk.com/)"
echo ""
echo "2. Start the services:"
echo "   Option A - With Docker:"
echo "   $ docker-compose up"
echo ""
echo "   Option B - Manual:"
echo "   Terminal 1: cd astro-service && uvicorn main:app --reload"
echo "   Terminal 2: cd frontend && npm run dev"
echo ""
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "4. For deployment instructions, see docs/DEPLOYMENT.md"
echo ""
echo "Happy building! 🚀"
