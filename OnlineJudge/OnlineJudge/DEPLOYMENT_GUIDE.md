# Production Deployment Guide - NexusCode Online Judge

**Date:** February 2, 2026  
**Architecture Analysis:** Based on complete codebase scan  
**Latest Update:** Phase 16 - Real Name Registration, Streak Calendar Navigation

---

## 🔍 PART 1: COMPLETE SYSTEM COMPONENTS

### **Backend Stack (OnlineJudge/)**

- **Framework:** Django 5.1.3 + Django REST Framework
- **Server:** Daphne (ASGI for WebSocket support via Django Channels)
- **Database:** PostgreSQL 16
- **Cache & Queue:** Redis 6 (3 separate DBs)
  - DB 0: General cache
  - DB 5: Django Channels layer
  - DB default: Dramatiq broker
- **Background Workers:** Dramatiq (email, async tasks)
- **WebSocket:** Django Channels + channels-redis for real-time notifications
- **File Storage:** Local filesystem (`/data` volume)
  - Test cases: `/data/test_case`
  - Uploads: `/data/public/upload`
  - Avatars: `/data/public/avatar`
  - Static files: `/data/static`
  - Logs: `/data/log`

### **Frontend (OnlineJudgeFE/)**

- **Framework:** Vue 2.5 + iView UI + Element UI
- **Build:** Webpack 3 (legacy, requires Node 16)
- **Output:** Static files (`dist/`)
- **Serving:** Nginx reverse proxy
- **Build Command:** `npm run build:legacy`
- **Special Note:** Uses DLL plugin for vendor chunking

### **Judge System (JudgeServer/ + Judger/)**

- **Judge Server:** Python Flask service (runs on port 8080)
- **Judger Binary:** C-based sandbox (compiled from Judger/src/)
- **Communication:** HTTP polling to Django backend
- **Test Cases:** Mounted read-only from `/data/test_case`
- **Runtime:** Requires privileged Docker or seccomp capabilities
- **Workspace:** `/judger` volume for compilation + execution

### **Critical Services Summary**

```
┌─────────────────────────────────────────────────────┐
│  Production Architecture (Single VPS)               │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────┐                              │
│  │   Nginx:80/443   │ ← TLS termination            │
│  │  (oj-nginx)      │                              │
│  └────────┬─────────┘                              │
│           │                                         │
│    ┌──────┴──────┬──────────────┬─────────┐        │
│    │             │              │         │        │
│    ▼             ▼              ▼         ▼        │
│  /dist      /api + /ws      /public   /admin      │
│  (Vue)     (Django)         (static)   (Django)    │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  Django (oj-backend)                         │  │
│  │  - Daphne ASGI server (WebSocket)            │  │
│  │  - REST API endpoints                        │  │
│  │  - Admin panel                               │  │
│  └───────────┬──────────────────────────────────┘  │
│              │                                      │
│  ┌───────────┴──────────────────────────────────┐  │
│  │  Dramatiq Worker (oj-worker)                 │  │
│  │  - Email sending                             │  │
│  │  - Contest notifications                     │  │
│  │  - Background tasks                          │  │
│  └───────────┬──────────────────────────────────┘  │
│              │                                      │
│  ┌───────────┴──────────────────────────────────┐  │
│  │  Judge Server (oj-judge-server)              │  │
│  │  - Code execution sandbox                    │  │
│  │  - Test case runner                          │  │
│  │  - Result reporting                          │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
│  ┌──────────────┐         ┌──────────────┐        │
│  │  PostgreSQL  │         │    Redis     │        │
│  │  (oj-postgres)│         │  (oj-redis)  │        │
│  └──────────────┘         └──────────────┘        │
│                                                     │
│  Persistent Volumes:                                │
│  - postgres-data   (database)                      │
│  - /data           (test cases, uploads, logs)     │
│  - /data/log       (all service logs)              │
└─────────────────────────────────────────────────────┘
```

---

## ❌ PART 2: WHAT CANNOT BE DEPLOYED ON VERCEL

### **These MUST run on VPS:**

1. **Django Backend** ❌
   - Reason: Needs persistent DB connections, WebSocket, file uploads
   - Vercel: Serverless functions only (no persistent connections)

2. **PostgreSQL Database** ❌
   - Reason: Stateful, requires persistent storage
   - Vercel: No built-in database hosting

3. **Redis** ❌
   - Reason: In-memory cache/queue, stateful
   - Vercel: No Redis hosting

4. **Dramatiq Workers** ❌
   - Reason: Long-running background processes
   - Vercel: Functions timeout at 60s (Hobby) / 300s (Pro)

5. **Judge Server** ❌ **CRITICAL**
   - Reason: Executes untrusted code in sandbox, needs kernel capabilities
   - Vercel: No privileged container access, serverless only

6. **File Storage (Test Cases)** ❌
   - Reason: Large files (test cases can be MBs), persistent uploads
   - Vercel: 4.5MB size limit per serverless function

### **Can Deploy on Vercel (But Don't):**

- **Frontend (Vue app)** ✅ Technically possible
  - BUT: Your Nginx config handles `/api` proxy + WebSocket `/ws`
  - Splitting frontend to Vercel = CORS nightmare + WebSocket won't work
  - **Recommendation:** Keep frontend with backend on same VPS via Nginx

---

## 🎯 PART 3: PRODUCTION ARCHITECTURE (SINGLE VPS)

### **Recommended Setup: All-in-One VPS**

**Why Single VPS:**

- You already have `docker-compose.yml` ready
- All services communicate via Docker network (fast, no network overhead)
- Nginx handles routing, TLS, static files
- Cost-effective for solo founder (~$20-40/month)

**Server Resource Requirements:**

### **For Testing / Low Traffic (< 50 concurrent users):**

```
CPU:     2 cores
RAM:     4GB
Storage: 20GB SSD
Cost:    ~$12-24/month
```

**Actual Resource Breakdown (Single Judge):**

- PostgreSQL: ~500MB-1GB RAM
- Redis: ~100MB RAM
- Django backend: ~300-500MB RAM
- Dramatiq worker: ~200MB RAM
- Nginx: ~50MB RAM
- **Judge Server: ~500MB-1GB RAM + 1-2 CPU cores** ⚡
- **Judge0 Stack (Optional): ~2GB RAM (Postgres + Redis + Server + Worker)** 🔒
- **OS + Overhead: ~500MB RAM**

**Total Used: ~4.5-5.5GB RAM, 2-4 CPU cores** → **8GB server recommended for Judge0**

### **For Production / Medium Traffic (100-500 users, 10-50 concurrent submissions):**

```
CPU:     4 cores ⭐ Recommended
RAM:     8GB
Storage: 50GB SSD
Cost:    ~$20-48/month
```

**Why More Resources:**

- **Multiple Judge Servers** (2-3 containers for parallel submissions)
- **Database Growth** (PostgreSQL cache + indexes)
- **Redis Memory** (cached results, session data)
- **Peak Load Handling** (contest spikes)

### **For High Traffic / Multiple Judges (1000+ users, 100+ concurrent submissions):**

```
CPU:     8+ cores
RAM:     16GB+
Storage: 100GB+ SSD
Cost:    ~$80-160/month
```

**Provider Options by Tier:**

**Budget Tier ($12-24/month):**

- Hetzner Cloud CX21: €5.39/mo (2 vCPU, 4GB) ⭐ Best value
- DigitalOcean Basic: $24/mo (2 vCPU, 4GB)
- Contabo VPS S: €4.50/mo (4 vCPU, 8GB) ⚠️ Shared CPU

**Recommended Tier ($20-48/month):**

- Hetzner Cloud CX31: €11.90/mo (2 vCPU, 8GB) ⭐
- Hetzner Cloud CPX21: €16.90/mo (4 vCPU, 8GB) ⭐ Best performance
- DigitalOcean Premium: $48/mo (4 vCPU, 8GB)
- AWS Lightsail: $40/mo (2 vCPU, 8GB)

**Production Tier ($80-160/month):**

- Hetzner Cloud CPX41: €46.90/mo (8 vCPU, 16GB)
- DigitalOcean: $96/mo (8 vCPU, 16GB)
- AWS EC2 t3.xlarge: ~$120/mo (4 vCPU, 16GB)

---

## � SCALING JUDGE SERVERS (Horizontal Scaling)

### **Current Setup: 1 Judge Server**

Your `docker-compose.yml` has **ONE** judge-server container:

```yaml
judge-server:
  image: oj-judge-server:local
  container_name: oj-judge-server
```

**This handles:**

- ~5-10 concurrent submissions
- Sequential processing (one at a time per core)
- **Bottleneck during contests** when 50+ users submit simultaneously

---

### **How to Add More Judges (No Server Upgrade Needed)**

**Step 1:** Modify `docker-compose.yml` to add judge-server-2, judge-server-3:

```yaml
# Keep existing judge-server
judge-server:
  image: oj-judge-server:local
  container_name: oj-judge-server
  restart: unless-stopped
  env_file: .env
  environment:
    BACKEND_URL: ${JUDGE_SERVER_BACKEND_URL:-http://oj-backend:8000/api/judge_server_heartbeat/}
    SERVICE_URL: http://oj-judge-server:8080 # Unique per judge
    TOKEN: ${JUDGE_SERVER_TOKEN:-token123}
  networks:
    - oj-network
  volumes:
    - ./OnlineJudge/data/test_case:/test_case:ro

# Add second judge (same image, different container)
judge-server-2:
  image: oj-judge-server:local
  container_name: oj-judge-server-2
  restart: unless-stopped
  env_file: .env
  environment:
    BACKEND_URL: ${JUDGE_SERVER_BACKEND_URL:-http://oj-backend:8000/api/judge_server_heartbeat/}
    SERVICE_URL: http://oj-judge-server-2:8080 # Different URL
    TOKEN: ${JUDGE_SERVER_TOKEN:-token123}
  networks:
    - oj-network
  volumes:
    - ./OnlineJudge/data/test_case:/test_case:ro

# Add third judge (for contests)
judge-server-3:
  image: oj-judge-server:local
  container_name: oj-judge-server-3
  restart: unless-stopped
  env_file: .env
  environment:
    BACKEND_URL: ${JUDGE_SERVER_BACKEND_URL:-http://oj-backend:8000/api/judge_server_heartbeat/}
    SERVICE_URL: http://oj-judge-server-3:8080 # Different URL
    TOKEN: ${JUDGE_SERVER_TOKEN:-token123}
  networks:
    - oj-network
  volumes:
    - ./OnlineJudge/data/test_case:/test_case:ro
```

**Step 2:** Start new judges:

```bash
docker compose up -d judge-server-2 judge-server-3
```

**Step 3:** Verify all judges registered:

```bash
# Check Django admin: http://your-domain/admin/judge/judge_server/
# OR via shell:
docker compose exec oj-backend python manage.py shell
>>> from judge.models import JudgeServer
>>> JudgeServer.objects.all()
# Should show 3 judge servers
```

---

### **Resource Impact of Adding Judges:**

**1 Judge Server:**

- RAM: ~500MB-1GB
- CPU: 1-2 cores (during execution)

**2 Judge Servers (same VPS):**

- RAM: ~1GB-2GB total
- CPU: 2-4 cores (can run 2 submissions in parallel)
- **Recommended:** 4GB RAM, 2 vCPU minimum

**3 Judge Servers (same VPS):**

- RAM: ~1.5GB-3GB total
- CPU: 4+ cores (3 parallel submissions)
- **Recommended:** 8GB RAM, 4 vCPU

**4+ Judge Servers:**

- **Split to separate VPS** (see Multi-Server Setup below)

---

### **When to Add More Judges:**

**Symptoms you need more judges:**

- ✅ Submissions stuck in "Pending" for > 10 seconds
- ✅ Contest starts → submission queue backlog
- ✅ CPU usage constantly at 90%+ on VPS
- ✅ Users complaining about slow judging

**Rule of Thumb:**

- **1 judge** = ~10 concurrent submissions
- **2 judges** = ~20 concurrent submissions
- **3 judges** = ~30 concurrent submissions

**Your system auto-balances** submissions across available judges (round-robin).

---

### **Multi-Server Setup (For > 1000 Users)**

**Separate VPS for Judges:**

**Server 1 (Main - 2 vCPU, 4GB):**

- PostgreSQL
- Redis
- Django Backend
- Nginx
- Dramatiq Worker

**Server 2 (Judges Only - 4 vCPU, 8GB):**

- judge-server-1
- judge-server-2
- judge-server-3
- judge-server-4

**Configuration:**

```bash
# On Judge Server VPS, update .env:
JUDGE_SERVER_BACKEND_URL=http://main-server-ip:8000/api/judge_server_heartbeat/
JUDGE_SERVER_SERVICE_URL=http://judge-server-vps-ip:8080

# On Main Server, allow connections:
# Update firewall to allow Judge Server IP on port 8000
sudo ufw allow from <judge-server-ip> to any port 8000
```

---

## 💡 RECOMMENDED SCALING PATH

**Phase 1: Solo Founder / Testing**

- **Server:** Hetzner CX21 (2 vCPU, 4GB) - €5.39/mo
- **Judges:** 1 judge server
- **Capacity:** 50 users, 10 concurrent submissions

**Phase 2: Small Community (100-300 users)**

- **Server:** Hetzner CPX21 (4 vCPU, 8GB) - €16.90/mo
- **Judges:** 2-3 judge servers (same VPS)
- **Capacity:** 300 users, 30 concurrent submissions

**Phase 3: Growing Platform (500-1000 users)**

- **Main Server:** Hetzner CPX31 (4 vCPU, 16GB) - €30.90/mo
- **Judge Server:** Hetzner CPX21 (4 vCPU, 8GB) - €16.90/mo
- **Judges:** 4 judge servers (separate VPS)
- **Capacity:** 1000 users, 50+ concurrent submissions

**Phase 4: High Traffic (1000+ users, contests)**

- **Load Balancer:** Nginx on separate VPS
- **Main Servers:** 2x redundant (auto-failover)
- **Judge Cluster:** 8+ judge servers
- **Database:** Separate PostgreSQL server with replicas
- **Cost:** ~€200-300/mo

**Start small (€5-12/mo), scale as you grow!**

---

## �📋 PART 4: EXACT DEPLOYMENT STEPS

### **Prerequisites Checklist**

- [ ] VPS with Ubuntu 22.04 (root access)
- [ ] Domain name (e.g., `nexuscode.dev`)
- [ ] DNS A record pointing to VPS IP
- [ ] SSH key access to server

---

### **STEP 1: Initial Server Setup**

```bash
# SSH into your VPS
ssh root@your-vps-ip

# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose V2
apt install docker-compose-plugin -y

# Verify installation
docker --version
docker compose version  # Note: 'compose' not 'docker-compose'

# Create non-root user (optional but recommended)
adduser oj
usermod -aG docker oj
usermod -aG sudo oj

# Switch to oj user
su - oj
```

---

### **STEP 2: Clone Repository**

```bash
# Install git if not present
sudo apt install git -y

# Clone your repo
cd ~
git clone https://github.com/AVPthegreat/nexuscode-codebase.git
cd nexuscode-codebase

# Verify structure
ls -la
# Should see: OnlineJudge/, OnlineJudgeFE/, JudgeServer/, Judger/, docker-compose.yml
```

---

### **STEP 3: Build Judge Server Image**

**⚠️ CRITICAL:** This must be built BEFORE docker-compose

```bash
# Navigate to Judger directory
cd ~/nexuscode-codebase/Judger

# Build the judger binary (C compilation)
mkdir build && cd build
cmake ..
make && make install

# Go back to JudgeServer
cd ~/nexuscode-codebase/JudgeServer

# Build the judge server image
docker build -t oj-judge-server:local .

# Verify image exists
docker images | grep oj-judge-server
# Should show: oj-judge-server   local   <image-id>   <time>   <size>
```

---

### **STEP 4: Configure Environment Variables**

```bash
cd ~/nexuscode-codebase

# Copy example env file
cp .env.example .env

# Edit with your production values
nano .env
```

**Required `.env` Configuration:**

```bash
# ==========================================
# DATABASE CONFIGURATION
# ==========================================
POSTGRES_DB=onlinejudge
POSTGRES_USER=onlinejudge_prod
POSTGRES_PASSWORD=CHANGE_ME_STRONG_PASSWORD_HERE_12345
POSTGRES_HOST_PORT=5435  # External port (keep or change)

# ==========================================
# REDIS CONFIGURATION
# ==========================================
REDIS_HOST=oj-redis
REDIS_PORT=6379
REDIS_HOST_PORT=6380  # External port

# ==========================================
# DJANGO CONFIGURATION
# ==========================================
OJ_ENV=production
DEBUG=0  # MUST be 0 in production

# CRITICAL: Set your actual domain(s)
ALLOWED_HOSTS=nexuscode.dev,www.nexuscode.dev,your-vps-ip
TRUSTED_ORIGINS=https://nexuscode.dev,https://www.nexuscode.dev

# ==========================================
# JUDGE SERVER SECURITY
# ==========================================
# CRITICAL: Change this to a strong random token
JUDGE_SERVER_TOKEN=your-super-secret-judge-token-change-me-$(openssl rand -hex 32)

# Judge server URLs (use container names)
JUDGE_SERVER_BACKEND_URL=http://oj-backend:8000/api/judge_server_heartbeat/
JUDGE_SERVER_SERVICE_URL=http://oj-judge-server:8080

# ==========================================
# OPTIONAL: EMAIL CONFIGURATION (for notifications)
# ==========================================
# EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
# EMAIL_HOST=smtp.gmail.com
# EMAIL_PORT=587
# EMAIL_USE_TLS=True
# EMAIL_HOST_USER=your-email@gmail.com
# EMAIL_HOST_PASSWORD=your-app-password
```

**Generate Secret Key:**

```bash
# Create data directory structure
mkdir -p OnlineJudge/data/config
mkdir -p OnlineJudge/data/log
mkdir -p OnlineJudge/data/test_case
mkdir -p OnlineJudge/data/public/upload
mkdir -p OnlineJudge/data/public/avatar
mkdir -p OnlineJudge/data/static

# Generate Django secret key
python3 -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())" > OnlineJudge/data/config/secret.key

# Verify it was created
cat OnlineJudge/data/config/secret.key
```

---

### **STEP 5: Build Frontend**

**⚠️ CRITICAL:** Frontend must be built BEFORE starting Nginx

```bash
cd ~/nexuscode-codebase/OnlineJudgeFE

# Install Node.js 16 (required for this legacy build)
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt install -y nodejs

# Verify version
node --version  # Should be v16.x.x

# Install dependencies
npm install

# Build DLL (vendor bundle)
npm run build:dll

# Build production bundle
NODE_OPTIONS=--openssl-legacy-provider npm run build

# Verify dist/ was created
ls -la dist/
# Should see: index.html, static/, admin/
```

---

### **STEP 6: Start All Services**

```bash
cd ~/nexuscode-codebase

# Pull required base images
docker compose pull

# Build backend and nginx images
docker compose build

# Start all services in detached mode
docker compose up -d

# Check all containers are running
docker compose ps
```

**Expected Output:**

```
NAME                IMAGE                  STATUS         PORTS
oj-backend          oj-backend:latest      Up (healthy)   0.0.0.0:8000->8000/tcp
oj-judge-server     oj-judge-server:local  Up             -
oj-nginx            oj-nginx:latest        Up             0.0.0.0:8080->80/tcp
oj-postgres         postgres:16-alpine     Up (healthy)   0.0.0.0:5435->5432/tcp
oj-redis            redis:6-alpine         Up             0.0.0.0:6380->6379/tcp
oj-worker           oj-backend:latest      Up (healthy)   -
```

---

### **STEP 7: Run Database Migrations**

```bash
# Wait for PostgreSQL to be ready (check logs)
docker compose logs -f postgres
# Wait for: "database system is ready to accept connections"

# Run migrations
docker compose exec oj-backend python manage.py migrate

# Create superuser (admin account)
docker compose exec oj-backend python manage.py createsuperuser
# Follow prompts: username, email, password

# Collect static files (admin panel CSS/JS)
docker compose exec oj-backend python manage.py collectstatic --noinput
```

---

### **STEP 8: Verify Services**

```bash
# Check all container logs
docker compose logs --tail=50

# Test backend API
curl http://localhost:8000/api/website
# Should return JSON: {"success": true, ...}

# Test frontend
curl -I http://localhost:8080
# Should return: HTTP/1.1 200 OK

# Test judge server heartbeat
docker compose exec oj-backend python manage.py shell
>>> from judge.dispatcher import JudgeDispatcher
>>> JudgeDispatcher().get_judge_server()
# Should show judge server info (not empty)
>>> exit()

# Check worker is processing tasks
docker compose logs oj-worker
# Should see: "Dramatiq worker started"
```

---

### **STEP 9: Setup TLS/SSL (Production Domain)**

**Option A: Manual Certbot (Recommended)**

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx -y

# Stop nginx container temporarily
docker compose stop oj-nginx

# Get SSL certificate
sudo certbot certonly --standalone -d nexuscode.dev -d www.nexuscode.dev

# Certificates will be saved to:
# /etc/letsencrypt/live/nexuscode.dev/fullchain.pem
# /etc/letsencrypt/live/nexuscode.dev/privkey.pem

# Update docker-compose.yml to mount certificates
nano docker-compose.yml
```

Add to `oj-nginx` service:

```yaml
volumes:
  - ./OnlineJudge/data:/data
  - ./OnlineJudgeFE/dist:/app/dist
  - /etc/letsencrypt:/etc/letsencrypt:ro # Add this line
```

Update Nginx config:

```bash
nano OnlineJudge/deploy/nginx/nginx.conf
```

Add SSL server block:

```nginx
server {
    listen 80;
    server_name nexuscode.dev www.nexuscode.dev;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name nexuscode.dev www.nexuscode.dev;

    ssl_certificate /etc/letsencrypt/live/nexuscode.dev/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/nexuscode.dev/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    client_max_body_size 200M;

    # Rest of your existing location blocks...
    location / {
        root /app/dist;
        try_files $uri $uri/ /index.html;
        expires -1;
    }

    location /public {
        root /data;
    }

    location /api {
        proxy_pass http://backend;
        # ... rest of proxy config
    }

    # WebSocket support
    location /ws {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Update exposed port in docker-compose.yml
nano docker-compose.yml
```

Change oj-nginx ports:

```yaml
ports:
  - "80:80"
  - "443:443" # Add this
```

```bash
# Rebuild and restart nginx
docker compose up -d --build oj-nginx

# Setup auto-renewal
sudo crontab -e
# Add: 0 3 * * * certbot renew --quiet && docker compose -f /home/oj/nexuscode-codebase/docker-compose.yml restart oj-nginx
```

**Option B: Use Cloudflare (Free SSL)**

1. Add your domain to Cloudflare
2. Set DNS to proxied (orange cloud)
3. Cloudflare handles SSL automatically
4. Keep Nginx on port 80 only
5. Update `TRUSTED_ORIGINS` in `.env` to use `https://`

---

### **STEP 10: Firewall Configuration**

```bash
# Install UFW (Uncomplicated Firewall)
sudo apt install ufw -y

# Allow SSH (CRITICAL - do this first!)
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Verify rules
sudo ufw status
```

---

## ⚠️ WHAT WILL BREAK IF YOU DO IT WRONG

### **1. Judge Server Image Not Built**

**Error:**

```
Error response from daemon: pull access denied for oj-judge-server
```

**Fix:** Build image manually with `docker build -t oj-judge-server:local ./JudgeServer`

### **2. Secret Key Missing**

**Error:**

```
django.core.exceptions.ImproperlyConfigured: The SECRET_KEY setting must not be empty
```

**Fix:** Create `OnlineJudge/data/config/secret.key` with random string

### **3. Frontend Not Built**

**Error:** Nginx shows 404 or empty page
**Fix:** Run `npm run build` in OnlineJudgeFE/, verify `dist/` exists

### **4. Database Not Migrated**

**Error:** 500 errors on all API calls
**Fix:** Run `docker compose exec oj-backend python manage.py migrate`

### **5. ALLOWED_HOSTS Mismatch**

**Error:** 400 Bad Request
**Fix:** Add your domain to `ALLOWED_HOSTS` in `.env`

### **6. Judge Server Token Mismatch**

**Error:** Judge server shows "unauthorized" in logs
**Fix:** Ensure `JUDGE_SERVER_TOKEN` matches in both `.env` and judge server config

### **7. Test Cases Directory Empty**

**Error:** All submissions fail with "test case not found"
**Fix:** Upload test cases to `OnlineJudge/data/test_case/<problem_id>/`

### **8. WebSocket Not Working**

**Error:** Real-time notifications don't work
**Fix:** Ensure Nginx has `/ws` location block with `upgrade` headers

### **9. Dramatiq Worker Not Running**

**Error:** Emails not sent, background tasks stuck
**Fix:** Check `docker compose logs oj-worker`, restart if needed

### **10. PostgreSQL Data Lost on Restart**

**Error:** All data disappears after `docker compose down`
**Fix:** Ensure volume mount `./OnlineJudge/data/postgres:/var/lib/postgresql/data` exists

---

## 📊 MONITORING & MAINTENANCE

### **Check Service Health**

```bash
# All services status
docker compose ps

# Backend logs (last 100 lines)
docker compose logs --tail=100 oj-backend

# Judge server logs
docker compose logs --tail=100 judge-server

# Worker logs
docker compose logs --tail=100 oj-worker

# Database logs
docker compose logs --tail=100 postgres

# Nginx access logs
docker compose exec oj-nginx cat /data/log/nginx_access.log | tail -50
```

### **Restart Individual Service**

```bash
docker compose restart oj-backend
docker compose restart oj-nginx
docker compose restart judge-server
```

### **Update Application Code**

```bash
cd ~/nexuscode-codebase
git pull origin main

# Rebuild backend if code changed
docker compose build oj-backend

# Rebuild frontend if code changed
cd OnlineJudgeFE
NODE_OPTIONS=--openssl-legacy-provider npm run build
cd ..

# Restart services
docker compose up -d --no-deps --build oj-backend oj-nginx
```

### **Database Backup**

```bash
# Backup
docker compose exec postgres pg_dump -U onlinejudge_prod onlinejudge > backup_$(date +%Y%m%d).sql

# Restore
docker compose exec -T postgres psql -U onlinejudge_prod onlinejudge < backup_20260104.sql
```

---

## 🚀 DEPLOYMENT CHECKLIST

- [ ] VPS provisioned with Ubuntu 22.04
- [ ] Docker and Docker Compose installed
- [ ] Repository cloned
- [ ] Judge server image built (`oj-judge-server:local`)
- [ ] `.env` file configured with production values
- [ ] Secret key generated in `OnlineJudge/data/config/secret.key`
- [ ] Frontend built (`dist/` directory exists)
- [ ] All containers started with `docker compose up -d`
- [ ] Database migrations run
- [ ] Superuser created
- [ ] Static files collected
- [ ] SSL/TLS certificate installed
- [ ] Firewall configured (UFW)
- [ ] Domain DNS pointing to VPS IP
- [ ] Test submission works end-to-end

---

## 📞 TROUBLESHOOTING

### **Container Won't Start**

```bash
# Check specific container logs
docker compose logs <container-name>

# Check if port is already in use
sudo netstat -tulpn | grep <port>

# Restart all services
docker compose down && docker compose up -d
```

### **High CPU Usage**

```bash
# Check which container is using CPU
docker stats

# Judge server CPU spikes are normal during submissions
# If PostgreSQL is high, check slow queries:
docker compose exec postgres psql -U onlinejudge_prod -d onlinejudge -c "SELECT * FROM pg_stat_activity WHERE state = 'active';"
```

### **Disk Space Full**

```bash
# Check disk usage
df -h

# Clean Docker images/containers
docker system prune -a

# Clean old logs
rm -rf OnlineJudge/data/log/*.log.old
```

---

## 🆕 RECENT FEATURE UPDATES (February 2026)

### **Phase 15: Streak Calendar Navigation**

- Users can now navigate to previous months in the daily streak calendar
- Navigation limited to user's join date (no empty months)
- Located in the Problem List sidebar

### **Phase 16: Real Name Registration**

- Registration form now collects user's real name
- Real names are displayed in Admin Panel → User Management
- Backend serializer and API updated for the new field

### **Auto-Scaling Scripts**

New scripts in `scripts/` directory:

- `autoscaler.py`: Monitors Redis queue and scales Judge0 workers automatically
- `health-check.sh`: Verifies all services are running correctly
- `scale-workers.sh`: Manual worker scaling utility

**Usage:**

```bash
# Start autoscaler in background
screen -dmS autoscaler python3 scripts/autoscaler.py

# Manual health check
./scripts/health-check.sh

# Scale workers manually
./scripts/scale-workers.sh 3  # Scale to 3 workers
```

---

## 🎉 FINAL VERIFICATION

After deployment, test these:

1. **Frontend:** Visit https://nexuscode.dev → Should load homepage
2. **Login:** Create account → Should work
3. **Admin:** Visit https://nexuscode.dev/admin → Should load Django admin
4. **Problem:** Create a problem with test cases
5. **Submit:** Submit a solution → Should execute and show result
6. **Notification:** Like a post → Should see real-time notification bell update
7. **Contest:** Create contest → Should appear in list
8. **WebSocket:** Open browser console → Should see WebSocket connection in Network tab

---

**Deployment Complete! 🎊**

Your production environment is now running at:

- **Frontend:** https://nexuscode.dev
- **API:** https://nexuscode.dev/api
- **Admin:** https://nexuscode.dev/admin
- **WebSocket:** wss://nexuscode.dev/ws

**Next Steps:**

1. Upload test cases for problems
2. Configure email SMTP for notifications
3. Setup monitoring (optional: Sentry, Prometheus)
4. Create backups automation
5. Document API for external integrations
