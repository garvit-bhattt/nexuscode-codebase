#!/bin/sh
set -ex

rm -rf /judger/*
mkdir -p /judger/run /judger/spj_src /judger/spj_exe
chmod 777 /judger/run /judger/spj_src /judger/spj_exe

# Specific ownership for the judger
chown compiler:code /judger/run
chmod 711 /judger/run

chown compiler:spj /judger/spj_exe
chmod 710 /judger/spj_exe

# Initialize local container storage directory for dynamic test case mirroring
mkdir -p /test_case_local
export TEST_CASE_DIR=/test_case_local

export WORKER_NUM=4;

# Ensure log directory exists (for other possible logs)
LOG_PATH="${SERVER_LOG_PATH:-/log}"
mkdir -p "$LOG_PATH"

# Dynamically set the SERVICE_URL to the container's unique hostname
export SERVICE_URL="http://$(hostname):8080"

# Log gunicorn errors to stdout/stderr for docker logs
exec gunicorn server:app --workers $WORKER_NUM --threads 4 --error-logfile - --bind 0.0.0.0:8080
