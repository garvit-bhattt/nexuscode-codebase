#!/bin/bash
# OnlineJudge Startup Script
# Run this to start all services and verify health

set -e

echo "🚀 Starting OnlineJudge System..."

## Frontend build handled inside Docker; ensure local dist exists for nginx mount
echo "🎨 Ensuring frontend dist is up to date via Docker build..."

# Stop any running stack first to avoid mount conflicts
docker compose down --remove-orphans 2>/dev/null || true

# Build nginx image (which builds OnlineJudgeFE inside the builder stage)
echo "🔨 Building oj-nginx (includes FE build)"
docker compose build --no-cache oj-nginx

# Export built dist from image to local mount path
echo "📦 Exporting built dist from image to local folder..."
mkdir -p OnlineJudgeFE/dist
docker run --rm -v "$(pwd)/OnlineJudgeFE/dist:/out" oj-nginx:latest sh -c 'cp -r /app/dist/* /out/'

# Ensure test_case permissions
echo "📁 Setting test case permissions..."
chmod -R 755 OnlineJudge/data/test_case 2>/dev/null || true

echo "🧹 Cleaning up residual processes..."

# Kill any process using port 8000 (leftover from previous runs)
echo "🔪 Freeing port 8000..."
lsof -ti:8000 | xargs kill -9 2>/dev/null || true

# Start all services
echo "🐳 Starting Docker containers..."
docker compose up -d

# Wait for services to be healthy (Retry loop)
echo "⏳ Waiting for services to initialize..."

# Retry loop for Backend API
MAX_RETRIES=30
COUNT=0
echo "🔍 Verifying backend API..."
until curl -s -f http://localhost:8000/api/website > /dev/null; do
    COUNT=$((COUNT+1))
    if [ $COUNT -ge $MAX_RETRIES ]; then
        echo "❌ Backend API failed to respond after $((MAX_RETRIES*2)) seconds"
        docker logs --tail 20 oj-backend
        exit 1
    fi
    echo "   ...waiting for backend ($COUNT/$MAX_RETRIES)"
    sleep 2
done
echo "✅ Backend API is responding"

# Verify frontend
echo ""
echo "🔍 Verifying frontend..."
if curl -s -f http://localhost:8080/admin/index.html > /dev/null; then
    echo "✅ Frontend is responding"
else
    echo "❌ Frontend is not responding"
    exit 1
fi

# Check judge-server health
echo ""
echo "🔍 Checking judge-server..."
JUDGE_STATUS=$(docker inspect --format='{{.State.Health.Status}}' oj-judge-server 2>/dev/null || echo "no health check")
if [ "$JUDGE_STATUS" = "healthy" ] || docker ps | grep -q "oj-judge-server.*Up"; then
    echo "✅ Judge server is running"
else
    echo "⚠️  Judge server status: $JUDGE_STATUS"
fi

# Verify test cases exist
echo ""
echo "🔍 Verifying test cases..."
TEST_CASE_COUNT=$(find OnlineJudge/data/test_case -type f -name "*.in" 2>/dev/null | wc -l | tr -d ' ')
if [ "$TEST_CASE_COUNT" -gt 0 ]; then
    echo "✅ Found $TEST_CASE_COUNT test case input files"
else
    echo "⚠️  No test case files found - judging may fail"
fi

echo ""
echo "✨ System is ready!"
echo ""
echo "📌 Access URLs:"
echo "   Frontend:  http://localhost:8080"
echo "   Backend:   http://localhost:8000"
echo "   Admin:     http://localhost:8080/admin"
echo ""
echo "🔑 Default admin credentials:"
echo "   Username: root"
echo "   Password: rootroot"
echo ""
