# Security Migration Guide

This guide provides step-by-step instructions for migrating your NexusCode online judge platform from an insecure development configuration to a production-ready secure system.

## Overview

The security migration implements:
- Environment-based configuration management
- Secrets migration from hardcoded values to environment variables
- Rate limiting system with Redis backend
- CAPTCHA protection for authentication endpoints
- HMAC authentication for judge server communication
- Comprehensive security logging
- Production security validation

## Prerequisites

Before starting the migration:

1. **Backup your system**
   - Create full database backup
   - Backup all configuration files
   - Document current environment setup

2. **Required services**
   - Redis server (for rate limiting and caching)
   - SSL/TLS certificates (for HTTPS)
   - CAPTCHA provider accounts (reCAPTCHA or hCaptcha)

3. **System requirements**
   - Python 3.8+
   - Django 3.2+
   - Redis 6.0+
   - Sufficient disk space for logs

## Migration Steps

### Step 1: Generate Secrets

1. **Run the secret generation script:**
   ```bash
   cd scripts/
   python generate_secrets.py
   ```

2. **Review generated `.env` file:**
   ```bash
   cat .env
   ```

3. **Verify all required secrets are present:**
   - `SECRET_KEY` (50+ characters)
   - `POSTGRES_PASSWORD` (16+ characters)
   - `REDIS_PASSWORD` (16+ characters)
   - `JUDGE_SERVER_TOKEN` (32+ characters)
   - `JUDGE_SERVER_HMAC_KEY` (32+ characters)

### Step 2: Configure Environment Variables

1. **Copy `.env.example` to `.env` if not done by script:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` file with your configuration:**
   ```bash
   # Database Configuration
   POSTGRES_DB=onlinejudge
   POSTGRES_USER=onlinejudge
   POSTGRES_PASSWORD=<generated_password>
   POSTGRES_HOST=postgres
   POSTGRES_PORT=5432

   # Redis Configuration
   REDIS_HOST=redis
   REDIS_PORT=6379
   REDIS_PASSWORD=<generated_password>
   REDIS_DB=0

   # Django Configuration
   SECRET_KEY=<generated_secret_key>
   DEBUG=False
   ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com

   # Security Configuration
   SECURE_SSL_REDIRECT=True
   SESSION_COOKIE_SECURE=True
   CSRF_COOKIE_SECURE=True
   SESSION_COOKIE_HTTPONLY=True
   CSRF_COOKIE_HTTPONLY=True

   # CORS Configuration
   CORS_ALLOW_ALL_ORIGINS=False
   CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

   # Judge Server Configuration
   JUDGE_SERVER_TOKEN=<generated_token>
   JUDGE_SERVER_HMAC_KEY=<generated_hmac_key>
   JUDGE_SERVER_HTTPS_ENABLED=true
   TLS_CERT_PATH=/path/to/certificate.pem
   TLS_KEY_PATH=/path/to/private_key.pem

   # Rate Limiting Configuration
   RATE_LIMIT_ENABLED=true
   MAX_CONCURRENT_SUBMISSIONS=50

   # CAPTCHA Configuration (choose one provider)
   CAPTCHA_PROVIDER=recaptcha_v2
   RECAPTCHA_SITE_KEY=your_site_key
   RECAPTCHA_SECRET_KEY=your_secret_key
   # OR
   # CAPTCHA_PROVIDER=hcaptcha
   # HCAPTCHA_SITE_KEY=your_site_key
   # HCAPTCHA_SECRET_KEY=your_secret_key
   ```

### Step 3: Configure CAPTCHA Provider

#### Option A: Google reCAPTCHA v2
1. Visit [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
2. Create new site with reCAPTCHA v2 "I'm not a robot" checkbox
3. Add your domain to authorized domains
4. Copy Site Key and Secret Key to `.env` file

#### Option B: hCaptcha
1. Visit [hCaptcha Dashboard](https://dashboard.hcaptcha.com/)
2. Create new site
3. Add your domain to authorized domains
4. Copy Site Key and Secret Key to `.env` file

### Step 4: SSL/TLS Certificate Setup

1. **Obtain SSL certificate** (choose one method):
   
   **Option A: Let's Encrypt (recommended for production)**
   ```bash
   # Install certbot
   sudo apt-get install certbot
   
   # Generate certificate
   sudo certbot certonly --standalone -d yourdomain.com
   
   # Update .env with certificate paths
   TLS_CERT_PATH=/etc/letsencrypt/live/yourdomain.com/fullchain.pem
   TLS_KEY_PATH=/etc/letsencrypt/live/yourdomain.com/privkey.pem
   ```

   **Option B: Self-signed certificate (development only)**
   ```bash
   # Generate self-signed certificate
   openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
   
   # Update .env with certificate paths
   TLS_CERT_PATH=/path/to/cert.pem
   TLS_KEY_PATH=/path/to/key.pem
   ```

### Step 5: Update Docker Configuration

1. **Update docker-compose.yml:**
   ```yaml
   version: '3.8'
   services:
     backend:
       env_file: .env
       environment:
         - SECRET_KEY=${SECRET_KEY}
         - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
         - REDIS_PASSWORD=${REDIS_PASSWORD}
         # ... other environment variables
     
     postgres:
       environment:
         - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
     
     redis:
       command: redis-server --requirepass ${REDIS_PASSWORD}
     
     judge-server:
       env_file: .env
       environment:
         - JUDGE_SERVER_TOKEN=${JUDGE_SERVER_TOKEN}
         - JUDGE_SERVER_HMAC_KEY=${JUDGE_SERVER_HMAC_KEY}
   ```

### Step 6: Run Security Validation

1. **Validate configuration before deployment:**
   ```bash
   python manage.py validate_security
   ```

2. **Fix any validation errors before proceeding**

3. **Test database connection:**
   ```bash
   python manage.py check --database default
   ```

### Step 7: Deploy Updated System

1. **Stop current services:**
   ```bash
   docker-compose down
   ```

2. **Pull latest images:**
   ```bash
   docker-compose pull
   ```

3. **Start services with new configuration:**
   ```bash
   docker-compose up -d
   ```

4. **Monitor logs for errors:**
   ```bash
   docker-compose logs -f backend
   docker-compose logs -f judge-server
   ```

### Step 8: Verify Security Features

1. **Test rate limiting:**
   ```bash
   # Test login rate limiting (should block after 5 attempts)
   for i in {1..10}; do
     curl -X POST http://yourdomain.com/api/login \
       -H "Content-Type: application/json" \
       -d '{"username":"test","password":"wrong"}'
   done
   ```

2. **Test CAPTCHA protection:**
   - Try registering without CAPTCHA token (should fail)
   - Try password reset without CAPTCHA token (should fail)

3. **Test HMAC authentication:**
   ```bash
   # Direct judge server request should fail without HMAC
   curl -X POST http://judge-server:8080/judge \
     -H "Content-Type: application/json" \
     -d '{"test":"data"}'
   ```

4. **Test HTTPS enforcement:**
   ```bash
   # HTTP requests should redirect to HTTPS
   curl -I http://yourdomain.com/
   ```

## Rollback Procedure

If issues occur during migration:

### Quick Rollback

1. **Restore previous docker-compose.yml:**
   ```bash
   git checkout HEAD~1 docker-compose.yml
   ```

2. **Restart with old configuration:**
   ```bash
   docker-compose down
   docker-compose up -d
   ```

### Full Rollback

1. **Restore database backup:**
   ```bash
   docker-compose exec postgres psql -U postgres -c "DROP DATABASE onlinejudge;"
   docker-compose exec postgres psql -U postgres -c "CREATE DATABASE onlinejudge;"
   docker-compose exec postgres psql -U postgres onlinejudge < backup.sql
   ```

2. **Restore configuration files:**
   ```bash
   git checkout HEAD~1 -- OnlineJudge/OnlineJudge/OnlineJudge/settings.py
   git checkout HEAD~1 -- docker-compose.yml
   ```

3. **Restart services:**
   ```bash
   docker-compose down
   docker-compose up -d
   ```

## Common Issues and Solutions

### Issue: Redis Connection Failed
**Symptoms:** Rate limiting not working, cache errors
**Solution:**
1. Check Redis service status: `docker-compose ps redis`
2. Verify Redis password in `.env` matches docker-compose.yml
3. Check Redis logs: `docker-compose logs redis`

### Issue: CAPTCHA Validation Failed
**Symptoms:** Registration/password reset always fails
**Solution:**
1. Verify CAPTCHA provider keys in `.env`
2. Check domain configuration in CAPTCHA provider dashboard
3. Test CAPTCHA API directly: `curl -X POST https://www.google.com/recaptcha/api/siteverify`

### Issue: HMAC Authentication Failed
**Symptoms:** Judge server requests fail with 401 errors
**Solution:**
1. Verify HMAC key matches between backend and judge server
2. Check system clocks are synchronized
3. Verify HTTPS certificates are valid

### Issue: SSL Certificate Errors
**Symptoms:** HTTPS not working, certificate warnings
**Solution:**
1. Verify certificate paths in `.env`
2. Check certificate validity: `openssl x509 -in cert.pem -text -noout`
3. Ensure certificate includes all required domains

### Issue: Security Validation Failed
**Symptoms:** `validate_security` command reports errors
**Solution:**
1. Review validation output carefully
2. Fix configuration issues in `.env`
3. Ensure all required environment variables are set

## Post-Migration Checklist

- [ ] All services start successfully
- [ ] Security validation passes
- [ ] Rate limiting works on authentication endpoints
- [ ] CAPTCHA protection works on registration/password reset
- [ ] HMAC authentication works between backend and judge server
- [ ] HTTPS enforced on all endpoints
- [ ] Security logging is active
- [ ] Admin APIs accessible with proper authentication
- [ ] Judge server concurrent limiting works
- [ ] All tests pass

## Monitoring and Maintenance

### Log Monitoring
Monitor security logs for:
- Authentication failures
- Rate limit violations
- CAPTCHA failures
- HMAC authentication failures
- Invalid requests

### Regular Tasks
1. **Certificate renewal** (Let's Encrypt auto-renewal)
2. **Secret rotation** (quarterly recommended)
3. **Security log review** (weekly)
4. **Rate limit statistics review** (monthly)
5. **CAPTCHA metrics review** (monthly)

### Performance Monitoring
Monitor these metrics:
- Rate limiting Redis performance
- CAPTCHA API response times
- Judge server response times
- Security log volume

## Support

For issues during migration:
1. Check logs: `docker-compose logs`
2. Run security validation: `python manage.py validate_security`
3. Review this guide for common issues
4. Check system requirements and prerequisites

Remember: Security is an ongoing process. Regularly review and update your security configuration as needed.