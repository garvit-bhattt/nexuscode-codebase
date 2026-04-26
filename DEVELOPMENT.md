# 🚀 Development Setup Guide - Hot Reload Mode

## Overview

Instead of restarting the entire system after every edit, you can now use **Development Mode** which provides:

✅ **Frontend Hot Module Reload (HMR)** - See Vue changes instantly (no browser refresh needed)
✅ **Backend Auto-reload** - Django dev server reloads on Python file changes
✅ **No Container Restarts** - Just save your file and see updates
✅ **Full Developer Experience** - Debugging, logging, and faster iteration

---

## Quick Start (30 seconds)

### 1. First Time Setup

```bash
cd /Users/anantvardhanpandey/Desktop/codebase-judge-system-v1

# Make startup script executable
chmod +x startup-dev.sh

# Start development environment
./startup-dev.sh
```

### 2. Open in Browser

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:8000
- **Admin Panel**: http://localhost:8000/admin

---

## How It Works

### Frontend (Vue.js) - Hot Module Reload

When you edit a Vue component (`.vue` file) in `OnlineJudgeFE/src/`:

1. You save the file
2. Vue dev server detects the change
3. Changes are **sent to your browser via HMR**
4. Component updates **without page reload**

**Benefits:**
- Vue components update instantly
- Component state is preserved
- No full page refresh needed

### Backend (Django) - Auto-reload

When you edit a Python file (`.py`) in `OnlineJudge/`:

1. You save the file
2. Django's `runserver` detects the change
3. Server **restarts automatically**
4. New code is ready immediately

**Benefits:**
- No manual server restart needed
- Changes apply within seconds
- Great for API changes, views, models, etc.

---

## Development Workflow

### Scenario 1: Editing Frontend Vue Component

```bash
# File: OnlineJudgeFE/src/pages/oj/views/contest/ContestList.vue

# 1. Make changes to template/script/style
# 2. Save file (Ctrl+S)
# 3. Switch to http://localhost:8080 in browser
# 4. See changes immediately (HMR magic! ✨)
```

### Scenario 2: Editing Backend API Endpoint

```bash
# File: OnlineJudge/contest/views/oj.py

# 1. Modify a view function or add new endpoint
# 2. Save file (Ctrl+S)
# 3. Check backend logs: docker-compose -f docker-compose.dev.yml logs -f backend
# 4. You'll see "Watching for file changes..."
# 5. Server auto-restarts - API is ready to use
```

### Scenario 3: Editing Contest List Styling (LESS)

```bash
# File: OnlineJudgeFE/src/pages/oj/views/contest/ContestList.vue
# (in the <style lang="less" scoped> section)

# 1. Update LESS variables or rules
# 2. Save file
# 3. Page updates with new styles (HMR)
```

---

## Common Tasks

### View Logs

```bash
# Frontend logs
docker-compose -f docker-compose.dev.yml logs -f frontend

# Backend logs
docker-compose -f docker-compose.dev.yml logs -f backend

# Worker logs (async jobs)
docker-compose -f docker-compose.dev.yml logs -f worker

# Judge server logs
docker-compose -f docker-compose.dev.yml logs -f judge-server

# All services
docker-compose -f docker-compose.dev.yml logs -f
```

### Stop Development

```bash
# Stop all containers (data persists)
docker-compose -f docker-compose.dev.yml down

# Stop and remove all data (fresh start)
docker-compose -f docker-compose.dev.yml down -v
```

### Run Database Migrations

```bash
docker-compose -f docker-compose.dev.yml exec backend python manage.py migrate
```

### Create Superuser (Admin Account)

```bash
docker-compose -f docker-compose.dev.yml exec backend python manage.py createsuperuser
```

### Reset Database

```bash
# Stop containers and remove volumes
docker-compose -f docker-compose.dev.yml down -v

# Start fresh
./startup-dev.sh
```

### Restart a Specific Service

```bash
# Restart just the backend
docker-compose -f docker-compose.dev.yml restart backend

# Rebuild a service (if Dockerfile changed)
docker-compose -f docker-compose.dev.yml up -d --build backend
```

---

## Advanced Tips

### 1. Debug Python Code

```python
# Add breakpoint in Django code
# File: OnlineJudge/contest/views/oj.py

def get_contest(request):
    breakpoint()  # <- This will pause execution
    # ... rest of code
```

Then check backend logs:
```bash
docker-compose -f docker-compose.dev.yml logs -f backend
```

### 2. Use Django Shell

```bash
docker-compose -f docker-compose.dev.yml exec backend python manage.py shell

# Now you can test Django code
>>> from contest.models import Contest
>>> Contest.objects.all()
```

### 3. Test API Directly

```bash
# Create a test submission
curl -X POST http://localhost:8000/api/submission/ \
  -H "Content-Type: application/json" \
  -d '{"problem_id": 1, "language": "python3", "code": "print(1)"}'
```

### 4. Check Database

```bash
# Connect to MySQL
docker exec -it oj-mysql-dev mysql -u root -p

# Password: root_password
```

---

## Performance Tips

### 1. If Frontend is Slow

Frontend HMR is very fast, but if you notice slowness:
- Check Vue DevTools in Chrome
- Look for excessive re-renders
- Check network tab for slow API calls

### 2. If Backend is Slow

- Check backend logs for slow database queries
- Use Django Debug Toolbar: install `django-debug-toolbar`
- Profile with: `django-silk`

### 3. If Everything Feels Slow

```bash
# Check container resource usage
docker stats

# Container using too much CPU/memory? Restart it
docker-compose -f docker-compose.dev.yml restart backend
```

---

## Troubleshooting

### Problem: "Address already in use"

```bash
# Port 8080 or 8000 is already in use

# Find and kill the process
lsof -i :8080  # Find what's using port 8080
kill -9 <PID>  # Kill the process

# Or change ports in docker-compose.dev.yml
```

### Problem: Frontend not showing changes

```bash
# Clear browser cache and reload
# Ctrl+Shift+R (or Cmd+Shift+R on Mac)

# Or check if frontend container is running
docker-compose -f docker-compose.dev.yml ps
```

### Problem: Backend changes not being picked up

```bash
# Check backend logs
docker-compose -f docker-compose.dev.yml logs -f backend

# If you see errors, the dev server might have crashed
# Check the error and restart
docker-compose -f docker-compose.dev.yml restart backend
```

### Problem: Database connection failed

```bash
# Make sure MySQL is running
docker-compose -f docker-compose.dev.yml ps

# If not, start it
docker-compose -f docker-compose.dev.yml up -d mysql

# Check if migrations are done
docker-compose -f docker-compose.dev.yml exec backend python manage.py migrate
```

---

## Comparing Development vs Production

| Feature | Development | Production |
|---------|-------------|-----------|
| Hot Reload | ✅ Yes (HMR) | ❌ No |
| Auto-restart | ✅ Yes | ❌ No |
| Debug Mode | ✅ Enabled | ❌ Disabled |
| Performance | Slower | Faster |
| Reload Time | < 2 seconds | N/A |
| Database | Fresh volumes | Persistent |

---

## When to Use Production Mode

Use the original `startup.sh` (production mode) for:

- Final testing before deployment
- Performance benchmarking
- Running in a production-like environment
- Load testing with many concurrent users

```bash
# Production mode (original setup)
./startup.sh

# Development mode (new fast workflow)
./startup-dev.sh
```

---

## Summary

🎯 **Development Workflow is now:**

```
1. Edit file (Vue/Python/CSS)
2. Save (Ctrl+S)
3. See changes instantly in browser/API
4. Repeat
```

No more waiting for container restarts! 🚀

For questions or issues, check logs:
```bash
docker-compose -f docker-compose.dev.yml logs -f
```
