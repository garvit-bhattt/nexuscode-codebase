#!/bin/bash

set -e

echo "🚀 Starting OJ System in DEVELOPMENT MODE..."
echo "📝 Hot reload enabled for frontend and backend"
echo "🔒 Security features enabled with environment variables"
echo "---"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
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

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ .env file not found!${NC}"
    echo "Please create a .env file with required environment variables."
    echo "You can copy from .env.example and update the values."
    exit 1
fi

# Validate critical environment variables
echo -e "${BLUE}🔍 Validating environment configuration...${NC}"

# Load environment variables safely
set -a
source .env
set +a

REQUIRED_VARS=("SECRET_KEY" "POSTGRES_PASSWORD" "REDIS_PASSWORD" "JUDGE_SERVER_TOKEN" "JUDGE_SERVER_HMAC_KEY")
MISSING_VARS=()

for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        MISSING_VARS+=("$var")
    fi
done

if [ ${#MISSING_VARS[@]} -ne 0 ]; then
    echo -e "${RED}❌ Missing required environment variables:${NC}"
    printf '   %s\n' "${MISSING_VARS[@]}"
    echo "Please update your .env file with all required variables."
    exit 1
fi

echo -e "${GREEN}✅ Environment configuration validated${NC}"

echo -e "${BLUE}🧹 Clearing residual processes and containers...${NC}"

# Kill any process using ports we need (Django, Vue)
echo -n "🔪 Freeing ports 8000, 8080... "
lsof -ti:8000,8080 | xargs kill -9 2>/dev/null || true
echo "Done"

# Stop ANY container that might be using port 8000 or 80 from either stack
echo -e "${BLUE}🛑 Stopping ALL potentially conflicting OJ containers...${NC}"
# Stop production stack if it's running
docker-compose -f docker-compose.dev.yml down --remove-orphans 2>/dev/null || true
# Stop dev stack but KEEP volumes to avoid slow rebuilds
docker-compose -f docker-compose.dev.yml down --remove-orphans 2>/dev/null || true

# ─── PostgreSQL Data Integrity Check ───
# Detect corrupted postgres data directory (duplicate folders from bad copy/Finder)
POSTGRES_CORRUPTED=false
POSTGRES_FRESH=false
if [ -d ./data/postgres ]; then
    # Check for duplicate dirs like "base 2", "global 2", "pg_wal 2" that indicate corruption
    if ls -1 ./data/postgres | grep -q ' 2$'; then
        echo -e "${RED}🔴 Corrupted PostgreSQL data detected (duplicate directories)!${NC}"
        POSTGRES_CORRUPTED=true
    fi
    # Clear stale PostgreSQL lock files from the host-mounted data directory.
    find ./data/postgres -maxdepth 1 -type f -name 'postmaster*.pid' -delete 2>/dev/null || true
fi

if [ "$POSTGRES_CORRUPTED" = true ]; then
    echo -e "${YELLOW}🗑️  Removing corrupted postgres data directory...${NC}"
    rm -rf ./data/postgres
    mkdir -p ./data/postgres
    POSTGRES_FRESH=true
    echo -e "${GREEN}✅ Postgres data directory cleaned — will start fresh${NC}"
fi

# On macOS with Docker Desktop, grpcfuse ownership xattrs can cause intermittent
# "Resource deadlock avoided" reads inside containers for this file.
if [ -f ./OnlineJudge/data/config/secret.key ]; then
    xattr -d com.docker.grpcfuse.ownership ./OnlineJudge/data/config/secret.key 2>/dev/null || true
fi

# Force remove any stuck oj containers
docker rm -f $(docker ps -a -q --filter "name=oj-") 2>/dev/null || true
docker rm -f $(docker ps -a -q --filter "name=nexus") 2>/dev/null || true

# Prune stopped containers to clear out ID conflicts
docker container prune -f >/dev/null 2>&1 || true

echo -e "${BLUE}Creating volumes and networks...${NC}"
docker network create oj-network 2>/dev/null || true

# Proactively clean up any "ghost" Nginx directories that Docker might have created
rm -rf ./OnlineJudge/OnlineJudge/OnlineJudge/deploy/nginx/nginx.local.conf/ 2>/dev/null || true
rm -rf ./OnlineJudge/OnlineJudge/OnlineJudge/deploy/nginx/nginx.conf/ 2>/dev/null || true

# ─── Phase 1: Start infrastructure services first (postgres + redis) ───
echo -e "${BLUE}Starting infrastructure services (PostgreSQL + Redis)...${NC}"
docker-compose -f docker-compose.dev.yml up -d oj-postgres oj-redis

# Wait for PostgreSQL to be healthy before starting app services
echo -e "${YELLOW}⏳ Waiting for PostgreSQL to become healthy...${NC}"
PG_WAIT=0
PG_MAX_WAIT=45
while [ $PG_WAIT -lt $PG_MAX_WAIT ]; do
    if docker-compose -f docker-compose.dev.yml exec -T oj-postgres pg_isready -U onlinejudge >/dev/null 2>&1; then
        echo -e "${GREEN}✅ PostgreSQL is healthy!${NC}"
        break
    fi
    echo -n "."
    sleep 2
    PG_WAIT=$((PG_WAIT+1))
done

if [ $PG_WAIT -eq $PG_MAX_WAIT ]; then
    echo -e "${RED}❌ PostgreSQL failed to become healthy.${NC}"
    echo -e "${YELLOW}   Check logs: docker-compose -f docker-compose.dev.yml logs oj-postgres${NC}"
    exit 1
fi

# Wait for Redis to be healthy
echo -e "${YELLOW}⏳ Waiting for Redis to become healthy...${NC}"
RD_WAIT=0
RD_MAX_WAIT=15
while [ $RD_WAIT -lt $RD_MAX_WAIT ]; do
    if docker-compose -f docker-compose.dev.yml exec -T oj-redis redis-cli -a "${REDIS_PASSWORD}" ping 2>/dev/null | grep -q PONG; then
        echo -e "${GREEN}✅ Redis is healthy!${NC}"
        break
    fi
    echo -n "."
    sleep 2
    RD_WAIT=$((RD_WAIT+1))
done

if [ $RD_WAIT -eq $RD_MAX_WAIT ]; then
    echo -e "${YELLOW}⚠️ Redis health check timed out, proceeding anyway...${NC}"
fi

# ─── Phase 1.5: Auto-restore from backup if DB is fresh ───
if [ "$POSTGRES_FRESH" = true ] && [ -f "db_backup.sql" ]; then
    echo -e "${BLUE}📦 Fresh database detected — restoring from db_backup.sql...${NC}"
    echo -e "${YELLOW}   This may take a few minutes for a 3GB file...${NC}"
    docker-compose -f docker-compose.dev.yml exec -T oj-postgres \
        psql -U onlinejudge -d onlinejudge < db_backup.sql 2>&1 | tail -3
    echo -e "${GREEN}✅ Database restored from backup!${NC}"

    # Verify priority data
    PROB_COUNT=$(docker-compose -f docker-compose.dev.yml exec -T oj-postgres \
        psql -U onlinejudge -d onlinejudge -t -c "SELECT count(*) FROM problem;" 2>/dev/null | tr -d ' \r\n')
    echo -e "   📊 Problems restored: ${GREEN}${PROB_COUNT:-unknown}${NC}"
elif [ "$POSTGRES_FRESH" = true ]; then
    echo -e "${YELLOW}⚠️ Fresh database but no db_backup.sql found — starting with empty DB${NC}"
fi

# ─── Phase 2: Start all application services ───
echo -e "${BLUE}🚀 Starting all application services...${NC}"
docker-compose -f docker-compose.dev.yml up -d --remove-orphans

# Wait for services to be ready
echo -e "${YELLOW}Waiting for services to start...${NC}"
sleep 5

# Wait for backend to be healthy before running migrations
echo -e "${BLUE}Waiting for backend to be healthy...${NC}"
WAIT_COUNT=0
MAX_WAIT=30
while [ $WAIT_COUNT -lt $MAX_WAIT ]; do
    if docker-compose -f docker-compose.dev.yml exec -T oj-backend curl -s http://localhost:8000/api/website > /dev/null 2>&1; then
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
docker-compose -f docker-compose.dev.yml exec -T oj-backend python3 manage.py migrate || true

echo ""
echo -e "${GREEN}✅ Development environment is ready!${NC}"
echo ""
echo "📍 Service URLs:"
echo -e "   ${GREEN}Backend (Django API):${NC}          http://localhost:8000"
echo -e "   ${GREEN}Admin Panel:${NC}                   http://localhost:8000/admin"
echo -e "   ${GREEN}Redis:${NC}                         localhost:6379"
echo -e "   ${GREEN}Postgres:${NC}                      localhost:5433"
echo -e "   ${GREEN}Judge Server:${NC}                  Internal (Secured with HMAC)"
echo ""
echo "🔒 Security Features Enabled:"
echo "   • Environment variable configuration"
echo "   • Redis password authentication"
echo "   • PostgreSQL password authentication"
echo "   • Judge server HMAC authentication"
echo "   • Rate limiting system (Redis-backed)"
echo "   • CAPTCHA protection (configurable)"
echo "   • Security logging"
echo ""
echo "📋 Useful commands:"
echo "   • View logs:        docker-compose -f docker-compose.dev.yml logs -f oj-backend"
echo "   • Stop services:    docker-compose -f docker-compose.dev.yml down"
echo "   • Rebuild services: docker-compose -f docker-compose.dev.yml up -d --build"
echo "   • Run migrations:   docker-compose -f docker-compose.dev.yml exec oj-backend python3 manage.py migrate"
echo "   • Create superuser: docker-compose -f docker-compose.dev.yml exec oj-backend python3 manage.py createsuperuser"
echo "   • Security check:   docker-compose -f docker-compose.dev.yml exec oj-backend python3 manage.py validate_security"
echo ""
echo "⚡ Environment Configuration:"
echo "   • Environment:      ${OJ_ENV:-dev}"
echo "   • Debug Mode:       ${DEBUG:-false}"
echo "   • Rate Limiting:    ${RATE_LIMITING_ENABLED:-true}"
echo "   • CAPTCHA:          ${CAPTCHA_ENABLED:-false}"
echo ""
