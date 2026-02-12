#!/bin/bash
# ============================================
# NexusCode Submission Load Test Runner
# ============================================
# Tests the FULL judging pipeline: login → submit code → judge → results
#
# Prerequisites:
#   1. JMeter installed: brew install jmeter
#   2. Throttling disabled on VPS (or it'll rate-limit after 10 submissions)
#   3. Valid test user credentials
#
# Usage:
#   ./run_submission_loadtest.sh [username] [password]
#   ./run_submission_loadtest.sh avpthegreat mypassword
#
# Or run individual tiers:
#   ./run_submission_loadtest.sh avpthegreat mypassword 3   # Run only Tier 3
# ============================================

set -e

USERNAME="${1:-avpthegreat}"
PASSWORD="${2:-Anant@2004}"
TIER="${3:-all}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
JMX_FILE="$SCRIPT_DIR/NexusCode_SubmissionLoadTest.jmx"
RESULTS_DIR="$SCRIPT_DIR/loadtest_results/submission_$(date +%Y%m%d_%H%M%S)"

mkdir -p "$RESULTS_DIR"

echo "╔══════════════════════════════════════════════════╗"
echo "║   NexusCode Submission Load Test                 ║"
echo "║   Target: https://app.nexuscode.codes            ║"
echo "║   User: $USERNAME                                ║"
echo "║   Results: $RESULTS_DIR                          ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# Check JMeter is installed
if ! command -v jmeter &> /dev/null; then
    echo "❌ JMeter not found. Install with: brew install jmeter"
    exit 1
fi

run_tier() {
    local tier=$1
    local threads=$2
    local loops=$3
    local rampup=$4
    local desc=$5

    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🔥 TIER $tier: $desc"
    echo "   Threads: $threads | Loops: $loops | Ramp-up: ${rampup}s"
    echo "   Expected requests: ~$((threads * loops * 5))"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

    jmeter -n -t "$JMX_FILE" \
        -JCookieManager.save.cookies=true \
        -Jthreads=$threads \
        -Jloops=$loops \
        -Jrampup=$rampup \
        -Jusername=$USERNAME \
        -Jpassword=$PASSWORD \
        -l "$RESULTS_DIR/tier${tier}_results.jtl" \
        -j "$RESULTS_DIR/tier${tier}_jmeter.log" \
        -e -o "$RESULTS_DIR/tier${tier}_report"

    echo ""
    echo "✅ Tier $tier complete. Report: $RESULTS_DIR/tier${tier}_report/index.html"
    echo ""

    if [ "$tier" -lt 5 ] && [ "$TIER" = "all" ]; then
        echo "⏳ Cooling down 10 seconds before next tier..."
        sleep 10
    fi
}

# ============================================
# TIER DEFINITIONS
# ============================================
# Tier | Threads | Loops | Ramp-up | Description
# -----+---------+-------+---------+------------
#  1   |    5    |   3   |    5    | Baseline (sanity check)
#  2   |   20    |   5   |   10    | Normal classroom
#  3   |   50    |  10   |   15    | Contest scenario
#  4   |  100    |  20   |   20    | Breakpoint finder
#  5   |  200    |  30   |   30    | Heavy load
#  6   |  300    |  30   |   40    | CPU saturation (max stress)
#  7   |  500    |  20   |   50    | Breaking point hunt
#  8   |  750    |  15   |   60    | Absolute ceiling
#  9   |  1000   |  10   |   70    | The Boss Level
#  10  |  1250   |   8   |   80    | Absolute Max
# ============================================

case "$TIER" in
    1) run_tier 1 5 3 5 "Baseline (sanity check)" ;;
    2) run_tier 2 20 5 10 "Normal classroom load" ;;
    3) run_tier 3 50 10 15 "Contest scenario" ;;
    4) run_tier 4 100 20 20 "Breakpoint finder" ;;
    5) run_tier 5 200 30 30 "Heavy load - 6-replica stress" ;;
    6) run_tier 6 300 30 40 "CPU saturation - max stress" ;;
    7) run_tier 7 500 20 50 "Breaking point hunt - 500 users" ;;
    8) run_tier 8 750 15 60 "Absolute ceiling - 750 users" ;;
    9) run_tier 9 1000 10 70 "The Boss Level - 1,000 users" ;;
    10) run_tier 10 1250 8 80 "Pushing the Envelope - 1,250 users" ;;
    all)
        echo "🚀 Running ALL tiers sequentially..."
        echo ""
        run_tier 1 5 3 5 "Baseline (sanity check)"
        run_tier 2 20 5 10 "Normal classroom load"
        run_tier 3 50 10 15 "Contest scenario"
        run_tier 4 100 20 20 "Breakpoint finder"

        echo ""
        echo "⚠️  TIER 5 WARNING: This WILL push the server hard."
        echo "    Press ENTER to continue, or Ctrl+C to stop here."
        read -r

        run_tier 5 200 30 30 "Heavy load - 6-replica stress"

        echo ""
        echo "⚠️  TIER 6 WARNING: Max CPU saturation test."
        echo "    Press ENTER to continue, or Ctrl+C to stop here."
        read -r

        run_tier 6 300 30 40 "CPU saturation - max stress"
        run_tier 7 500 20 50 "Breaking point hunt - 500 users"
        run_tier 8 750 15 60 "Absolute ceiling - 750 users"
        run_tier 9 1000 10 70 "The Boss Level - 1,000 users"
        run_tier 10 1250 8 80 "Pushing the Envelope - 1,250 users"
        ;;
    *)
        echo "Usage: $0 [username] [password] [tier|all]"
        echo "  Tiers: 1-10 (1=Small, 10=Extreme)"
        exit 1
        ;;
esac

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║   ✅ ALL TESTS COMPLETE                          ║"
echo "║   Results: $RESULTS_DIR                          ║"
echo "║                                                  ║"
echo "║   To view HTML reports:                          ║"
echo "║   open $RESULTS_DIR/tier1_report/index.html      ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""
echo "🏥 If server crashed, recover with:"
echo "   docker compose down"
echo "   docker run --rm -v \$(pwd)/OnlineJudge/data/postgres:/var/lib/postgresql/data postgres:16-alpine chown -R 70:70 /var/lib/postgresql/data"
echo "   docker run --rm -v \$(pwd)/OnlineJudge/data/postgres:/var/lib/postgresql/data postgres:16-alpine chmod 700 /var/lib/postgresql/data"
echo "   docker compose up -d"