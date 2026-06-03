#!/bin/bash
# Clean database restore script with replica mode and orphaned data cleanup
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

POSTGRES_CONTAINER="codebase-judge-system-v1-oj-postgres-1"

echo -e "${BLUE}🔧 Starting clean restore process...${NC}"

# 1. Stop backend and workers
echo -e "${BLUE}🛑 Stopping application services...${NC}"
docker stop codebase-judge-system-v1-oj-backend-1 codebase-judge-system-v1-oj-worker-1 codebase-judge-system-v1-frontend-1 codebase-judge-system-v1-noids-1 codebase-judge-system-v1-judge-server-1 2>/dev/null || true

# 2. Terminate connections to onlinejudge database
echo -e "${BLUE}🔌 Terminating database connections...${NC}"
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='onlinejudge' AND pid <> pg_backend_pid();" 2>/dev/null || true

# 3. Drop onlinejudge database
echo -e "${BLUE}🗑️ Dropping database onlinejudge...${NC}"
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d postgres -c "DROP DATABASE IF EXISTS onlinejudge;"

# 4. Create database onlinejudge
echo -e "${BLUE}🆕 Creating fresh database onlinejudge...${NC}"
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d postgres -c "CREATE DATABASE onlinejudge OWNER onlinejudge;"

# 5. Restore full_backup.sql in replica mode (bypasses constraint checks during load)
echo -e "${BLUE}📦 Restoring from full_backup.sql in replica mode (this will take about a minute)...${NC}"
(echo "SET session_replication_role = 'replica';"; cat full_backup.sql) | docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge > restore_output.log 2>&1 || true

echo -e "${GREEN}✅ Restore completed. Cleaning up orphaned data...${NC}"

# 6. Delete orphaned records that violate foreign key constraints
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge << 'EOF'
-- Purge orphaned users/problems in profiles, submissions, and discussion/contest attempt tables
DELETE FROM user_profile WHERE user_id NOT IN (SELECT id FROM "user");
DELETE FROM acm_contest_rank WHERE user_id NOT IN (SELECT id FROM "user");
DELETE FROM announcement WHERE created_by_id NOT IN (SELECT id FROM "user");
DELETE FROM auditlog_logentry WHERE actor_id NOT IN (SELECT id FROM "user");
DELETE FROM batch_admin WHERE user_id NOT IN (SELECT id FROM "user");
DELETE FROM batch WHERE created_by_id NOT IN (SELECT id FROM "user");
DELETE FROM contest_announcement WHERE created_by_id NOT IN (SELECT id FROM "user");
DELETE FROM contest WHERE created_by_id NOT IN (SELECT id FROM "user");
DELETE FROM contest_user_time_extension WHERE granted_by_id NOT IN (SELECT id FROM "user") OR user_id NOT IN (SELECT id FROM "user");
DELETE FROM django_admin_log WHERE user_id NOT IN (SELECT id FROM "user");
DELETE FROM nexus_project WHERE user_id NOT IN (SELECT id FROM "user");
DELETE FROM notification WHERE actor_id NOT IN (SELECT id FROM "user") OR recipient_id NOT IN (SELECT id FROM "user");
DELETE FROM organization WHERE created_by_id NOT IN (SELECT id FROM "user");
DELETE FROM problem WHERE created_by_id NOT IN (SELECT id FROM "user");
DELETE FROM student_activity WHERE user_id NOT IN (SELECT id FROM "user");
DELETE FROM user_reputation WHERE user_id NOT IN (SELECT id FROM "user");

DELETE FROM contest_attempt_problem_stat WHERE problem_id NOT IN (SELECT id FROM problem);
DELETE FROM problem_tags WHERE problem_id NOT IN (SELECT id FROM problem);
DELETE FROM submission WHERE problem_id NOT IN (SELECT id FROM problem);
DELETE FROM user_profile_batches WHERE userprofile_id NOT IN (SELECT id FROM user_profile);

DELETE FROM discussion_reply WHERE author_id NOT IN (SELECT id FROM "user");
DELETE FROM discussion_thread WHERE author_id NOT IN (SELECT id FROM "user");
DELETE FROM discussion_notification WHERE actor_id NOT IN (SELECT id FROM "user") OR user_id NOT IN (SELECT id FROM "user");
DELETE FROM contest_attempt WHERE user_id NOT IN (SELECT id FROM "user");
DELETE FROM contest_attempt_problem_stat WHERE attempt_id NOT IN (SELECT id FROM contest_attempt);
DELETE FROM discussion_message WHERE user_id NOT IN (SELECT id FROM "user") OR problem_id NOT IN (SELECT id FROM problem);
EOF

# 7. Run database fixes & migration syncs
echo -e "${BLUE}🛠️ Running schema corrections & migration syncs...${NC}"
chmod +x fix-all-db-issues.sh
./fix-all-db-issues.sh

# 8. Verification checks
echo -e "${BLUE}🔍 Verifying restored counts:${NC}"
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge -c "
SELECT 
    (SELECT COUNT(*) FROM \"user\") AS users_count,
    (SELECT COUNT(*) FROM user_profile) AS profiles_count,
    (SELECT COUNT(*) FROM problem) AS problems_count,
    (SELECT COUNT(*) FROM submission) AS submissions_count,
    (SELECT COUNT(*) FROM discussion_thread) AS discussion_threads_count,
    (SELECT COUNT(*) FROM discussion_reply) AS discussion_replies_count;
"

# 9. Start application services
echo -e "${BLUE}🚀 Starting all application services...${NC}"
docker start codebase-judge-system-v1-oj-backend-1 codebase-judge-system-v1-oj-worker-1 codebase-judge-system-v1-frontend-1 codebase-judge-system-v1-noids-1 codebase-judge-system-v1-judge-server-1

echo -e "${GREEN}🎉 Clean restore and startup complete!${NC}"
