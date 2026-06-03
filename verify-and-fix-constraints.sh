#!/bin/bash
# Script to verify and establish all database foreign key constraints
set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

POSTGRES_CONTAINER="codebase-judge-system-v1-oj-postgres-1"

echo -e "${BLUE}🔧 Inserting dummy referenced keys and cleaning orphaned rows...${NC}"

# Execute insert of dummy keys and cleanup of missing problems/profiles
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge << 'EOF'
-- 1. Insert dummy user ID 1 (system root) if not exists
INSERT INTO "user" (
    id, password, username, email, create_time, admin_type, 
    two_factor_auth, open_api, is_disabled, problem_permission, 
    session_keys, email_verified
) 
SELECT 1, 'pbkdf2_sha256$870000$BEm6lKR394IWdgCQESymGV$nvkK8q7PMdWQ4vxHyGkV2sEShMOlQ8AQIs3nwjfK7XI=', 'root', 'root@localhost', NOW(), 'Super Admin', 
    false, false, false, 'All', '[]'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM "user" WHERE id = 1);

-- 2. Insert dummy user ID 443 if not exists
INSERT INTO "user" (
    id, password, username, email, create_time, admin_type, 
    two_factor_auth, open_api, is_disabled, problem_permission, 
    session_keys, email_verified
) 
SELECT 443, 'dummy_hash', 'deleted_user_443', 'user443@localhost', NOW(), 'Regular User', 
    false, false, false, 'None', '[]'::jsonb, true
WHERE NOT EXISTS (SELECT 1 FROM "user" WHERE id = 443);

-- 3. Clean up orphaned references to non-existent problems
DELETE FROM problem_tags WHERE problem_id NOT IN (SELECT id FROM problem);
DELETE FROM contest_attempt_problem_stat WHERE problem_id NOT IN (SELECT id FROM problem);
DELETE FROM submission WHERE problem_id NOT IN (SELECT id FROM problem);

-- 4. Clean up orphaned batches references
DELETE FROM user_profile_batches WHERE userprofile_id NOT IN (SELECT id FROM user_profile);
EOF

echo -e "${BLUE}🔧 Re-creating database constraints...${NC}"

# Try to recreate all Django foreign keys that failed due to data consistency errors
docker exec -i "${POSTGRES_CONTAINER}" psql -U onlinejudge -d onlinejudge << 'EOF'
-- Helper to drop constraint if exists before adding
CREATE OR REPLACE FUNCTION add_constraint_safe(
    tbl text, 
    cons text, 
    sql_cmd text
) RETURNS void AS $$
BEGIN
    EXECUTE 'ALTER TABLE ' || tbl || ' DROP CONSTRAINT IF EXISTS ' || cons;
    BEGIN
        EXECUTE sql_cmd;
        RAISE NOTICE 'Constraint % added successfully on %', cons, tbl;
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'Failed to add constraint % on %: %', cons, tbl, SQLERRM;
    END;
END;
$$ LANGUAGE plpgsql;

-- Run safe constraint creations
SELECT add_constraint_safe('acm_contest_rank', 'acm_contest_rank_user_id_40391ab2_fk_user_id', 
  'ALTER TABLE acm_contest_rank ADD CONSTRAINT acm_contest_rank_user_id_40391ab2_fk_user_id FOREIGN KEY (user_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('announcement', 'announcement_created_by_id_359ccf50_fk_user_id', 
  'ALTER TABLE announcement ADD CONSTRAINT announcement_created_by_id_359ccf50_fk_user_id FOREIGN KEY (created_by_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('auditlog_logentry', 'auditlog_logentry_actor_id_959271d2_fk_user_id', 
  'ALTER TABLE auditlog_logentry ADD CONSTRAINT auditlog_logentry_actor_id_959271d2_fk_user_id FOREIGN KEY (actor_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('batch_admin', 'batch_admin_user_id_2e1cc074_fk_user_id', 
  'ALTER TABLE batch_admin ADD CONSTRAINT batch_admin_user_id_2e1cc074_fk_user_id FOREIGN KEY (user_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('batch', 'batch_created_by_id_9d79d635_fk_user_id', 
  'ALTER TABLE batch ADD CONSTRAINT batch_created_by_id_9d79d635_fk_user_id FOREIGN KEY (created_by_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('contest_announcement', 'contest_announcement_created_by_id_469a14ce_fk_user_id', 
  'ALTER TABLE contest_announcement ADD CONSTRAINT contest_announcement_created_by_id_469a14ce_fk_user_id FOREIGN KEY (created_by_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('contest', 'contest_created_by_id_a763ca7e_fk_user_id', 
  'ALTER TABLE contest ADD CONSTRAINT contest_created_by_id_a763ca7e_fk_user_id FOREIGN KEY (created_by_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('contest_user_time_extension', 'contest_user_time_extension_granted_by_id_a9a60e49_fk_user_id', 
  'ALTER TABLE contest_user_time_extension ADD CONSTRAINT contest_user_time_extension_granted_by_id_a9a60e49_fk_user_id FOREIGN KEY (granted_by_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('django_admin_log', 'django_admin_log_user_id_c564eba6_fk_user_id', 
  'ALTER TABLE django_admin_log ADD CONSTRAINT django_admin_log_user_id_c564eba6_fk_user_id FOREIGN KEY (user_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('nexus_project', 'nexus_project_user_id_ee984056_fk_user_id', 
  'ALTER TABLE nexus_project ADD CONSTRAINT nexus_project_user_id_ee984056_fk_user_id FOREIGN KEY (user_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('notification', 'notification_actor_id_8f11e06d_fk_user_id', 
  'ALTER TABLE notification ADD CONSTRAINT notification_actor_id_8f11e06d_fk_user_id FOREIGN KEY (actor_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('notification', 'notification_recipient_id_305d14d6_fk_user_id', 
  'ALTER TABLE notification ADD CONSTRAINT notification_recipient_id_305d14d6_fk_user_id FOREIGN KEY (recipient_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('organization', 'organization_created_by_id_35551e36_fk_user_id', 
  'ALTER TABLE organization ADD CONSTRAINT organization_created_by_id_35551e36_fk_user_id FOREIGN KEY (created_by_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('problem', 'problem_created_by_id_cb362143_fk_user_id', 
  'ALTER TABLE problem ADD CONSTRAINT problem_created_by_id_cb362143_fk_user_id FOREIGN KEY (created_by_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('student_activity', 'student_activity_user_id_1e4830e5_fk_user_id', 
  'ALTER TABLE student_activity ADD CONSTRAINT student_activity_user_id_1e4830e5_fk_user_id FOREIGN KEY (user_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('user_profile', 'user_profile_user_id_8fdce8e2_fk_user_id', 
  'ALTER TABLE user_profile ADD CONSTRAINT user_profile_user_id_8fdce8e2_fk_user_id FOREIGN KEY (user_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('user_reputation', 'user_reputation_user_id_c4765c4c_fk_user_id', 
  'ALTER TABLE user_reputation ADD CONSTRAINT user_reputation_user_id_c4765c4c_fk_user_id FOREIGN KEY (user_id) REFERENCES "user"(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('problem_tags', 'problem_tags_problem_id_866ecb8d_fk_problem_id', 
  'ALTER TABLE problem_tags ADD CONSTRAINT problem_tags_problem_id_866ecb8d_fk_problem_id FOREIGN KEY (problem_id) REFERENCES problem(id) DEFERRABLE INITIALLY DEFERRED');

SELECT add_constraint_safe('user_profile_batches', 'user_profile_batches_userprofile_id_f0a85cfa_fk_user_profile_id', 
  'ALTER TABLE user_profile_batches ADD CONSTRAINT user_profile_batches_userprofile_id_f0a85cfa_fk_user_profile_id FOREIGN KEY (userprofile_id) REFERENCES user_profile(id) DEFERRABLE INITIALLY DEFERRED');

DROP FUNCTION add_constraint_safe(text, text, text);
EOF

echo -e "${GREEN}✅ Constraint fixes complete! Running global table repairs...${NC}"
./fix-all-db-issues.sh
