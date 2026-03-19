#!/bin/bash
#
# NexusCode - Manual Worker Scaling
# ==================================
# Quick script to manually scale Judge0 workers
#
# Usage:
#   ./scripts/scale-workers.sh 3      # Scale to 3 workers
#   ./scripts/scale-workers.sh        # Show current count
#   ./scripts/scale-workers.sh --dev 3    # Force dev mode
#   ./scripts/scale-workers.sh --prod 3   # Force prod mode
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Auto-detect environment based on running containers
detect_env() {
    if docker ps --format '{{.Names}}' | grep -q "oj-dev-"; then
        echo "dev"
    else
        echo "prod"
    fi
}

# Parse arguments
ENV_MODE=""
TARGET=""

while [[ $# -gt 0 ]]; do
    case $1 in
        --dev)
            ENV_MODE="dev"
            shift
            ;;
        --prod)
            ENV_MODE="prod"
            shift
            ;;
        *)
            TARGET="$1"
            shift
            ;;
    esac
done

# Auto-detect if not specified
if [ -z "$ENV_MODE" ]; then
    ENV_MODE=$(detect_env)
fi

# Set variables based on environment
if [ "$ENV_MODE" = "dev" ]; then
    COMPOSE_FILE="${PROJECT_ROOT}/docker-compose.dev.yml"
    PROJECT_NAME="oj-dev"
    SERVICE_NAME="judge0-worker"
    FILTER_NAME="oj-dev.*judge0-worker"
    echo -e "${BLUE}📍 Mode: Development${NC}"
else
    COMPOSE_FILE="${PROJECT_ROOT}/docker-compose.yml"
    PROJECT_NAME="oj"
    SERVICE_NAME="judge0-worker"
    FILTER_NAME="oj.*judge0-worker"
    echo -e "${BLUE}📍 Mode: Production${NC}"
fi

show_current() {
    echo -e "${BLUE}📊 Current Judge0 Workers:${NC}"
    docker ps --filter "name=${FILTER_NAME}" --format "   • {{.Names}} ({{.Status}})"
    echo ""
    count=$(docker ps --filter "name=${FILTER_NAME}" --format "{{.Names}}" | wc -l | tr -d ' ')
    echo -e "${GREEN}Total: ${count} worker(s) running${NC}"
}

scale_to() {
    target=$1
    echo -e "${YELLOW}⚙️  Scaling to ${target} worker(s)...${NC}"
    
    cd "$PROJECT_ROOT"
    docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" up -d --scale "${SERVICE_NAME}=${target}" --no-recreate "$SERVICE_NAME" 2>&1
    
    echo -e "${GREEN}✅ Scaled to ${target} worker(s)${NC}"
    echo ""
    show_current
}

# Main
if [ -z "$TARGET" ]; then
    show_current
else
    if ! [[ "$TARGET" =~ ^[0-9]+$ ]]; then
        echo "❌ Error: Please provide a number (e.g., ./scale-workers.sh 3)"
        exit 1
    fi
    
    if [ "$TARGET" -lt 1 ] || [ "$TARGET" -gt 10 ]; then
        echo "❌ Error: Worker count must be between 1 and 10"
        exit 1
    fi
    
    scale_to "$TARGET"
fi
