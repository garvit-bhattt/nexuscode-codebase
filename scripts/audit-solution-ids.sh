#!/bin/bash
#
# Audit solution file IDs against the live problem bank.
# Shows which solution files are valid, invalid, or hard-blocked.
#
# Usage:
#   ./scripts/audit-solution-ids.sh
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
echo -e "${CYAN}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║       Solution ID Audit                           ║${NC}"
echo -e "${CYAN}╚═══════════════════════════════════════════════════╝${NC}"
echo ""

cd "$PROJECT_ROOT"

NOID_TOKEN="${NOID_TOKEN:-nexuscode-noid-secret-123}"

python3 -c "
import json, urllib.request, glob, os

# Hard-blocked IDs (must match runner.ts)
HARD_BLOCKED = {'1', '9', '10', '11', '53', '54', '60'}

# Scan solution files
ids = set()
langs = {}
for p in glob.glob('noids/data/solutions/*.txt'):
    parts = os.path.basename(p).split('.')
    pid = parts[0]
    lang = parts[1] if len(parts) > 2 else 'unknown'
    ids.add(pid)
    langs.setdefault(pid, set()).add(lang)

# Fetch problem-id-map from backend
try:
    req = urllib.request.Request(
        'http://localhost/api/admin/noid/problem-id-map',
        headers={'X-Noid-Token': '${NOID_TOKEN}'}
    )
    data = json.load(urllib.request.urlopen(req, timeout=10))
    payload = data.get('data') or {}
    by_id = payload.get('by_id', {})
    by_display = payload.get('by_display_id', {})
    valid = set(by_id.keys()) | set(by_display.keys())
except Exception as e:
    print(f'ERROR: Could not fetch problem-id-map: {e}')
    exit(1)

overlap = sorted(ids & valid, key=lambda x: (not x.isdigit(), int(x) if x.isdigit() else x))
invalid = sorted(ids - valid - HARD_BLOCKED)
hard_blocked_present = sorted(ids & HARD_BLOCKED)
bi_lang = [i for i in overlap if {'python3', 'cpp'}.issubset(langs.get(i, set()))]

print(f'Total solution IDs:    {len(ids)}')
print(f'Backend problem IDs:   {len(by_id)} numeric + {len(by_display)} display')
print(f'Valid overlap:         {len(overlap)}')
print(f'  - Python3 + C++:    {len(bi_lang)}')
print(f'Invalid (no backend):  {len(invalid)}')
print(f'Hard-blocked present:  {len(hard_blocked_present)}')
print()

if invalid:
    print('INVALID IDs (solution files exist but no matching backend problem):')
    for pid in invalid:
        file_langs = ', '.join(sorted(langs.get(pid, set())))
        print(f'  {pid} ({file_langs})')
    print()

if hard_blocked_present:
    print('HARD-BLOCKED IDs (permanent deny list):')
    for pid in hard_blocked_present:
        print(f'  {pid}')
    print()

if not invalid and not hard_blocked_present:
    print('All solution files are valid!')
"

echo ""
echo -e "${GREEN}Audit complete.${NC}"
echo ""
