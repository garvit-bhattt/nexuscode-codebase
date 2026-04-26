#!/bin/bash
set -e

echo "🔧 This script will restart Docker Desktop to clear phantom containers"
echo "⚠️  All running containers will be stopped"
echo ""
read -p "Continue? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

echo "🛑 Stopping Docker Desktop..."
osascript -e 'quit app "Docker"'

echo "⏳ Waiting for Docker to shut down..."
sleep 10

echo "🚀 Starting Docker Desktop..."
open -a Docker

echo "⏳ Waiting for Docker to start (this may take 30-60 seconds)..."
MAX_WAIT=60
COUNT=0
until docker ps > /dev/null 2>&1; do
    COUNT=$((COUNT+1))
    if [ $COUNT -ge $MAX_WAIT ]; then
        echo "❌ Docker failed to start after $MAX_WAIT seconds"
        exit 1
    fi
    sleep 2
    echo "   ...waiting ($COUNT/$MAX_WAIT)"
done

echo "✅ Docker is ready!"
echo ""
echo "🔍 Checking for phantom containers..."
docker ps -a

echo ""
echo "🎯 Now you can run: ./startup.sh"
