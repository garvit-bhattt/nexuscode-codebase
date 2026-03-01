#!/bin/bash
#
# Reset all noid bot passwords to deterministic scheme: nxc_<username>_s3cur3
# Use this when noid login failures are seen due to password mismatch.
#
# Usage:
#   ./scripts/reset-noid-passwords.sh
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo -e "${YELLOW}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║       Noid Password Reset Utility                 ║${NC}"
echo -e "${YELLOW}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

cd "$PROJECT_ROOT"

# Use the Django management shell inside the backend container
echo -e "${YELLOW}Resetting noid passwords...${NC}"
docker compose exec -T oj-backend python manage.py shell -c "
from django.contrib.auth.hashers import make_password
from django.db.models import Q
from account.models import User

noid_filter = (
    Q(email__endswith='@nexuscode.in') |
    Q(email__endswith='@nexuscode.bot') |
    Q(email__endswith='@nexuscode.noid') |
    Q(email__endswith='@example.com')
)

noid_users = User.objects.filter(noid_filter, admin_type='Regular')
count = noid_users.count()
print(f'Found {count} noid users')

updated = 0
for user in noid_users.iterator():
    new_password = f'nxc_{user.username}_s3cur3'
    user.password = make_password(new_password)
    user.save(update_fields=['password'])
    updated += 1

print(f'Reset {updated} passwords successfully')
"

echo ""
echo -e "${GREEN}Done! Restart noids container to pick up changes:${NC}"
echo "  docker compose restart noids"
echo ""
