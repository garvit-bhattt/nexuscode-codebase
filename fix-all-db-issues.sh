#!/bin/bash
# Comprehensive Database Auto-Fix Script for NexusCode Development Mode
# Resolves missing migration tables (e.g. account_adminactivitylog), custom tables, and user profiles.

set -e

# Container names (development mode)
POSTGRES_CONTAINER="codebase-judge-system-v1-oj-postgres-1"
BACKEND_CONTAINER="codebase-judge-system-v1-oj-backend-1"

echo "🔍 Validating containers are running..."
if ! docker ps --filter "name=${POSTGRES_CONTAINER}" --format '{{.Names}}' | grep -q "${POSTGRES_CONTAINER}"; then
    echo "❌ Error: Postgres container ${POSTGRES_CONTAINER} is not running."
    exit 1
fi
if ! docker ps --filter "name=${BACKEND_CONTAINER}" --format '{{.Names}}' | grep -q "${BACKEND_CONTAINER}"; then
    echo "❌ Error: Backend container ${BACKEND_CONTAINER} is not running."
    exit 1
fi

echo "🟢 Containers found. Starting database repair..."
echo ""

# 1. Fix Django Admin Activity Log / oj_account Migration Tables
echo "📝 Removing stale migration records for account app (0017+)..."
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge -c "
DELETE FROM django_migrations WHERE app='oj_account' AND name IN (
  '0017_admin_activity_log',
  '0018_report_card_models',
  '0019_healthalert_studentactivity',
  '0020_alter_adminactivitylog_id_alter_healthalert_id_and_more',
  '0021_alter_adminactivitylog_table'
);
"

echo "🔄 Running Django migrations for oj_account to create missing tables..."
docker exec -i "${BACKEND_CONTAINER}" python3 manage.py migrate oj_account

# 2. Check and Create Custom Database Tables (contest_attempt, discussion_message, etc.)
echo ""
echo "🛠️ Creating custom tables if they do not exist..."
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge -c "
-- Contest attempt tables
CREATE TABLE IF NOT EXISTS contest_attempt (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES \"user\"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    contest_id INTEGER NOT NULL REFERENCES contest(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    attempt_no INTEGER NOT NULL DEFAULT 1,
    started BOOLEAN NOT NULL DEFAULT FALSE,
    started_at TIMESTAMP WITH TIME ZONE,
    finished_at TIMESTAMP WITH TIME ZONE,
    fullscreen_exit_count INTEGER NOT NULL DEFAULT 0,
    violations JSONB NOT NULL DEFAULT '[]',
    UNIQUE (user_id, contest_id, attempt_no)
);

CREATE TABLE IF NOT EXISTS contest_attempt_problem_stat (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER NOT NULL REFERENCES contest_attempt(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    problem_id INTEGER NOT NULL REFERENCES problem(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    attempts INTEGER NOT NULL DEFAULT 0,
    best_result INTEGER NOT NULL DEFAULT 0,
    passed_cases INTEGER NOT NULL DEFAULT 0,
    total_cases INTEGER NOT NULL DEFAULT 0,
    score INTEGER NOT NULL DEFAULT 0,
    UNIQUE (attempt_id, problem_id)
);

-- Discussion table
CREATE TABLE IF NOT EXISTS discussion_message (
    id SERIAL PRIMARY KEY,
    problem_id INTEGER NOT NULL REFERENCES problem(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    user_id INTEGER NOT NULL REFERENCES \"user\"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    username VARCHAR(32) NOT NULL,
    message TEXT NOT NULL,
    create_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS contest_attempt_user_id_idx ON contest_attempt(user_id);
CREATE INDEX IF NOT EXISTS contest_attempt_contest_id_idx ON contest_attempt(contest_id);
CREATE INDEX IF NOT EXISTS contest_attempt_started_at_idx ON contest_attempt(started_at DESC);
CREATE INDEX IF NOT EXISTS contest_attempt_problem_stat_attempt_id_idx ON contest_attempt_problem_stat(attempt_id);
CREATE INDEX IF NOT EXISTS contest_attempt_problem_stat_problem_id_idx ON contest_attempt_problem_stat(problem_id);
CREATE INDEX IF NOT EXISTS discussion_message_problem_id_idx ON discussion_message(problem_id);
CREATE INDEX IF NOT EXISTS discussion_message_user_id_idx ON discussion_message(user_id);
CREATE INDEX IF NOT EXISTS discussion_message_create_time_idx ON discussion_message(create_time DESC);
"

# 3. Create missing user profiles for any user records
echo ""
echo "👤 Creating missing UserProfile records..."
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge -c "
INSERT INTO user_profile (
    user_id, acm_problems_status, oi_problems_status, 
    avatar, accepted_number, submission_number, total_score, real_name
)
SELECT 
    u.id, '{}', '{}', '/public/avatar/default.png', 0, 0, 0, ''
FROM \"user\" u
LEFT JOIN user_profile up ON u.id = up.user_id
WHERE up.id IS NULL;
"

# 4. Final verification
echo ""
echo "📊 Verification check:"
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge -c "
SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename IN (
  'account_adminactivitylog', 'health_alert', 'student_activity', 'contest_attempt', 'contest_attempt_problem_stat', 'discussion_message'
) ORDER BY tablename;
"

docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge -c "
SELECT 
    (SELECT COUNT(*) FROM problem) AS problems_count,
    (SELECT COUNT(*) FROM \"user\") AS users_count,
    (SELECT COUNT(*) FROM user_profile) AS profiles_count;
"

echo "🎉 Database sync & repair complete! Please reload the login page and try logging in again."
