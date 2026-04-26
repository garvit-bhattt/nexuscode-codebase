#!/bin/bash
# Fix missing notification database tables
# These tables are defined in notification/models.py but migrations are being skipped

echo "Creating missing notification database tables..."

docker exec nexus_v2-postgres-1 psql -U onlinejudge -d onlinejudge -c "
-- Notification table
CREATE TABLE IF NOT EXISTS notification (
    id SERIAL PRIMARY KEY,
    notification_type VARCHAR(30) NOT NULL,
    category VARCHAR(20) NOT NULL DEFAULT 'system',
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    is_seen BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    recipient_id INTEGER NOT NULL REFERENCES \"user\"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    actor_id INTEGER REFERENCES \"user\"(id) ON DELETE SET NULL DEFERRABLE INITIALLY DEFERRED,
    contest_id INTEGER REFERENCES contest(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
    discussion_reply_id INTEGER, -- Adding as generic integer if discussion app is not fully synced
    discussion_thread_id INTEGER
);

-- Notification preference table
CREATE TABLE IF NOT EXISTS notification_preference (
    id SERIAL PRIMARY KEY,
    contest_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    discussion_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    submission_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    system_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    email_notifications BOOLEAN NOT NULL DEFAULT FALSE,
    user_id INTEGER NOT NULL UNIQUE REFERENCES \"user\"(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED
);

-- Indexes
CREATE INDEX IF NOT EXISTS notification_recipient_id_idx ON notification(recipient_id);
CREATE INDEX IF NOT EXISTS notification_created_at_idx ON notification(created_at DESC);
CREATE INDEX IF NOT EXISTS notification_is_read_idx ON notification(is_read);
CREATE INDEX IF NOT EXISTS notification_is_seen_idx ON notification(is_seen);
CREATE INDEX IF NOT EXISTS notification_type_idx ON notification(notification_type);
"

echo ""
echo "Verifying tables exist..."
docker exec oj-postgres psql -U onlinejudge -d onlinejudge -c "SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename IN ('notification', 'notification_preference') ORDER BY tablename;"

echo ""
echo "Done! Notification tables are now created."
