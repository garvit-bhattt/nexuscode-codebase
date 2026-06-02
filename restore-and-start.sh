#!/bin/bash
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🔧 NexusCode DB Restore & Start Script${NC}"
echo "========================================="

# Step 0: Validate
if [ ! -f "db_backup.sql" ]; then
    echo -e "${RED}❌ db_backup.sql not found in current directory!${NC}"
    exit 1
fi

if [ ! -f ".env" ]; then
    echo -e "${RED}❌ .env file not found!${NC}"
    exit 1
fi

# Load env
set -a
source .env
set +a

# Step 1: Stop everything
echo -e "${BLUE}🛑 Step 1/6: Stopping all containers...${NC}"
docker-compose -f docker-compose.dev.yml down --remove-orphans 2>/dev/null || true
docker rm -f $(docker ps -a -q --filter "name=oj-") 2>/dev/null || true
docker rm -f $(docker ps -a -q --filter "name=codebase-judge") 2>/dev/null || true
docker container prune -f >/dev/null 2>&1 || true
echo -e "${GREEN}✅ All containers stopped${NC}"

# Step 2: Nuke corrupted postgres data
echo -e "${BLUE}🗑️  Step 2/6: Removing corrupted postgres data (535MB)...${NC}"
rm -rf ./data/postgres
mkdir -p ./data/postgres
echo -e "${GREEN}✅ Postgres data directory cleaned${NC}"

# Step 3: Create network
echo -e "${BLUE}🌐 Step 3/6: Creating network...${NC}"
docker network create oj-network 2>/dev/null || true

# Step 4: Start ONLY postgres and redis (dependencies)
echo -e "${BLUE}🐘 Step 4/6: Starting fresh PostgreSQL & Redis...${NC}"
docker-compose -f docker-compose.dev.yml up -d oj-postgres oj-redis

# Wait for postgres to be healthy
echo -e "${YELLOW}⏳ Waiting for PostgreSQL to initialize (fresh DB)...${NC}"
WAIT=0
MAX_WAIT=60
while [ $WAIT -lt $MAX_WAIT ]; do
    if docker-compose -f docker-compose.dev.yml exec -T oj-postgres pg_isready -U onlinejudge >/dev/null 2>&1; then
        echo -e "${GREEN}✅ PostgreSQL is ready!${NC}"
        break
    fi
    echo -n "."
    sleep 2
    WAIT=$((WAIT+1))
done

if [ $WAIT -eq $MAX_WAIT ]; then
    echo -e "${RED}❌ PostgreSQL failed to start. Check logs with:${NC}"
    echo "  docker-compose -f docker-compose.dev.yml logs oj-postgres"
    exit 1
fi

# Step 5: Restore from backup
echo -e "${BLUE}📦 Step 5/6: Restoring from db_backup.sql (3GB - this will take a few minutes)...${NC}"
echo -e "${YELLOW}   Priority data: problems, templates, test_cases, wrappers${NC}"

# Use psql inside the container to restore
docker-compose -f docker-compose.dev.yml exec -T oj-postgres \
    psql -U onlinejudge -d onlinejudge < db_backup.sql 2>&1 | tail -5

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Database restored successfully!${NC}"
else
    echo -e "${YELLOW}⚠️  Restore completed with some warnings (this is often normal for pg_dump restores)${NC}"
fi

# Verify priority data
echo -e "${BLUE}🔍 Verifying priority data...${NC}"
PROBLEM_COUNT=$(docker-compose -f docker-compose.dev.yml exec -T oj-postgres \
    psql -U onlinejudge -d onlinejudge -t -c "SELECT count(*) FROM problem;" 2>/dev/null | tr -d ' ')
echo -e "   Problems:    ${GREEN}${PROBLEM_COUNT}${NC}"

SUBMISSION_COUNT=$(docker-compose -f docker-compose.dev.yml exec -T oj-postgres \
    psql -U onlinejudge -d onlinejudge -t -c "SELECT count(*) FROM submission;" 2>/dev/null | tr -d ' ')
echo -e "   Submissions: ${GREEN}${SUBMISSION_COUNT}${NC}"

CONTEST_COUNT=$(docker-compose -f docker-compose.dev.yml exec -T oj-postgres \
    psql -U onlinejudge -d onlinejudge -t -c "SELECT count(*) FROM contest;" 2>/dev/null | tr -d ' ')
echo -e "   Contests:    ${GREEN}${CONTEST_COUNT}${NC}"

USER_COUNT=$(docker-compose -f docker-compose.dev.yml exec -T oj-postgres \
    psql -U onlinejudge -d onlinejudge -t -c "SELECT count(*) FROM \"user\";" 2>/dev/null | tr -d ' ')
echo -e "   Users:       ${GREEN}${USER_COUNT}${NC}"

# Check test cases on disk
TC_COUNT=$(ls -1 ./OnlineJudge/data/test_case/ 2>/dev/null | wc -l | tr -d ' ')
echo -e "   Test Cases (disk): ${GREEN}${TC_COUNT}${NC}"

# Step 6: Start all remaining services
echo -e "${BLUE}🚀 Step 6/6: Starting all services...${NC}"
docker-compose -f docker-compose.dev.yml up -d --remove-orphans

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}✅ Full restore and startup complete!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo "📍 Service URLs:"
echo -e "   ${GREEN}Backend (Django API):${NC}  http://localhost:8000"
echo -e "   ${GREEN}Frontend:${NC}              http://localhost:8080"
echo -e "   ${GREEN}Dozzle (Logs UI):${NC}      http://localhost:8888"
echo ""
echo "📋 Quick commands:"
echo "   • View logs:   docker-compose -f docker-compose.dev.yml logs -f oj-backend"
echo "   • Stop:        docker-compose -f docker-compose.dev.yml down"
echo "   • Migrations:  docker-compose -f docker-compose.dev.yml exec oj-backend python3 manage.py migrate"
