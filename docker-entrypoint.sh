#!/bin/sh
set -e

echo "🐳 Starting CTF Crypto Lab..."

# Check if database exists and is accessible
if [ ! -f "/app/prisma/dev.db" ]; then
    echo "📊 Database not found, initializing..."
    npx prisma db push
    npx prisma db seed
    echo "✅ Database initialized with seed data"
else
    echo "📊 Database found, checking migrations..."
    npx prisma db push
fi

echo "🚀 Starting Next.js application..."
exec node server.js
