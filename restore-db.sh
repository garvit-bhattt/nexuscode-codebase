#!/bin/bash
set -e

echo "🛑 Stopping app services..."
docker stop codebase-judge-system-v1-oj-backend-1 codebase-judge-system-v1-oj-worker-1 codebase-judge-system-v1-frontend-1 codebase-judge-system-v1-noids-1 codebase-judge-system-v1-judge-server-1 codebase-judge-system-v1-dozzle-1 2>/dev/null || true

echo "🔌 Terminating DB connections..."
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='onlinejudge' AND pid <> pg_backend_pid();" 2>/dev/null || true

echo "🗑️  Dropping database..."
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d postgres -c "DROP DATABASE IF EXISTS onlinejudge;"

echo "🆕 Creating fresh database..."
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d postgres -c "CREATE DATABASE onlinejudge OWNER onlinejudge;"

echo "📦 Restoring from full_backup.sql (3GB — this will take a few minutes)..."
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d onlinejudge < full_backup.sql 2>&1 | tail -5

echo "🚀 Restarting app services..."
docker start codebase-judge-system-v1-oj-backend-1 codebase-judge-system-v1-oj-worker-1 codebase-judge-system-v1-frontend-1 codebase-judge-system-v1-noids-1 codebase-judge-system-v1-judge-server-1 codebase-judge-system-v1-dozzle-1

echo "✅ Done! Database restored and services restarted."
