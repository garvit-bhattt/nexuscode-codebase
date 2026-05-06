# Security Migration Guide

This guide provides step-by-step instructions for migrating from the development configuration to a production-ready secure deployment of NexusCode.

## Overview

The migration involves:
1. Generating secure secrets
2. Configuring environment variables
3. Enabling security features (rate limiting, CAPTCHA, HMAC authentication)
4. Validating the configuration
5. Deploying to production

**Estimated Time:** 30-60 minutes  
**Downtime Required:** Yes (approximately 5-10 minutes)

---

## Prerequisites

Before starting the migration:

- [ ] Access to production server with SSH
- [ ] Docker and Docker Compose installed
- [ ] CAPTCHA provider account (reCAPTCHA or hCaptcha)
- [ ] TLS/SSL certificates for HTTPS
- [ ] Backup of current database and configuration
- [ ] Read access to this guide and related documentation

---

## Step 1: Backup Current System

**Always backup before making changes!**

```bash
# Backup database
docker-compose exec postgres pg_dump -U onlinejudge onlinejudge > backup_$(date +%Y%m%d_%H%M%S).sql

# Backup current .env file (if exists)
cp .env .env.backup_$(date +%Y%m%d_%H%M%S)

# Backup docker-compose.yml
cp docker-compose.yml docker-compose.yml.backup
```

---

## Step 2: Generate Secure Secrets

Use the provided script to generate cryptographically secure secrets:

```bash
# Generate all required secrets
python scripts/generate_secrets.py

# This will create a .env file with:
# - SECRET_KEY (50+ characters)
# - POSTGRES_PASSWORD (16+ characters)
# - REDIS_PASSWORD (16+ characters)
# - JUDGE_SERVER_TOKEN (32+ characters)
# - JUDGE_SERVER_HMAC_KEY (32+ characters)
```

**Manual Generation (if script unavailable):**

```bash
# Generate SECRET_KEY (50+ characters)
python -c "import secrets; print('SECRET_KEY=' + secrets.token_urlsafe(50))"

# Generate POSTGRES_PASSWORD (16+ characters)
python -c "import secrets; print('POSTGRES_PASSWORD=' + secrets.token_urlsafe(24))"

# Generate REDIS_PASSWORD (16+ characters)
python -c "import secrets; print('REDIS_PASSWORD=' + secrets.token_urlsafe(24))"

# Generate JUDGE_SERVER_TOKEN (32+ characters)
python -c "import secrets; print('JUDGE_SERVER_TOKEN=' + secrets.token_urlsafe(48))"

# Generate JUDGE_SERVER_HMAC_KEY (32+ characters)
python -c "import secrets; print('JUDGE_SERVER_HMAC_KEY=' + secrets.token_urlsafe(48))"
```

---

## Step 3: Configure Environment Variables

### 3.1 Copy Template

```bash
cp .env.example .env
chmod 600 .env  # Restrict permissions
```

### 3.2 Update Core Settings

Edit `.env` and configure:

```bash
# Environment
OJ_ENV=production
DEBUG=false

# Secrets (use generated values from Step 2)
SECRET_KEY=<your_generated_secret_key>
POSTGRES_PASSWORD=<your_generated_password>
REDIS_PASSWORD=<your_generated_password>
JUDGE_SERVER_TOKEN=<your_generated_token>
JUDGE_SERVER_HMAC_KEY=<your_generated_hmac_key>

# Allowed hosts (your domain)
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
```

### 3.3 Configure Security Settings

```bash
# HTTPS enforcement
SECURE_SSL_REDIRECT=true
SESSION_COOKIE_SECURE=true
CSRF_COOKIE_SECURE=true

# CORS (replace with your frontend domain)
CORS_ALLOWED_ORIGINS=https://yourdomain.com

# TLS/SSL
JUDGE_SERVER_HTTPS_ENABLED=true
TLS_CERT_PATH=/app/certs/server.crt
TLS_KEY_PATH=/app/certs/server.key
TLS_MIN_VERSION=1.2
TLS_ALLOW_SELF_SIGNED=false
```

### 3.4 Configure CAPTCHA

See [CAPTCHA Setup Guide](./CAPTCHA_SETUP_GUIDE.md) for detailed instructions.

```bash
# Choose provider: recaptcha_v2, recaptcha_v3, or hcaptcha
CAPTCHA_PROVIDER=recaptcha_v2
CAPTCHA_SITE_KEY=<your_site_key>
CAPTCHA_SECRET_KEY=<your_secret_key>

# For reCAPTCHA v3
CAPTCHA_SCORE_THRESHOLD=0.5

# Fail closed in production (block requests if CAPTCHA service is down)
CAPTCHA_FAIL_OPEN=false
```

### 3.5 Configure Rate Limiting

```bash
# Enable rate limiting
RATE_LIMITING_ENABLED=true
RATE_LIMIT_BACKEND=redis
```

---

## Step 4: Update Database Credentials

If you have an existing database, you need to update the password:

```bash
# Connect to PostgreSQL container
docker-compose exec postgres psql -U postgres

# Update password
ALTER USER onlinejudge WITH PASSWORD 'your_new_password';
\q
```

Update Redis password (if using Redis with authentication):

```bash
# Edit redis.conf or use docker-compose environment variables
# Redis will automatically use REDIS_PASSWORD from .env
```

---

## Step 5: Update Docker Compose Configuration

Ensure `docker-compose.yml` uses environment variables:

```yaml
services:
  postgres:
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      
  redis:
    command: redis-server --requirepass ${REDIS_PASSWORD}
    
  backend:
    env_file:
      - .env
      
  judge-server:
    env_file:
      - .env
```

---

## Step 6: Deploy TLS Certificates

### Option A: Let's Encrypt (Recommended)

```bash
# Install certbot
sudo apt-get install certbot

# Generate certificates
sudo certbot certonly --standalone -d yourdomain.com

# Copy certificates to project
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ./certs/server.crt
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ./certs/server.key
sudo chmod 644 ./certs/server.crt
sudo chmod 600 ./certs/server.key
```

### Option B: Self-Signed (Development Only)

```bash
# Generate self-signed certificate
openssl req -x509 -newkey rsa:4096 -keyout certs/server.key -out certs/server.crt -days 365 -nodes

# Update .env
TLS_ALLOW_SELF_SIGNED=true  # Only for development!
```

---

## Step 7: Validate Configuration

Run the security validation command:

```bash
# Start containers
docker-compose up -d

# Run validation
docker-compose exec backend python manage.py validate_security

# Expected output:
# ✓ All security checks passed
# ✓ Secrets meet minimum requirements
# ✓ Production settings configured correctly
# ✓ HTTPS enforcement enabled
# ✓ CAPTCHA configured
# ✓ Rate limiting enabled
```

**If validation fails:**
- Review error messages carefully
- Check `.env` file for missing or invalid values
- Ensure all `CHANGE_ME` placeholders are replaced
- Verify minimum length requirements for secrets

---

## Step 8: Test Security Features

### 8.1 Test Rate Limiting

```bash
# Test login rate limiting (should block after 5 attempts)
for i in {1..10}; do
  curl -X POST http://localhost:8000/api/login \
    -H "Content-Type: application/json" \
    -d '{"username":"test","password":"wrong"}'
  echo "Attempt $i"
done

# Expected: HTTP 429 after 5 attempts
```

### 8.2 Test CAPTCHA

1. Open registration page
2. Verify CAPTCHA widget appears
3. Try submitting without solving CAPTCHA
4. Expected: Registration fails with CAPTCHA error

### 8.3 Test HMAC Authentication

```bash
# Check judge server logs for HMAC validation
docker-compose logs judge-server | grep "HMAC"

# Expected: "HMAC signature validated successfully"
```

---

## Step 9: Deploy to Production

### 9.1 Stop Current Services

```bash
docker-compose down
```

### 9.2 Pull Latest Images

```bash
docker-compose pull
```

### 9.3 Start Services

```bash
docker-compose up -d
```

### 9.4 Run Migrations

```bash
docker-compose exec backend python manage.py migrate
```

### 9.5 Verify Services

```bash
# Check all services are running
docker-compose ps

# Check logs for errors
docker-compose logs --tail=100

# Test health endpoints
curl https://yourdomain.com/api/health
curl https://yourdomain.com/api/judge/health
```

---

## Step 10: Post-Deployment Verification

### 10.1 Security Checklist

- [ ] All services running without errors
- [ ] HTTPS working correctly (no certificate warnings)
- [ ] Login/registration working with CAPTCHA
- [ ] Rate limiting blocking excessive requests
- [ ] Judge server accepting submissions
- [ ] Email notifications working
- [ ] Admin panel accessible
- [ ] Security logs being written

### 10.2 Monitor Logs

```bash
# Watch security logs
docker-compose exec backend tail -f /app/logs/security.log

# Watch application logs
docker-compose logs -f backend judge-server
```

---

## Rollback Procedures

If something goes wrong, you can rollback:

### Quick Rollback

```bash
# Stop services
docker-compose down

# Restore backup .env
cp .env.backup_YYYYMMDD_HHMMSS .env

# Restore database
docker-compose up -d postgres
docker-compose exec -T postgres psql -U onlinejudge onlinejudge < backup_YYYYMMDD_HHMMSS.sql

# Restart services
docker-compose up -d
```

### Database Password Rollback

If database password change causes issues:

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres

# Reset to old password
ALTER USER onlinejudge WITH PASSWORD 'old_password';
\q

# Update .env with old password
# Restart services
docker-compose restart backend
```

---

## Common Issues and Solutions

### Issue: "Invalid SECRET_KEY length"

**Solution:** Ensure SECRET_KEY is at least 50 characters.

```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

### Issue: "Database authentication failed"

**Solution:** 
1. Verify POSTGRES_PASSWORD in .env matches database password
2. Check docker-compose.yml uses ${POSTGRES_PASSWORD}
3. Restart postgres container

### Issue: "CAPTCHA validation failed"

**Solution:**
1. Verify CAPTCHA_SITE_KEY and CAPTCHA_SECRET_KEY are correct
2. Check CAPTCHA provider is accessible from server
3. Review CAPTCHA provider dashboard for errors

### Issue: "Rate limiting not working"

**Solution:**
1. Verify Redis is running: `docker-compose ps redis`
2. Check Redis password: `docker-compose exec redis redis-cli -a $REDIS_PASSWORD ping`
3. Verify RATE_LIMITING_ENABLED=true in .env

### Issue: "Judge server HMAC authentication failed"

**Solution:**
1. Ensure JUDGE_SERVER_HMAC_KEY is identical in backend and judge-server .env
2. Check system clocks are synchronized (NTP)
3. Review judge server logs for specific error

### Issue: "TLS certificate errors"

**Solution:**
1. Verify certificate files exist and are readable
2. Check certificate is valid: `openssl x509 -in certs/server.crt -text -noout`
3. Ensure certificate matches domain name
4. For Let's Encrypt, check certificate renewal

---

## Security Best Practices

1. **Never commit .env to version control**
   - Add `.env` to `.gitignore`
   - Use `.env.example` for templates only

2. **Rotate secrets regularly**
   - See [Secrets Rotation Guide](./SECRETS_ROTATION_GUIDE.md)
   - Recommended: Every 90 days

3. **Monitor security logs**
   - Set up log aggregation (ELK, Splunk, etc.)
   - Alert on authentication failures
   - Alert on rate limit violations

4. **Keep dependencies updated**
   - Regularly update Docker images
   - Apply security patches promptly

5. **Use strong passwords**
   - Minimum 16 characters for database passwords
   - Minimum 32 characters for API tokens
   - Use cryptographically secure random generation

6. **Restrict file permissions**
   ```bash
   chmod 600 .env
   chmod 600 certs/server.key
   ```

7. **Enable firewall**
   ```bash
   # Only allow necessary ports
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw allow 22/tcp
   ufw enable
   ```

---

## Next Steps

After successful migration:

1. Review [Production Deployment Checklist](./PRODUCTION_DEPLOYMENT_CHECKLIST.md)
2. Set up monitoring and alerting
3. Configure automated backups
4. Document your specific deployment configuration
5. Train team on security procedures

---

## Support

For issues or questions:
- Review [Common Issues](#common-issues-and-solutions)
- Check security logs: `/app/logs/security.log`
- Contact system administrator
- Review NexusCode documentation

---

**Last Updated:** 2024  
**Version:** 1.0
