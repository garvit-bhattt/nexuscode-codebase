#!/bin/bash
# Comprehensive Database Auto-Fix Script for NexusCode Development Mode
# Resolves missing migration tables (e.g. account_adminactivitylog) via raw SQL,
# then restores Django migration history to prevent InconsistentMigrationHistory errors.

set -e

# Container names (development mode)
POSTGRES_CONTAINER="codebase-judge-system-v1-oj-postgres-1"

echo "🟢 Starting database repair (using raw SQL + migration history sync)..."
echo ""

# Run all schema corrections directly in PostgreSQL
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge << 'EOF'
-- 1. Create account_adminactivitylog table
CREATE TABLE IF NOT EXISTS account_adminactivitylog (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    action VARCHAR(20) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id VARCHAR(100) NOT NULL,
    resource_name VARCHAR(255) NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent VARCHAR(500) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    user_id INTEGER REFERENCES "user"(id) ON DELETE SET NULL DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX IF NOT EXISTS account_adminactivitylog_user_id_idx ON account_adminactivitylog(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS account_adminactivitylog_action_idx ON account_adminactivitylog(action, timestamp DESC);

-- 2. Add streak columns to user_profile if they do not exist
ALTER TABLE user_profile ADD COLUMN IF NOT EXISTS current_streak INTEGER NOT NULL DEFAULT 0;
ALTER TABLE user_profile ADD COLUMN IF NOT EXISTS last_activity_date DATE;
ALTER TABLE user_profile ADD COLUMN IF NOT EXISTS longest_streak INTEGER NOT NULL DEFAULT 0;

-- 3. Create student_activity table
CREATE TABLE IF NOT EXISTS student_activity (
    id BIGSERIAL PRIMARY KEY,
    activity_type VARCHAR(30) NOT NULL,
    description VARCHAR(255) NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX IF NOT EXISTS student_activity_user_id_idx ON student_activity(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS student_activity_type_idx ON student_activity(activity_type, timestamp DESC);

-- 4. Create health_alert table
CREATE TABLE IF NOT EXISTS health_alert (
    id BIGSERIAL PRIMARY KEY,
    severity VARCHAR(10) NOT NULL,
    alert_type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    resolved BOOLEAN NOT NULL DEFAULT FALSE,
    acknowledged_by_id INTEGER REFERENCES "user"(id) ON DELETE SET NULL DEFERRABLE INITIALLY DEFERRED,
    user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX IF NOT EXISTS health_alert_user_id_idx ON health_alert(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS health_alert_severity_ack_idx ON health_alert(severity, acknowledged);

-- 5. Create other custom attempt tables if they do not exist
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

CREATE TABLE IF NOT EXISTS discussion_message (
    id SERIAL PRIMARY KEY,
    problem_id INTEGER NOT NULL REFERENCES problem(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    user_id INTEGER NOT NULL REFERENCES \"user\"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    username VARCHAR(32) NOT NULL,
    message TEXT NOT NULL,
    create_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS contest_attempt_user_id_idx ON contest_attempt(user_id);
CREATE INDEX IF NOT EXISTS contest_attempt_contest_id_idx ON contest_attempt(contest_id);
CREATE INDEX IF NOT EXISTS contest_attempt_started_at_idx ON contest_attempt(started_at DESC);
CREATE INDEX IF NOT EXISTS contest_attempt_problem_stat_attempt_id_idx ON contest_attempt_problem_stat(attempt_id);
CREATE INDEX IF NOT EXISTS contest_attempt_problem_stat_problem_id_idx ON contest_attempt_problem_stat(problem_id);
CREATE INDEX IF NOT EXISTS discussion_message_problem_id_idx ON discussion_message(problem_id);
CREATE INDEX IF NOT EXISTS discussion_message_user_id_idx ON discussion_message(user_id);
CREATE INDEX IF NOT EXISTS discussion_message_create_time_idx ON discussion_message(create_time DESC);

-- 6. Insert UserProfile for any user records missing one
INSERT INTO user_profile (
    user_id, acm_problems_status, oi_problems_status, 
    avatar, accepted_number, submission_number, total_score, real_name
)
SELECT 
    u.id, '{}', '{}', '/public/avatar/default.png', 0, 0, 0, ''
FROM "user" u
LEFT JOIN user_profile up ON u.id = up.user_id
WHERE up.id IS NULL;

-- 7. Sync Django Migration history so Django knows they are resolved
DELETE FROM django_migrations WHERE app='oj_account' AND name IN (
  '0017_admin_activity_log',
  '0018_report_card_models',
  '0019_healthalert_studentactivity',
  '0020_alter_adminactivitylog_id_alter_healthalert_id_and_more',
  '0021_alter_adminactivitylog_table'
);

INSERT INTO django_migrations (app, name, applied) 
VALUES 
  ('oj_account', '0017_admin_activity_log', NOW()),
  ('oj_account', '0018_report_card_models', NOW()),
  ('oj_account', '0019_healthalert_studentactivity', NOW()),
  ('oj_account', '0020_alter_adminactivitylog_id_alter_healthalert_id_and_more', NOW()),
  ('oj_account', '0021_alter_adminactivitylog_table', NOW());
EOF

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
