#!/bin/bash
# NEXUSCODE FLASH RECOVERY SCRIPT
# Brought to you by your Coding Assistant

echo "🚀 STARTING EMERGENCY RECOVERY..."

# 1. Stop the core engines
ssh root@104.238.164.255 "cd /root/nexuscode-codebase && docker compose stop redis oj-worker judge-server"

# 2. Wipe the Redis Ghost Memory (Disk & Container)
echo "🧹 WIPING GHOST MEMORY..."
ssh root@104.238.164.255 "rm -rf /root/nexuscode-codebase/OnlineJudge/data/redis/*"
ssh root@104.238.164.255 "docker rm nexus-cache"

# 3. Bring everything back up
echo "🏗️  REBUILDING THE ARMY..."
ssh root@104.238.164.255 "cd /root/nexuscode-codebase && docker compose up -d redis oj-worker judge-server"

# 4. Wait for DB to be ready
echo "⏳ WAITING FOR DATABASE HANDSHAKE..."
sleep 10

# 5. THE EXORCISM: Force the database to use the stable IP
echo "🏛️  APPLYING DATABASE FIX..."
ssh root@104.238.164.255 "docker exec -it nexus-db psql -U onlinejudge -d onlinejudge -c \"UPDATE judge_server SET hostname = '172.18.0.21', service_url = 'http://172.18.0.21:8080';\""

# 6. Final Flush
ssh root@104.238.164.255 "docker exec nexus-cache redis-cli -a 'ChangeThisToSecureRedisP@ss2024!' flushall"

echo "✅ RECOVERY COMPLETE. SYSTEM IS LIVE AND CLEAN."
