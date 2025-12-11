#!/bin/bash

# Navigate to the script's directory
cd "$(dirname "$0")"

echo "=================================================="
echo "   NEXUSCODE FRONTEND DEV SERVER (Local)"
echo "=================================================="
echo "Author: Antigravity"
echo "Purpose: Hot-reload development without Docker rebuilds"
echo ""

# 1. Fix Node.js v18+ OpenSSL error
export NODE_OPTIONS=--openssl-legacy-provider

# 2. Set Port to 8081 to avoid conflict with standard 8080
export PORT=8081

# 3. Set Proxy Target to Docker Backend (localhost:8000)
# This prevents the 'Referer' crash on API calls
export TARGET=http://localhost:8000

echo "Settings:"
echo "  -> NODE_OPTIONS: $NODE_OPTIONS"
echo "  -> PORT: $PORT"
echo "  -> API TARGET: $TARGET"
echo ""
echo "Starting Application..."
echo "You can access the UI at: http://localhost:8081"
echo "Press Ctrl+C to stop."
echo "=================================================="

# 4. Run the requested dev command
npm run dev
