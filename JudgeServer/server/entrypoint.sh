#!/bin/sh
set -ex

rm -rf /judger/*
mkdir -p /judger/run /judger/spj

chown compiler:code /judger/run
chmod 711 /judger/run

chown compiler:spj /judger/spj
chmod 777 /judger/spj

export WORKER_NUM=4;

# Ensure log directory exists (for other possible logs)
LOG_PATH="${SERVER_LOG_PATH:-/log}"
mkdir -p "$LOG_PATH"

# Log gunicorn errors to stdout/stderr for docker logs
exec .venv/bin/gunicorn server:app --workers $WORKER_NUM --threads 4 --error-logfile - --bind 0.0.0.0:8080
