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

echo -e "${BLUE}Creating volumes and networks...${NC}"
docker network create oj-network 2>/dev/null || true

echo -e "${BLUE}Starting services with hot reload...${NC}"
docker-compose -f docker-compose.dev.yml up -d

# Wait for services to be ready
echo -e "${YELLOW}Waiting for services to start...${NC}"
sleep 10

echo -e "${BLUE}Running database migrations...${NC}"
docker-compose -f docker-compose.dev.yml exec -T backend python manage.py migrate || true

echo ""
echo -e "${GREEN}✅ Development environment is ready!${NC}"
echo ""
echo "📍 Service URLs:"
echo -e "   ${GREEN}Frontend (Vue Dev Server):${NC}     http://localhost:8080"
echo -e "   ${GREEN}Backend (Django API):${NC}          http://localhost:8000"
echo -e "   ${GREEN}Admin Panel:${NC}                   http://localhost:8000/admin"
echo -e "   ${GREEN}Redis:${NC}                         localhost:6379"
echo -e "   ${GREEN}Postgres:${NC}                      localhost:5432"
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
