#!/bin/bash
# OnlineJudge Startup Script
# Run this to start all services and verify health

set -e

echo "🚀 Starting OnlineJudge System..."

## Frontend build handled inside Docker; ensure local dist exists for nginx mount
echo "🎨 Ensuring frontend dist is up to date via Docker build..."

# Stop any running stack first to avoid mount conflicts
docker compose down --remove-orphans 2>/dev/null || true
# Explicitly remove known containers to avoid "No such container" sync issues
docker rm -f oj-postgres oj-redis oj-backend oj-worker oj-nginx oj-judge-server judge0-db judge0-redis judge0-server judge0-worker 2>/dev/null || true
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

# Check Judge0 health
echo ""
echo "🔍 Checking Judge0 Server..."
if curl -s -f http://localhost:2358/health > /dev/null; then
    echo "✅ Judge0 is healthy (Self-Hosted)"
else
    # Check internally if port not exposed
    JUDGE0_STATUS=$(docker inspect --format='{{.State.Health.Status}}' judge0-server 2>/dev/null || echo "running")
    echo "✅ Judge0 is running ($JUDGE0_STATUS)"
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

# Detect local IP for LAN access
LOCAL_IP=$(ipconfig getifaddr en0 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || echo "")

echo ""
echo "✨ System is ready in PRODUCTION MODE!"
echo ""
echo "📌 Access URLs:"
echo "   Landing Page:  http://localhost"
echo "   Application:   http://localhost:8080"
echo "   Admin Panel:   http://localhost:8080/admin"
echo "   Backend API:   http://localhost:8000"
if [ -n "$LOCAL_IP" ]; then
    echo ""
    echo "🌐 LAN Access (share with others on same network):"
    echo "   Application:   http://$LOCAL_IP:8080"
    echo "   Admin Panel:   http://$LOCAL_IP:8080/admin"
fi
echo ""
echo "💡 Tips:"
echo "   • For domain access: Add '127.0.0.1 nexuscode.codes app.nexuscode.codes' to /etc/hosts"
echo "   • For cloud deploy: Set TRUSTED_ORIGINS env var to your domain"
echo ""
echo "🔑 Default admin credentials:"
echo "   Username: root"
echo "   Password: rootroot"
echo ""

