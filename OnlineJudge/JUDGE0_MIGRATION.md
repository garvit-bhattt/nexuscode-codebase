# Judge0 Migration Guide

> **Current Engine:** INTERNAL (oj-judge-server)  
> **Status:** Working perfectly at 1ms response times  
> **Date:** 2026-02-11

## Why We're on INTERNAL

Judge0 was never properly configured. The INTERNAL engine (custom JudgeServer) works reliably and is faster for our use case.

## Known Judge0 Bugs to Fix Before Switching

### 1. Wrong Environment Variables (docker-compose.yml)

The Judge0 official image expects `DATABASE_URL` and `REDIS_URL`, not our custom names.

```yaml
# ❌ CURRENT (broken)
judge0:
  environment:
    JUDGE0_REDIS_URL: redis://judge0-redis:6379/0
    JUDGE0_DB_URL: postgres://judge0:judge0-password-change-me@judge0-db:5432/judge0

# ✅ FIX
judge0:
  environment:
    REDIS_URL: redis://judge0-redis:6379/0
    DATABASE_URL: postgres://judge0:judge0-password-change-me@judge0-db:5432/judge0
```

### 2. Wrong Worker Command (docker-compose.yml)

The `judge0/judge0:latest` image changed its internal structure. The worker script path `/api/scripts/worker` no longer exists.

```yaml
# ❌ CURRENT (broken)
judge0-worker:
  command: ["./scripts/worker"]

# ✅ FIX: Find the correct path by running:
# docker run --rm judge0/judge0:latest find / -name "worker" -type f 2>/dev/null
# Then update the command accordingly.
# Alternative: pin to a known working version instead of :latest
```

### 3. Privileged Mode Required

Judge0 worker needs `privileged: true` for its `isolate` sandbox. Verify your VPS kernel supports cgroup v1/v2.

### 4. Version Pinning

Pin Judge0 to a specific version instead of `:latest` to avoid breaking changes:

```yaml
judge0:
  image: judge0/judge0:1.13.1 # or whatever version is current and tested
```

## How to Switch Back to Judge0

1. Fix the issues above in `docker-compose.yml`
2. Change `.env`: `JUDGE_ENGINE=JUDGE0`
3. Rebuild: `docker compose down && docker compose up -d`
4. Test with a simple submission

## Architecture Note

The switching logic lives in:

- **Settings:** `OnlineJudge/oj/settings.py` (line ~293) — `JUDGE_ENGINE` variable
- **Dispatcher:** `OnlineJudge/judge/dispatcher.py` — `JudgeDispatcher` vs `Judge0Dispatcher`
- **Views:** `OnlineJudge/submission/views/oj.py` — Routes submissions based on `settings.JUDGE_ENGINE`
