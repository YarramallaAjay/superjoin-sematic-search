#!/bin/bash

# Quick setup script for GitHub Codespaces
echo "🚀 Setting up Superjoin Semantic Search..."

# Create .env file with your actual API keys
echo "📄 Creating .env file with your API keys..."
cat > .env << 'EOF'
# Database
MONGO_DB_URL=mongodb+srv://ajay_db_owner:Mongo_SpaaS@cluster0.eedbshd.mongodb.net/SpaaS
MONGODB_URI=mongodb+srv://ajay_db_owner:Mongo_SpaaS@cluster0.eedbshd.mongodb.net/SpaaS

# Supabase
SUPABASE_URL=https://nlzrbiizpgplukaauvgx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5senJiaWl6cGdwbHVrYWF1dmd4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzMzNjE3NCwiZXhwIjoyMDcyOTEyMTc0fQ.jbMTzJCKca1jfy6kmzDe3Wg5aXT9WQO3ai7kfSRrISU
NEXT_PUBLIC_SUPABASE_URL=https://nlzrbiizpgplukaauvgx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5senJiaWl6cGdwbHVrYWF1dmd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMzYxNzQsImV4cCI6MjA3MjkxMjE3NH0.TBS7jy_v878vzXWYnyjE192TGAM4SdcVdXukcPMTNsc

# AI APIs
GOOGLE_API_KEY=AIzaSyBcAwm2APnl4vWQw6ro8LiXtPbnCJsUmkI
HUGGINGFACE_API_KEY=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
DEEPSEEK_API_KEY=sk-306a2c692bca4cd4b5921b41a4a1d961

# Local Development
NODE_ENV=development
BACKEND_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3001

# Docker Services
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=

# Server Ports
PORT=3001
WORKER_PORT=3003
EOF

echo "✅ Environment file created!"
echo ""
echo "🚀 Now run: docker-compose up --build"
echo "🌐 Then check the 'Ports' tab and open port 3000 in browser"
echo ""
echo "🎯 Your complete app will be running in the cloud!"