#!/bin/bash

# Define colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🔄 Syncing Production Data to Development Environment...${NC}"

# 1. Check if production database is running
if ! docker ps | grep -q "oj-postgres"; then
    echo -e "${YELLOW}⚠️  Production database (oj-postgres) is not running.${NC}"
    echo -e "Attempting to start production database service temporarily..."
    docker-compose -f docker-compose.yml up -d postgres
    
    # Wait a moment for it to be ready
    echo -en "Waiting for production database to wake up..."
    for i in {1..10}; do
        if docker exec oj-postgres pg_isready -U onlinejudge > /dev/null 2>&1; then
            echo -e " ${GREEN}Ready!${NC}"
            STARTED_PG=true
            break
        fi
        echo -n "."
        sleep 2
    done

    if [ "$STARTED_PG" != true ]; then
        echo -e "\n${RED}❌ Error: Could not start production database.${NC}"
        echo "Please make sure your production environment is configured correctly."
        exit 1
    fi
fi

# 2. Check if development database is running
if ! docker ps | grep -q "oj-postgres-dev"; then
    echo -e "${RED}❌ Error: Development database (oj-postgres-dev) is not running.${NC}"
    echo "Please run ./startup-dev.sh first."
    exit 1
fi

# Configuration
PROD_CONTAINER="oj-postgres"
PROD_DB="onlinejudge"
PROD_USER="onlinejudge"

DEV_CONTAINER="oj-postgres-dev"
DEV_DB="oj"
DEV_USER="oj_user"

echo -e "${YELLOW}📦 Creating snapshot of production data...${NC}"

# Step 1: Dump data from production
docker exec $PROD_CONTAINER pg_dump -U $PROD_USER -d $PROD_DB --no-owner --no-privileges -c > prod_dump.sql

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to dump production data.${NC}"
    [ "$STARTED_PG" == true ] && docker-compose -f docker-compose.yml stop postgres
    exit 1
fi

echo -e "${YELLOW}📥 Restoring data to development...${NC}"

# Step 2: Terminate active connections to Dev DB and Refresh
# This is necessary because Django containers are usually connected
docker exec $DEV_CONTAINER psql -U $DEV_USER -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$DEV_DB' AND pid <> pg_backend_pid();" > /dev/null

docker exec $DEV_CONTAINER dropdb -U $DEV_USER --if-exists $DEV_DB
docker exec $DEV_CONTAINER createdb -U $DEV_USER $DEV_DB

# Step 3: Restore data
cat prod_dump.sql | docker exec -i $DEV_CONTAINER psql -U $DEV_USER -d $DEV_DB > /dev/null 2>&1

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to restore data to development.${NC}"
    rm prod_dump.sql
    [ "$STARTED_PG" == true ] && docker-compose -f docker-compose.yml stop postgres
    exit 1
fi

# 4. Cleanup
rm prod_dump.sql
if [ "$STARTED_PG" == true ]; then
    echo -e "${BLUE}💤 Stopping production database (cleanup)...${NC}"
    docker-compose -f docker-compose.yml stop postgres
fi

echo ""
echo -e "${GREEN}✅ Data sync complete!${NC}"
echo -e "Your development environment now has a fresh copy of your production data."
echo -e "Visit ${BLUE}http://localhost:8080${NC} to see the changes."
