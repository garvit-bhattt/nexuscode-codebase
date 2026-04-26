# Auth & Contest Traffic Hardening Plan

## Context
- Target event load: up to **500 real users** logging in and submitting during a **90-minute DSA contest**.
- Key risk: bot/noid bursts and shared-IP NAT groups causing authentication throttling spikes.

## Final Upgrade Set (8 Steps)

### 1) Multi-layer auth throttling (NAT-safe)
Implemented composite throttles for login and register:
- Per IP login: `30 burst`, `10/min sustained`
- Per username login: `8 burst`, `8/min sustained`
- Per IP+username login: `12 burst`, `12/min sustained`
- Register explicit throttles (IP + IP+username)

**Effect:** protects from brute-force while allowing legitimate traffic, especially under mixed IP distributions.

---

### 2) Noid lane isolation
Noids now use dedicated request markers (`X-Noid-Token`, `X-Noid-Client`) and are throttled in separate keys/scope.

**Effect:** noid auth load does not consume human login budgets.

---

### 3) Progressive controls
Added staged controls on repeated login failures:
1. short cooldown window
2. captcha requirement
3. stronger verification path (2FA requirement if user account has 2FA enabled)

**Effect:** slows attacks without punishing normal first/second login mistakes.

---

### 4) Explicit register protection
Register endpoint now has both backend auth-throttle checks and edge guardrails.

**Effect:** register can no longer bypass stricter login policy and flood the backend.

---

### 5) Noid auth pacing + single-flight queue
Noids already include global and endpoint-level auth gates with jitter/backoff and serialized gate reservation.

**Effect:** prevents synchronized noid waves from causing request storms.

---

### 6) Noid submission policy cap
Noid submission rate is capped by env (`NOID_MAX_SUBMISSIONS_PER_HOUR`, default `10`).

**Effect:** keeps bot pressure in a safe envelope (`8–10/hour/noid`) even if admin config is higher.

---

### 7) Edge rate-limit hardening (Nginx)
Added explicit auth zones:
- `/api/login`: dedicated auth zone with high burst for NAT safety
- `/api/register`: raised burst from very low values to production-safe threshold

**Effect:** edge shield smooths sudden spikes while avoiding unfair lockouts for shared-IP groups.

---

### 8) Observability + rollout control flags
Added dedicated auth logger (`nexus.auth`) and feature-flag style settings for thresholds/tuning.

**Effect:** operations can tune without code changes and observe throttle/cooldown/captcha behavior in logs.

---

## 500-User Contest Risk Analysis

### If users are mostly on separate IPs
- Composite throttles rarely trigger for valid login attempts.
- Main bottleneck shifts to backend DB/session throughput and judge queue, not auth throttling.

### If users are partly on shared IPs (campus/office Wi-Fi)
- NAT-safe design avoids one strict per-IP wall.
- Per-username and IP+username keys preserve usability while controlling abuse.

### Expected behavior during first 5–10 minutes
- Some cooldown/captcha prompts can appear for repeatedly wrong credentials.
- Correct credentials should continue flowing due pair/user-level headroom.

## Operational Checklist Before Contest
1. Confirm `IP_HEADER` and proxy forwarding are correct (`X-Real-IP` / `X-Forwarded-For`).
2. Ensure `NOID_SERVICE_TOKEN` is set identically in backend + noids.
3. Watch `nexus.auth` logs for:
   - `AUTH_THROTTLED`
   - `AUTH_FAIL`
   - `AUTH_SUCCESS`
4. Keep noids submission cap at `10/hour` during contest.
5. Keep noids active but limited; human lane is the priority.

## Tuning Knobs (No Code Changes)
- `AUTH_LOGIN_IP_CAPACITY`, `AUTH_LOGIN_IP_FILL_RATE`
- `AUTH_LOGIN_USER_CAPACITY`, `AUTH_LOGIN_USER_FILL_RATE`
- `AUTH_LOGIN_PAIR_CAPACITY`, `AUTH_LOGIN_PAIR_FILL_RATE`
- `AUTH_COOLDOWN_THRESHOLD`, `AUTH_COOLDOWN_SECONDS`
- `AUTH_CAPTCHA_THRESHOLD`, `AUTH_TFA_THRESHOLD`
- `NOID_LOGIN_CAPACITY`, `NOID_LOGIN_FILL_RATE`
- `NOID_MAX_SUBMISSIONS_PER_HOUR`

## Rollback Strategy
- Disable progressive layer: `AUTH_PROGRESSIVE_ENABLED=false`
- Disable auth engine: `AUTH_THROTTLE_ENABLED=false` (temporary emergency only)
- Keep legacy decorators and edge global limits as fallback guardrails.
