#!/bin/bash
cd OnlineJudge
export POSTGRES_HOST=127.0.0.1
export POSTGRES_PORT=5433
export POSTGRES_DB=onlinejudge
export POSTGRES_USER=onlinejudge
export POSTGRES_PASSWORD=onlinejudge
export REDIS_HOST=127.0.0.1
export REDIS_PORT=6381
export REDIS_PASSWORD="ChangeThisToSecureRedisP@ss2024!"
export OJ_ENV=production
export DATA_DIR=$(pwd)/data
export PYTHONUNBUFFERED=1
python3 manage.py runserver 0.0.0.0:8000 --noreload
