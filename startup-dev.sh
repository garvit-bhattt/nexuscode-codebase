#!/bin/bash

set -e

echo "🚀 Starting OJ System in DEVELOPMENT MODE..."
echo "📝 Hot reload enabled for frontend and backend"
echo "---"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if docker and docker-compose are installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check if docker daemon is running
if ! docker ps &> /dev/null; then
    echo "❌ Docker daemon is not running. Please start Docker."
    exit 1
fi

echo -e "${BLUE}🧹 Clearing residual processes and containers...${NC}"

# Kill any process using ports we need (Django, Vue)
echo -n "🔪 Freeing ports 8000, 8080... "
lsof -ti:8000,8080 | xargs kill -9 2>/dev/null || true
echo "Done"

# Stop ANY container that might be using port 8000 or 80 from either stack
echo -e "${BLUE}🛑 Stopping ALL potentially conflicting OJ containers...${NC}"
# Stop production stack if it's running
docker-compose down --remove-orphans 2>/dev/null || true
# Stop dev stack and remove stale anonymous volumes (node_modules/.venv caches).
docker-compose -p v2-oj -f docker-compose.dev.yml down --remove-orphans -v 2>/dev/null || true

# Clear stale PostgreSQL lock files from the host-mounted data directory.
# This avoids container exits caused by leftover postmaster pid files after an unclean shutdown.
if [ -d ./OnlineJudge/data/postgres ]; then
    find ./OnlineJudge/data/postgres -maxdepth 1 -type f -name 'postmaster*.pid' -delete 2>/dev/null || true
fi

# On macOS with Docker Desktop, grpcfuse ownership xattrs can cause intermittent
# "Resource deadlock avoided" reads inside containers for this file.
if [ -f ./OnlineJudge/data/config/secret.key ]; then
    xattr -d com.docker.grpcfuse.ownership ./OnlineJudge/data/config/secret.key 2>/dev/null || true
fi

# Force remove any stuck oj containers
docker rm -f $(docker ps -a -q --filter "name=v2-oj-") 2>/dev/null || true
docker rm -f $(docker ps -a -q --filter "name=nexus") 2>/dev/null || true
docker rm -f $(docker ps -a -q --filter "name=judge0") 2>/dev/null || true

# Prune stopped containers and networks to clear out ID and naming conflicts
docker container prune -f >/dev/null 2>&1 || true
docker network prune -f >/dev/null 2>&1 || true

echo -e "${BLUE}Creating volumes and networks...${NC}"
docker network create v2-oj-network 2>/dev/null || true

echo -e "${BLUE}Starting services with hot reload (Isolated Project)...${NC}"
# Use -p v2-oj to isolate from and bypass ghost containers tied to other project names
RETRY_COUNT=0
while [ $RETRY_COUNT -lt 3 ]; do
    if docker-compose -p v2-oj -f docker-compose.dev.yml up -d --build --remove-orphans; then
        break
    else
        echo -e "${YELLOW}⚠️ Docker error during startup, retrying cleanup and restart ($((RETRY_COUNT+1))/3)...${NC}"
        docker container prune -f >/dev/null 2>&1 || true
        RETRY_COUNT=$((RETRY_COUNT+1))
        sleep 2
    fi
done

if [ $RETRY_COUNT -eq 3 ]; then
    echo -e "${RED}❌ Failed to start services after 3 attempts.${NC}"
    exit 1
fi

# Seeding native testcase volume (host-side, macOS-safe)...
# The compose stack already includes `test-case-seeder`, which avoids host bind issues on macOS.
# Poll its status with a bounded timeout so startup never hangs on tar pipelines.
SEEDER_OK=0
SEEDER_WAIT=0
SEEDER_MAX_WAIT=120
while [ $SEEDER_WAIT -lt $SEEDER_MAX_WAIT ]; do
    # Check if seeder created the completion flag inside the shared volume
    # We check this via any container that has the volume mounted, e.g., judge-server
    if docker-compose -p v2-oj -f docker-compose.dev.yml exec -T judge-server ls /test_case/.seeder_done >/dev/null 2>&1; then
        SEEDER_OK=1
        break
    fi

    # Also check if the seeder container itself finished with error
    SEEDER_STATE=$(docker inspect -f '{{.State.Status}}' v2-oj-test-case-seeder-1 2>/dev/null || echo "missing")
    if [ "$SEEDER_STATE" = "exited" ]; then
        SEEDER_EXIT=$(docker inspect -f '{{.State.ExitCode}}' v2-oj-test-case-seeder-1 2>/dev/null || echo "1")
        if [ "$SEEDER_EXIT" != "0" ]; then
            echo -e "${YELLOW}⚠️ Testcase seeder failed. Check logs: docker logs v2-oj-test-case-seeder-1${NC}"
            break
        fi
    fi

    sleep 2
    SEEDER_WAIT=$((SEEDER_WAIT+2))
done

if [ $SEEDER_OK -eq 1 ]; then
    echo -e "${GREEN}✅ Native testcase volume seeded successfully.${NC}"
else
    echo -e "${YELLOW}⚠️ Testcase seeder did not confirm success in ${SEEDER_MAX_WAIT}s. Continuing startup.${NC}"
fi

echo -e "${BLUE}Restarting judge-server to ensure fresh testcase handles...${NC}"
docker-compose -p v2-oj -f docker-compose.dev.yml restart judge-server >/dev/null 2>&1 || true

# Wait for services to be ready
echo -e "${YELLOW}Waiting for services to start...${NC}"
sleep 5

# Wait for backend to be healthy before running migrations
echo -e "${BLUE}Waiting for backend to be healthy...${NC}"
WAIT_COUNT=0
MAX_WAIT=60
while [ $WAIT_COUNT -lt $MAX_WAIT ]; do
    if docker-compose -p v2-oj -f docker-compose.dev.yml exec -T backend curl -s http://localhost:8000/api/website > /dev/null 2>&1; then
        echo -e "${GREEN}Backend is ready!${NC}"
        break
    fi
    echo -n "."
    sleep 2
    WAIT_COUNT=$((WAIT_COUNT+1))
done

if [ $WAIT_COUNT -eq $MAX_WAIT ]; then
    echo -e "${YELLOW}⚠️ Backend health check timed out, proceeding anyway...${NC}"
fi

echo -e "${BLUE}Running database migrations...${NC}"
docker-compose -p v2-oj -f docker-compose.dev.yml exec -T backend python manage.py migrate || true

echo ""
echo -e "${GREEN}✅ Development environment is ready!${NC}"
echo ""
echo "📍 Service URLs:"
echo -e "   ${GREEN}Frontend (Vue Dev Server):${NC}     http://localhost:8080"
echo -e "   ${GREEN}Backend (Django API):${NC}          http://localhost:8000"
echo -e "   ${GREEN}Admin Panel:${NC}                   http://localhost:8000/admin"
echo -e "   ${GREEN}Redis:${NC}                         localhost:6379"
echo -e "   ${GREEN}Postgres:${NC}                      localhost:5432"
echo -e "   ${GREEN}Judge0 Server:${NC}               http://localhost:2358"
echo -e "   ${GREEN}Judge0 DB/Redis:${NC}             Internal (Isolated)"
echo ""
echo "🔥 Features:"
echo "   • Frontend Hot Module Reload (HMR) - Save and see changes instantly"
echo "   • Backend Auto-reload - Django dev server auto-reloads on file changes"
echo "   • No container restarts needed for code changes"
echo ""
echo "📋 Useful commands:"
echo "   • View logs:        docker-compose -f docker-compose.dev.yml logs -f frontend"
echo "   • Stop services:    docker-compose -f docker-compose.dev.yml down"
echo "   • Rebuild services: docker-compose -f docker-compose.dev.yml up -d --build"
echo "   • Run migrations:   docker-compose -f docker-compose.dev.yml exec backend python manage.py migrate"
echo "   • Create superuser: docker-compose -f docker-compose.dev.yml exec backend python manage.py createsuperuser"
echo ""
echo "⚡ Quick tips:"
echo "   1. Edit frontend files in OnlineJudgeFE/src/ - changes appear instantly in browser"
echo "   2. Edit backend files in OnlineJudge/ - Django reloads automatically"
echo "   3. For database changes: stop containers and run 'docker-compose -f docker-compose.dev.yml down -v'"
echo ""
