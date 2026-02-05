#!/bin/bash
# OnlineJudge Startup Script
# Run this to start all services and verify health

set -e

echo "🚀 Starting OnlineJudge System..."

## Frontend build handled inside Docker; ensure local dist exists for nginx mount
echo "🎨 Ensuring frontend dist is up to date via Docker build..."

echo "🧹 Clearing residual processes and containers..."

# Kill any process using ports we need (Django, Nginx)
echo "🔪 Freeing ports 80, 8000..."
lsof -ti:80,8000 | xargs kill -9 2>/dev/null || true

# Stop ANY container that might be using port 8000 or 80 from either stack
echo "🛑 Stopping ALL potentially conflicting OJ containers..."
# Stop dev stack if it's running (using the -p oj-dev prefix)
docker-compose -p oj-dev -f docker-compose.dev.yml down --remove-orphans 2>/dev/null || true
# Stop production stack
docker-compose down --remove-orphans 2>/dev/null || true

# Force remove any stuck oj containers
docker rm -f $(docker ps -a -q --filter "name=oj-") 2>/dev/null || true
docker rm -f $(docker ps -a -q --filter "name=judge0") 2>/dev/null || true

# Prune any stopped containers that might be lingering with IDs
docker container prune -f >/dev/null 2>&1 || true

# Build nginx image (which builds OnlineJudgeFE inside the builder stage)
echo "🔨 Building oj-nginx (includes FE build)"
docker compose build --no-cache oj-nginx

# Export built dists from image to local mount paths
echo "📦 Exporting built dists from image to local folders..."
mkdir -p OnlineJudgeFE/dist
mkdir -p LandingPage/dist
docker run --rm -v "$(pwd)/OnlineJudgeFE/dist:/out_fe" -v "$(pwd)/LandingPage/dist:/out_landing" oj-nginx:latest sh -c 'cp -r /app/fe/* /out_fe/ && cp -r /app/landing/* /out_landing/'

# Ensure test_case permissions
echo "📁 Setting test case permissions..."
chmod -R 755 OnlineJudge/data/test_case 2>/dev/null || true

# Start all services (ignore phantom container errors)
echo "🐳 Starting Docker containers..."
docker compose up -d 2>&1 | grep -v "No such container: 5279a013c4d7" || true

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

# Verify nginx (hit default server which is landing)
echo ""
echo "🔍 Verifying Nginx (Landing Page)..."
if curl -s -f http://localhost > /dev/null; then
    echo "✅ Nginx is responding"
else
    echo "❌ Nginx is not responding on port 80"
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
echo "✨ System is ready in PRODUCTION MODE!"
echo ""
echo "📌 Access URLs (Requires /etc/hosts entries for domains):"
echo "   Landing Page:  http://nexuscode.codes      (or http://localhost)"
echo "   Application:   http://app.nexuscode.codes"
echo "   Admin Panel:   http://app.nexuscode.codes/admin"
echo "   Backend API:   http://localhost:8000"
echo ""
echo "💡 Tip: Add '127.0.0.1 nexuscode.codes app.nexuscode.codes' to your /etc/hosts for local testing."
echo ""
echo "🔑 Default admin credentials:"
echo "   Username: root"
echo "   Password: rootroot"
echo ""
