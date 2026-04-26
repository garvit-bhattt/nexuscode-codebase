#!/bin/bash
#
# Check queue health: Redis Dramatiq queue depths, pending submissions, worker status.
#
# Usage:
#   ./scripts/check-queue-health.sh
#

set -e
    
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

echo ""
echo -e "${PINK}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║       Queue Health Check                          ║${NC}"
echo -e "${CYAN}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

cd "$PROJECT_ROOT"

# 1. Check Redis connectivity
echo -e "${BLUE}[1/4] Redis Connectivity${NC}"
if docker compose exec -T redis redis-cli -a 'ChangeThisToSecureRedisP@ss2024!' ping 2>/dev/null | grep -q PONG; then
    echo -e "  ${GREEN}✓${NC} Redis is responsive"
else
    echo -e "  ${RED}✗${NC} Redis not responding"
fi
echo ""

# 2. Dramatiq Queue Depths (DB 4)
echo -e "${BLUE}[2/4] Dramatiq Queue Depths (Redis DB 4)${NC}"
for queue in default judge judge0_poll; do
    depth=$(docker compose exec -T redis redis-cli -a 'ChangeThisToSecureRedisP@ss2024!' -n 4 LLEN "dramatiq:${queue}" 2>/dev/null | tr -d '[:space:]')
    if [ "$depth" -gt 50 ] 2>/dev/null; then
        echo -e "  ${RED}✗${NC} ${queue}: ${depth} (CRITICAL)"
    elif [ "$depth" -gt 20 ] 2>/dev/null; then
        echo -e "  ${YELLOW}⚠${NC} ${queue}: ${depth} (WARNING)"
    else
        echo -e "  ${GREEN}✓${NC} ${queue}: ${depth:-0}"
    fi
done
echo ""

# 3. Worker Status
echo -e "${BLUE}[3/4] Worker Container Status${NC}"
for worker in nexus-worker nexus-worker-poll; do
    status=$(docker compose ps --format '{{.Status}}' "$worker" 2>/dev/null | head -1)
    if echo "$status" | grep -qi "up"; then
        echo -e "  ${GREEN}✓${NC} ${worker}: ${status}"
    else
        echo -e "  ${RED}✗${NC} ${worker}: ${status:-NOT FOUND}"
    fi
done
echo ""

# 4. Pending Submissions in DB
echo -e "${BLUE}[4/4] Pending Submissions${NC}"
docker compose exec -T oj-backend python manage.py shell -c "
from submission.models import Submission
from django.utils import timezone
from django.db.models import Q

pending = Submission.objects.filter(result=6).count()
queued = Submission.objects.filter(result=7).count()

oldest = Submission.objects.filter(Q(result=6) | Q(result=7)).order_by('create_time').first()
age = ''
if oldest:
    delta = timezone.now() - oldest.create_time
    age = f' (oldest: {int(delta.total_seconds())}s ago)'

print(f'Judging: {pending}, Queued: {queued}{age}')
if pending + queued > 10:
    print('STATUS: WARNING - submissions backing up')
elif pending + queued > 30:
    print('STATUS: CRITICAL')
else:
    print('STATUS: OK')
" 2>/dev/null | while read -r line; do
    echo -e "  ${GREEN}✓${NC} $line"
done

echo ""
echo -e "${GREEN}Queue health check complete.${NC}"
echo ""
