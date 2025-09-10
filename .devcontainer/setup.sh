#!/bin/bash

# Setup script for GitHub Codespaces
echo "🚀 Setting up Superjoin Semantic Search in Codespaces..."

# Create .env file from example
echo "📄 Creating .env file with your API keys..."
cp .env.example .env

# Install dependencies for root
echo "📦 Installing root dependencies..."
npm install

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd apps/backend && npm install && cd ../..

# Install frontend dependencies  
echo "📦 Installing frontend dependencies..."
cd apps/ui && npm install && cd ../..

# Make sure Docker Compose is available
echo "🐳 Verifying Docker setup..."
docker --version
docker-compose --version

echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Run: docker-compose up --build"
echo "2. Open the 'Ports' tab and click 'Open in Browser' for port 3000"
echo "3. Your app will be running at the generated URL!"
echo ""
echo "🔧 All your API keys are already configured in .env"
echo "🌐 External access will be available via Codespaces URLs"