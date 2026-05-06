# Secrets Rotation Guide

This guide provides procedures for rotating secrets in NexusCode without downtime or with minimal downtime.

## Overview

Regular secret rotation is a critical security practice that limits the impact of compromised credentials. This guide covers rotation procedures for:

- Django SECRET_KEY
- Database passwords (PostgreSQL)
- Redis passwords
- Judge server tokens (JUDGE_SERVER_TOKEN)
- HMAC keys (JUDGE_SERVER_HMAC_KEY)
- TLS/SSL certificates
- CAPTCHA keys

---

## Rotation Schedule

**Recommended rotation frequency:**

| Secret Type | Frequency | Priority |
|-------------|-----------|----------|
| JUDGE_SERVER_HMAC_KEY | 90 days | High |
| SECRET_KEY | 180 days | High |
| Database passwords | 180 days | High |
| Redis passwords | 180 days | Medium |
| JUDGE_SERVER_TOKEN | 90 days | High |
| TLS certificates | Before expiry | Critical |
| CAPTCHA keys | As needed | Low |

**Immediate rotation required if:**
- Secret is compromised or suspected compromise
- Employee with access leaves organization
- Security audit recommends rotation
- Compliance requirements mandate rotation

---

## General Rotation Principles

1. **Test in staging first** - Always test rotation procedures in non-production environment
2. **Backup before rotation** - Create backups of configuration and database
3. **Use grace periods** - Support both old and new secrets temporarily when possible
4. **Monitor after rotation** - Watch logs for authentication failures
5. **Document rotation** - Record what was rotated, when, and by whom

---

## 1. Django SECRET_KEY Rotation

**Downtime Required:** No (with grace period)  
**Complexity:** Medium  
**Risk:** Medium

### Procedure

Django SECRET_KEY is used for cryptographic signing. Rotating it invalidates existing sessions and tokens.

#### Step 1: Generate New Secret

```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

#### Step 2: Update Configuration

```bash
# Edit .env
SECRET_KEY=<new_secret_key>
```

#### Step 3: Restart Backend

```bash
docker-compose restart backend
```

#### Step 4: Verify

```bash
# Check logs for errors
docker-compose logs backend | grep -i error

# Test login
curl -X POST https://yourdomain.com/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass"}'
```

### Impact

- **All users will be logged out** (sessions invalidated)
- Password reset tokens will be invalidated
- CSRF tokens will be invalidated
- Users need to log in again

### Rollback

```bash
# Restore old SECRET_KEY in .env
SECRET_KEY=<old_secret_key>

# Restart backend
docker-compose restart backend
```

---

## 2. Database Password Rotation

**Downtime Required:** Yes (5-10 minutes)  
**Complexity:** High  
**Risk:** High

### Procedure

#### Step 1: Generate New Password

```bash
python -c "import secrets; print(secrets.token_urlsafe(24))"
```

#### Step 2: Update Database Password

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres

# Update password
ALTER USER onlinejudge WITH PASSWORD 'new_password_here';
\q
```

#### Step 3: Update Configuration

```bash
# Edit .env
POSTGRES_PASSWORD=new_password_here

# Update docker-compose.yml if password is hardcoded
# (Should use ${POSTGRES_PASSWORD} instead)
```

#### Step 4: Restart Services

```bash
# Restart backend to use new password
docker-compose restart backend

# Verify connection
docker-compose exec backend python manage.py dbshell
\q
```

#### Step 5: Verify

```bash
# Check backend logs
docker-compose logs backend | grep -i database

# Test database query
docker-compose exec backend python manage.py shell
>>> from django.contrib.auth.models import User
>>> User.objects.count()
>>> exit()
```

### Rollback

```bash
# Restore old password in database
docker-compose exec postgres psql -U postgres
ALTER USER onlinejudge WITH PASSWORD 'old_password';
\q

# Restore old password in .env
POSTGRES_PASSWORD=old_password

# Restart backend
docker-compose restart backend
```

---

## 3. Redis Password Rotation

**Downtime Required:** Yes (2-5 minutes)  
**Complexity:** Medium  
**Risk:** Medium

### Procedure

#### Step 1: Generate New Password

```bash
python -c "import secrets; print(secrets.token_urlsafe(24))"
```

#### Step 2: Update Configuration

```bash
# Edit .env
REDIS_PASSWORD=new_password_here
```

#### Step 3: Restart Redis

```bash
# Restart Redis with new password
docker-compose restart redis

# Verify Redis is running
docker-compose exec redis redis-cli -a new_password_here ping
# Expected: PONG
```

#### Step 4: Restart Backend

```bash
# Restart backend to use new Redis password
docker-compose restart backend
```

#### Step 5: Verify

```bash
# Test Redis connection
docker-compose exec backend python manage.py shell
>>> from django.core.cache import cache
>>> cache.set('test_key', 'test_value', 60)
>>> cache.get('test_key')
'test_value'
>>> exit()
```

### Impact

- **Rate limiting data will be lost** (temporary)
- **Cache will be cleared**
- Active rate limits will reset

### Rollback

```bash
# Restore old password in .env
REDIS_PASSWORD=old_password

# Restart services
docker-compose restart redis backend
```

---

## 4. Judge Server Token Rotation

**Downtime Required:** No (with grace period)  
**Complexity:** Low  
**Risk:** Low

### Procedure

#### Step 1: Generate New Token

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

#### Step 2: Update Configuration

```bash
# Edit .env
JUDGE_SERVER_TOKEN=new_token_here
```

#### Step 3: Restart Services

```bash
# Restart both backend and judge server
docker-compose restart backend judge-server
```

#### Step 4: Verify

```bash
# Submit a test problem
# Check judge server logs
docker-compose logs judge-server | grep -i "authentication"

# Expected: "Authentication successful"
```

### Rollback

```bash
# Restore old token in .env
JUDGE_SERVER_TOKEN=old_token

# Restart services
docker-compose restart backend judge-server
```

---

## 5. HMAC Key Rotation (Zero-Downtime)

**Downtime Required:** No  
**Complexity:** Medium  
**Risk:** Low

The HMAC authentication system supports key rotation with a grace period, allowing both old and new keys to work simultaneously.

### Procedure

#### Step 1: Generate New HMAC Key

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

#### Step 2: Configure Grace Period

```bash
# Edit .env - Add both keys temporarily
JUDGE_SERVER_HMAC_KEY=new_key_here
JUDGE_SERVER_HMAC_KEY_OLD=old_key_here

# Set grace period (in hours, default 24)
HMAC_KEY_GRACE_PERIOD=24
```

#### Step 3: Restart Backend First

```bash
# Backend will now accept both old and new keys
docker-compose restart backend
```

#### Step 4: Update Judge Server

```bash
# Edit judge server .env
JUDGE_SERVER_HMAC_KEY=new_key_here

# Restart judge server
docker-compose restart judge-server
```

#### Step 5: Monitor Grace Period

```bash
# Watch logs for old key usage
docker-compose logs backend | grep "HMAC.*old key"

# After grace period (24 hours), remove old key
```

#### Step 6: Remove Old Key

```bash
# Edit .env - Remove old key
# JUDGE_SERVER_HMAC_KEY_OLD=old_key_here  # Remove this line

# Restart backend
docker-compose restart backend
```

### Verification

```bash
# Submit test problem
# Check logs for HMAC validation
docker-compose logs judge-server | grep "HMAC signature validated"
docker-compose logs backend | grep "HMAC"
```

### Rollback

During grace period:
```bash
# Just revert to old key
JUDGE_SERVER_HMAC_KEY=old_key_here

# Restart services
docker-compose restart backend judge-server
```

After grace period:
```bash
# Need to add old key back with grace period
JUDGE_SERVER_HMAC_KEY=old_key_here
JUDGE_SERVER_HMAC_KEY_OLD=new_key_here
HMAC_KEY_GRACE_PERIOD=24

# Restart services
docker-compose restart backend judge-server
```

---

## 6. TLS Certificate Rotation

**Downtime Required:** No (with proper procedure)  
**Complexity:** Medium  
**Risk:** Medium

### Procedure

#### Step 1: Obtain New Certificate

**Let's Encrypt:**
```bash
# Renew certificate
sudo certbot renew

# Or force renewal
sudo certbot renew --force-renewal
```

**Custom Certificate:**
```bash
# Generate CSR and obtain new certificate from CA
openssl req -new -key certs/server.key -out certs/server.csr
# Submit CSR to CA and receive new certificate
```

#### Step 2: Backup Old Certificate

```bash
cp certs/server.crt certs/server.crt.backup_$(date +%Y%m%d)
cp certs/server.key certs/server.key.backup_$(date +%Y%m%d)
```

#### Step 3: Install New Certificate

```bash
# Copy new certificate
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem certs/server.crt
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem certs/server.key

# Set permissions
sudo chmod 644 certs/server.crt
sudo chmod 600 certs/server.key
```

#### Step 4: Reload Services

```bash
# Graceful reload (no downtime)
docker-compose exec judge-server kill -HUP 1

# Or restart if reload not supported
docker-compose restart judge-server
```

#### Step 5: Verify

```bash
# Check certificate
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com < /dev/null | openssl x509 -noout -dates

# Test HTTPS connection
curl -v https://yourdomain.com/api/health
```

### Automated Renewal

Set up automatic renewal with Let's Encrypt:

```bash
# Add cron job
sudo crontab -e

# Add line (runs daily at 2am)
0 2 * * * certbot renew --quiet --deploy-hook "docker-compose -f /path/to/docker-compose.yml restart judge-server"
```

### Rollback

```bash
# Restore old certificate
cp certs/server.crt.backup_YYYYMMDD certs/server.crt
cp certs/server.key.backup_YYYYMMDD certs/server.key

# Restart services
docker-compose restart judge-server
```

---

## 7. CAPTCHA Keys Rotation

**Downtime Required:** No  
**Complexity:** Low  
**Risk:** Low

### Procedure

#### Step 1: Generate New Keys

1. Log in to CAPTCHA provider dashboard (Google reCAPTCHA or hCaptcha)
2. Create new site key pair
3. Keep old keys active temporarily

#### Step 2: Update Configuration

```bash
# Edit .env
CAPTCHA_SITE_KEY=new_site_key_here
CAPTCHA_SECRET_KEY=new_secret_key_here
```

#### Step 3: Update Frontend

```bash
# Update frontend configuration with new site key
# Rebuild and deploy frontend
cd OnlineJudgeFE
npm run build
```

#### Step 4: Restart Backend

```bash
docker-compose restart backend
```

#### Step 5: Verify

1. Open registration page
2. Verify CAPTCHA widget loads
3. Complete CAPTCHA and submit form
4. Check backend logs for successful verification

#### Step 6: Deactivate Old Keys

After confirming new keys work:
1. Log in to CAPTCHA provider dashboard
2. Deactivate or delete old keys

### Rollback

```bash
# Restore old keys in .env
CAPTCHA_SITE_KEY=old_site_key
CAPTCHA_SECRET_KEY=old_secret_key

# Restart backend
docker-compose restart backend

# Revert frontend changes
```

---

## Rotation Testing Checklist

Before rotating secrets in production, test in staging:

- [ ] Generate new secret with proper length/format
- [ ] Update configuration files
- [ ] Restart affected services
- [ ] Verify service health
- [ ] Test authentication
- [ ] Test core functionality
- [ ] Check logs for errors
- [ ] Verify no authentication failures
- [ ] Document rollback procedure
- [ ] Test rollback procedure

---

## Emergency Rotation

If a secret is compromised, rotate immediately:

### Immediate Actions

1. **Assess impact** - Determine which secret was compromised
2. **Generate new secret** - Use cryptographically secure generation
3. **Update configuration** - Deploy new secret immediately
4. **Restart services** - Apply new configuration
5. **Monitor logs** - Watch for unauthorized access attempts
6. **Notify team** - Inform security team and stakeholders
7. **Review access logs** - Check for suspicious activity
8. **Update documentation** - Record incident and response

### Post-Incident

1. **Root cause analysis** - Determine how secret was compromised
2. **Improve security** - Implement additional safeguards
3. **Rotate related secrets** - Rotate other potentially affected secrets
4. **Update procedures** - Improve secret management practices

---

## Automation

Consider automating secret rotation:

### Rotation Script Template

```bash
#!/bin/bash
# rotate_secrets.sh

set -e

# Configuration
BACKUP_DIR="./backups/$(date +%Y%m%d_%H%M%S)"
ENV_FILE=".env"

# Create backup
mkdir -p "$BACKUP_DIR"
cp "$ENV_FILE" "$BACKUP_DIR/.env.backup"

# Generate new secrets
NEW_SECRET_KEY=$(python -c "import secrets; print(secrets.token_urlsafe(50))")
NEW_HMAC_KEY=$(python -c "import secrets; print(secrets.token_urlsafe(48))")

# Update .env (using sed or similar)
sed -i.bak "s/^SECRET_KEY=.*/SECRET_KEY=$NEW_SECRET_KEY/" "$ENV_FILE"
sed -i.bak "s/^JUDGE_SERVER_HMAC_KEY=.*/JUDGE_SERVER_HMAC_KEY=$NEW_HMAC_KEY/" "$ENV_FILE"

# Restart services
docker-compose restart backend judge-server

# Verify
sleep 10
docker-compose ps
docker-compose logs --tail=50 backend judge-server

echo "Rotation complete. Backup saved to $BACKUP_DIR"
```

### Scheduled Rotation

```bash
# Add to crontab for quarterly rotation
0 0 1 */3 * /path/to/rotate_secrets.sh >> /var/log/secret_rotation.log 2>&1
```

---

## Monitoring and Alerts

Set up monitoring for rotation events:

### Log Monitoring

```bash
# Monitor for old key usage during grace period
docker-compose logs -f backend | grep "old key"

# Alert on authentication failures after rotation
docker-compose logs -f backend | grep "authentication failed"
```

### Metrics to Track

- Authentication failure rate (should not spike after rotation)
- Service restart success rate
- HMAC validation success rate
- Database connection success rate

---

## Best Practices

1. **Always test in staging first**
2. **Rotate during low-traffic periods**
3. **Have rollback plan ready**
4. **Monitor logs during and after rotation**
5. **Document every rotation**
6. **Use grace periods when possible**
7. **Automate where feasible**
8. **Keep backups of old secrets temporarily**
9. **Verify functionality after rotation**
10. **Update documentation after rotation**

---

## Troubleshooting

### Issue: Services won't start after rotation

**Solution:**
1. Check logs: `docker-compose logs`
2. Verify secret format and length
3. Ensure no typos in .env file
4. Rollback to old secret if needed

### Issue: Authentication failures after rotation

**Solution:**
1. Verify new secret is correctly configured in all services
2. Check for cached old secrets
3. Restart all affected services
4. Clear Redis cache if needed

### Issue: Database connection failed after password rotation

**Solution:**
1. Verify password was updated in database: `ALTER USER ... WITH PASSWORD`
2. Verify password in .env matches database
3. Check for special characters that need escaping
4. Restart backend service

---

## Support

For rotation issues:
- Review service logs: `docker-compose logs <service>`
- Check security logs: `/app/logs/security.log`
- Verify configuration: `docker-compose config`
- Test connectivity: `docker-compose exec <service> <test-command>`

---

**Last Updated:** 2024  
**Version:** 1.0
