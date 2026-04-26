# Contest Live Runbook (500 Users / 90 Minutes)

## Purpose
Use this runbook during the contest to keep login and submission paths stable, detect issues early, and apply safe rollback/tuning actions.

## Current Baseline (Validated)
Window: recent 30-minute soak

- Backend health check: `python manage.py check` = OK (0 issues)
- Backend submissions: **172 / 30 min** (~5.7 per minute)
- Backend logins: **55 / 30 min**
- Backend registers: **50 / 30 min**
- Noids recorded submissions: **154 / 30 min**
- Auth protections observed:
  - `AUTH_FAIL` events incrementing as expected
  - `AUTH_THROTTLED scope=human_user_login` triggered on bursted bad-login test

Interpretation: protections are active and submission flow remains healthy under current bot + auth traffic.

---

## T-30 Minutes Checklist
1. Confirm backend healthy:
   - `docker exec nexus_v2-oj-backend-1 python manage.py check`
2. Confirm services are up:
   - `docker ps --format '{{.Names}}'`
3. Confirm auth telemetry is flowing:
   - `docker logs --since 10m nexus_v2-oj-backend-1 2>&1 | grep -E 'AUTH_FAIL|AUTH_THROTTLED|AUTH_SUCCESS' | tail -n 100`
4. Confirm submissions are flowing:
   - `docker logs --since 10m nexus_v2-oj-backend-1 2>&1 | grep -c 'POST /api/submission'`
5. Confirm noids are active but not crashing:
   - `docker logs --since 10m nexus_v2-noids-1 2>&1 | grep -E 'Wrong submission|Correct submission|Error|ECONNREFUSED' | tail -n 120`

---

## Live Monitoring (Every 5 Minutes)
1. Submission throughput
   - `docker logs --since 5m nexus_v2-oj-backend-1 2>&1 | grep -c 'POST /api/submission'`
2. Auth pressure
   - `docker logs --since 5m nexus_v2-oj-backend-1 2>&1 | grep -c 'POST /api/login'`
   - `docker logs --since 5m nexus_v2-oj-backend-1 2>&1 | grep -c 'POST /api/register'`
3. Auth throttle behavior
   - `docker logs --since 5m nexus_v2-oj-backend-1 2>&1 | grep -E 'AUTH_THROTTLED|auth-cooldown|throtlle-error' | tail -n 80`
4. Edge path checks
   - `docker logs --since 5m nexus-proxy 2>&1 | grep -E 'POST /api/login|POST /api/register' | tail -n 100`

---

## Alert Thresholds
### Green
- Submission count stays near expected contest pattern.
- `AUTH_THROTTLED` appears mainly on abusive/repeated-fail patterns.
- No backend crash traces, no repeated `ECONNREFUSED` from noids.

### Yellow (Tune, do not panic)
- Submission count drops >30% from recent 15-minute baseline.
- `AUTH_THROTTLED` grows rapidly for normal users (not only obvious abuse).
- Repeated noid auth retries or registration churn spike.

Action in Yellow:
1. Reduce noid pressure first:
   - lower `NOID_MAX_SUBMISSIONS_PER_HOUR`
2. Relax human login slightly if false positives appear:
   - increase `AUTH_LOGIN_IP_CAPACITY`
   - increase `AUTH_LOGIN_PAIR_CAPACITY`
3. Keep progressive controls enabled.

### Red (Protect contest core path)
- Submission path stalls or near-zero submissions for >3–5 minutes.
- Widespread login failures for real users despite valid credentials.
- Backend instability (health checks fail or error spikes sustained).

Action in Red (ordered):
1. Minimize/stop noid pressure immediately.
2. Temporarily relax auth strictness for humans (capacity/rate knobs).
3. If still blocked, temporary emergency toggle:
   - `AUTH_PROGRESSIVE_ENABLED=false` (first)
   - `AUTH_THROTTLE_ENABLED=false` (last resort, shortest possible duration)
4. Re-enable protections gradually once traffic normalizes.

---

## Primary Tuning Knobs
Backend auth:
- `AUTH_LOGIN_IP_CAPACITY`, `AUTH_LOGIN_IP_FILL_RATE`
- `AUTH_LOGIN_USER_CAPACITY`, `AUTH_LOGIN_USER_FILL_RATE`
- `AUTH_LOGIN_PAIR_CAPACITY`, `AUTH_LOGIN_PAIR_FILL_RATE`
- `AUTH_REGISTER_IP_CAPACITY`, `AUTH_REGISTER_IP_FILL_RATE`
- `AUTH_REGISTER_PAIR_CAPACITY`, `AUTH_REGISTER_PAIR_FILL_RATE`
- `AUTH_COOLDOWN_THRESHOLD`, `AUTH_COOLDOWN_SECONDS`
- `AUTH_CAPTCHA_THRESHOLD`, `AUTH_TFA_THRESHOLD`
- `AUTH_PROGRESSIVE_ENABLED`, `AUTH_THROTTLE_ENABLED`

Noid lane:
- `NOID_SERVICE_TOKEN`
- `NOID_LOGIN_CAPACITY`, `NOID_LOGIN_FILL_RATE`
- `NOID_REGISTER_CAPACITY`, `NOID_REGISTER_FILL_RATE`
- `NOID_MAX_SUBMISSIONS_PER_HOUR`

Edge nginx (already configured):
- `/api/login` limited by `login_limit`
- `/api/register` limited by `register_limit`

---

## Post-Contest Review
Collect and compare:
1. Total submissions vs expected
2. Total login/register requests
3. Count of `AUTH_THROTTLED` and top scopes
4. Any user-impact windows and mitigation applied

Use findings to tune capacities before the next event.