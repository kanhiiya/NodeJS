#!/usr/bin/env bash
set -e
echo "🚀 Setting up project..."
npm install
npx prisma generate
npm run build
docker-compose up -d
sleep 10
npx prisma migrate dev --name init
echo "✅ Setup complete! Run: npm run dev"
