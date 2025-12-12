#!/bin/bash
echo "=================================================="
echo "   NEXUSCODE FRONTEND DEV SERVER (Local)"
echo "=================================================="

# Navigate to Frontend Directory
cd OnlineJudgeFE || { echo "Frontend directory not found!"; exit 1; }

# Set Environment Variables
export NODE_OPTIONS=--openssl-legacy-provider
export PORT=8081

echo "Starting Application on Port $PORT..."
echo "Access at: http://localhost:$PORT"

# Run Dev Server
npm run dev
