# ⚡ Development Mode - Quick Reference

## Start/Stop

```bash
# Start development mode (hot reload)
./startup-dev.sh

# Stop all services
docker-compose -f docker-compose.dev.yml down

# Stop and remove data
docker-compose -f docker-compose.dev.yml down -v
```

## URLs

| Service | URL |
|---------|-----|
| Frontend (Vue) | http://localhost:8080 |
| Backend API | http://localhost:8000 |
| Admin Panel | http://localhost:8000/admin |
| Redis | localhost:6379 |
| MySQL | localhost:3306 |

## Logs

```bash
# All services
docker-compose -f docker-compose.dev.yml logs -f

# Specific service
docker-compose -f docker-compose.dev.yml logs -f frontend
docker-compose -f docker-compose.dev.yml logs -f backend
docker-compose -f docker-compose.dev.yml logs -f worker
docker-compose -f docker-compose.dev.yml logs -f judge-server
```

## Common Commands

```bash
# Run migrations
docker-compose -f docker-compose.dev.yml exec backend python manage.py migrate

# Create superuser
docker-compose -f docker-compose.dev.yml exec backend python manage.py createsuperuser

# Django shell
docker-compose -f docker-compose.dev.yml exec backend python manage.py shell

# Restart a service
docker-compose -f docker-compose.dev.yml restart backend

# Rebuild service (if Dockerfile changed)
docker-compose -f docker-compose.dev.yml up -d --build backend

# View running containers
docker-compose -f docker-compose.dev.yml ps
```

## File Locations

| Component | Path |
|-----------|------|
| Frontend Vue | `OnlineJudgeFE/src/` |
| Backend Django | `OnlineJudge/` |
| Backend Views | `OnlineJudge/*/views.py` |
| Backend Models | `OnlineJudge/*/models.py` |
| Frontend Components | `OnlineJudgeFE/src/pages/oj/` |
| Frontend Styles | `OnlineJudgeFE/src/styles/` |

## Hot Reload Explained

### Frontend Changes
```
Edit .vue/.js/.css file → Save → Browser updates instantly (HMR)
```

### Backend Changes
```
Edit .py file → Save → Django auto-reloads → API ready (2-5 sec)
```

## Environment Variables

Edit `docker-compose.dev.yml` to change:
- `DEBUG=True` → `DEBUG=False` (disable debug mode)
- `ALLOWED_HOSTS=*` → Specific domains
- `DATABASE_URL` → Different DB connection
- `REDIS_URL` → Different Redis instance

## Debugging

### Frontend
```bash
# Open Chrome DevTools (F12)
# Check Console tab for errors
# Use Vue DevTools extension
```

### Backend
```bash
# Add breakpoint in Python code
breakpoint()

# View logs
docker-compose -f docker-compose.dev.yml logs -f backend

# Will show Pdb prompt
```

## Performance

| Task | Time |
|------|------|
| Frontend HMR update | < 1 second |
| Backend auto-reload | 2-5 seconds |
| Container startup | 10-20 seconds |
| Full rebuild | 1-2 minutes |

## Production vs Development

Need production-like testing?
```bash
./startup.sh  # Use original production setup
```

Need fast development iteration?
```bash
./startup-dev.sh  # Use development mode with hot reload
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Address already in use" | `lsof -i :8080` then `kill -9 <PID>` |
| Frontend not updating | `Ctrl+Shift+R` to hard refresh browser |
| Backend errors on startup | Check logs: `docker-compose -f docker-compose.dev.yml logs backend` |
| Database error | Ensure MySQL is running: `docker-compose -f docker-compose.dev.yml up -d mysql` |
| Port conflicts | Edit docker-compose.dev.yml port mappings |

## Read Full Guide

See `DEVELOPMENT.md` for comprehensive documentation.
