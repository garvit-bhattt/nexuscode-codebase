#!/bin/bash
set -e

echo "🔍 Checking for missing tables and fixing..."

# The backup marked migration 0017 as applied but didn't include the actual table.
# We need to either: fake-reverse the migration and re-apply, or create the table directly.

# Approach: Delete the migration records for the affected migrations, then re-run migrate
echo "📝 Removing stale migration records for account app (0017+)..."
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d onlinejudge -c "
DELETE FROM django_migrations WHERE app='oj_account' AND name IN (
  '0017_admin_activity_log',
  '0018_report_card_models',
  '0019_healthalert_studentactivity',
  '0020_alter_adminactivitylog_id_alter_healthalert_id_and_more',
  '0021_alter_adminactivitylog_table'
);
"

# Also check if the tables exist already (some might, some might not)
echo "🔍 Checking which tables exist..."
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d onlinejudge -c "
SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename IN (
  'account_adminactivitylog', 'health_alert', 'student_activity'
);
"

echo "🔄 Re-running migrations to create missing tables..."
docker exec -i codebase-judge-system-v1-oj-backend-1 python3 manage.py migrate oj_account

echo "✅ Done! Missing tables should now be created."

# Verify
echo "🔍 Verifying tables exist..."
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d onlinejudge -c "
SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename IN (
  'account_adminactivitylog', 'health_alert', 'student_activity'
);
"

# Also check problem count
echo "📊 Checking data..."
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d onlinejudge -c "SELECT count(*) AS problem_count FROM problem;"
docker exec -i codebase-judge-system-v1-oj-postgres-1 psql -U onlinejudge -d onlinejudge -c "SELECT count(*) AS user_count FROM \"user\";"
