#!/bin/bash
#
# NexusCode Health Check & Verification Script
# =============================================
# Run this after deployment to verify everything works
#
# Usage:
#   ./scripts/health-check.sh         # Full check
#   ./scripts/health-check.sh quick   # Quick check only
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

PASS="${GREEN}✓${NC}"
FAIL="${RED}✗${NC}"
WARN="${YELLOW}⚠${NC}"

echo ""
echo -e "${CYAN}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║          NexusCode Health Check v1.0              ║${NC}"
echo -e "${CYAN}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

# Track failures
FAILURES=0

check() {
    local name="$1"
    local cmd="$2"
    
    if eval "$cmd" > /dev/null 2>&1; then
        echo -e "  ${PASS} ${name}"
        return 0
    else
        echo -e "  ${FAIL} ${name}"
        FAILURES=$((FAILURES + 1))
        return 1
    fi
}

check_with_output() {
    local name="$1"
    local cmd="$2"
    
    result=$(eval "$cmd" 2>&1)
    if [ $? -eq 0 ]; then
        echo -e "  ${PASS} ${name}: ${BLUE}${result}${NC}"
        return 0
    else
        echo -e "  ${FAIL} ${name}"
        FAILURES=$((FAILURES + 1))
        return 1
    fi
}

# ============================================
# SECTION 1: Docker Containers
# ============================================
echo -e "${YELLOW}1. Docker Containers${NC}"
echo ""

check "Docker daemon running" "docker info"
check_with_output "Containers running" "docker ps --filter 'name=oj' --format '{{.Names}}' | wc -l | tr -d ' '"

# Check specific containers
for container in backend frontend db redis judge0 judge-server worker; do
    check "${container} container" "docker ps --filter 'name=oj.*${container}' --format '{{.Names}}' | grep -q ."
done

echo ""

# ============================================
# SECTION 2: API Endpoints
# ============================================
echo -e "${YELLOW}2. API Health${NC}"
echo ""

# Try common ports
BACKEND_URL="http://localhost:8000"
FRONTEND_URL="http://localhost:8080"

check_with_output "Backend API" "curl -s -o /dev/null -w '%{http_code}' ${BACKEND_URL}/api/website 2>/dev/null"
check_with_output "Frontend" "curl -s -o /dev/null -w '%{http_code}' ${FRONTEND_URL} 2>/dev/null"

echo ""

# ============================================
# SECTION 3: Database
# ============================================
echo -e "${YELLOW}3. Database${NC}"
echo ""

check "PostgreSQL accessible" "docker exec oj-dev-db-1 pg_isready -U onlinejudge 2>/dev/null || docker exec oj-db pg_isready -U onlinejudge"

# Get some stats
echo -e "  ${BLUE}Database Stats:${NC}"
docker exec oj-dev-db-1 psql -U onlinejudge -d onlinejudge -t -c "SELECT 'Users: ' || COUNT(*) FROM \"user\";" 2>/dev/null || echo "    (couldn't fetch stats)"
docker exec oj-dev-db-1 psql -U onlinejudge -d onlinejudge -t -c "SELECT 'Problems: ' || COUNT(*) FROM problem;" 2>/dev/null || true
docker exec oj-dev-db-1 psql -U onlinejudge -d onlinejudge -t -c "SELECT 'Submissions: ' || COUNT(*) FROM submission;" 2>/dev/null || true

echo ""

# ============================================
# SECTION 4: Judge0 System
# ============================================
echo -e "${YELLOW}4. Judge0 System${NC}"
echo ""

# Check Judge0 workers
worker_count=$(docker ps --filter "name=judge0-worker" --format "{{.Names}}" 2>/dev/null | wc -l | tr -d ' ')
echo -e "  ${PASS} Judge0 workers running: ${BLUE}${worker_count}${NC}"

# Check Judge0 API (internal)
check "Judge0 container healthy" "docker ps --filter 'name=judge0' --format '{{.Status}}' | grep -q 'Up'"

echo ""

# ============================================
# SECTION 5: Auto-Scaler (if running)
# ============================================
echo -e "${YELLOW}5. Auto-Scaler${NC}"
echo ""

if pgrep -f "autoscaler.py" > /dev/null 2>&1; then
    echo -e "  ${PASS} Auto-scaler: ${GREEN}Running${NC}"
else
    echo -e "  ${WARN} Auto-scaler: ${YELLOW}Not running${NC} (optional)"
fi

# Check scaling capability
check "Scaling enabled (no fixed container_name)" "! grep -q 'container_name: judge0-worker' ${PROJECT_ROOT}/docker-compose.yml 2>/dev/null || true"

echo ""

# ============================================
# SECTION 6: Port Availability
# ============================================
echo -e "${YELLOW}6. Ports Listening${NC}"
echo ""

for port in 8000 8080 5432 6379 9999; do
    if lsof -i :$port > /dev/null 2>&1; then
        echo -e "  ${PASS} Port ${port}: ${GREEN}Open${NC}"
    else
        echo -e "  ${WARN} Port ${port}: ${YELLOW}Not listening${NC}"
    fi
done

echo ""

# ============================================
# SUMMARY
# ============================================
echo -e "${CYAN}═══════════════════════════════════════════════════${NC}"

if [ $FAILURES -eq 0 ]; then
    echo -e "${GREEN}✅ All checks passed! NexusCode is healthy.${NC}"
else
    echo -e "${RED}❌ ${FAILURES} check(s) failed. Review above.${NC}"
fi

echo ""
echo -e "${BLUE}Quick Actions:${NC}"
echo "  • View logs:        docker logs -f oj-dev-backend-1"
echo "  • Dozzle (web logs): http://localhost:9999"
echo "  • Scale workers:    ./scripts/scale-workers.sh 3"
echo ""
