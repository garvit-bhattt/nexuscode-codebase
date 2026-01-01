#!/bin/sh
set -ex

rm -rf /judger/*
mkdir -p /judger/run /judger/spj

chown compiler:code /judger/run
chmod 711 /judger/run

chown compiler:spj /judger/spj
chmod 710 /judger/spj

CPU_CORE_NUM="$(nproc)"
if [ "$CPU_CORE_NUM" -lt 2 ]; then
    export WORKER_NUM=2;
else
    export WORKER_NUM="$CPU_CORE_NUM";
fi

# Ensure log directory exists (for other possible logs)
LOG_PATH="${SERVER_LOG_PATH:-/log}"
mkdir -p "$LOG_PATH"

# Log gunicorn errors to stdout/stderr for docker logs
exec .venv/bin/gunicorn server:app --workers $WORKER_NUM --threads 4 --error-logfile - --bind 0.0.0.0:8080
