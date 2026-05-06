# Secrets Rotation Guide

This guide provides detailed procedures for rotating all security-critical secrets in the NexusCode online judge platform. Regular secret rotation is essential for maintaining security and compliance.

## Overview

The platform uses several types of secrets that require periodic rotation:
- Django SECRET_KEY
- Database passwords
- Redis passwords
- Judge server authentication tokens
- HMAC signing keys
- SSL/TLS certificates
- CAPTCHA provider keys

## Rotation Schedule

### Recommended Rotation Frequency

| Secret Type | Frequency | Risk Level | Downtime Required |
|-------------|-----------|------------|-------------------|
| Django SECRET_KEY | Annually | High | Yes (brief) |
| Database Password | Quarterly | High | Yes (brief) |
| Redis Password | Quarterly | Medium | Yes (brief) |
| Judge Server Token | Quarterly | High | Yes (brief) |
| HMAC Key | Quarterly | High | No (with grace period) |
| SSL Certificates | Before expiry | High | No (with proper setup) |
| CAPTCHA Keys | As needed | Low | No |

### Emergency Rotation Triggers

Rotate secrets immediately if:
- Suspected compromise or breach
- Employee with access leaves organization
- Secrets accidentally exposed (logs, repositories, etc.)
- Security audit findings
- Compliance requirements

## Pre-Rotation Checklist

Before rotating any secrets:

- [ ] **Schedule maintenance window** (if downtime required)
- [ ] **Notify stakeholders** of planned maintenance
- [ ] **Create full system backup**
- [ ] **Document current configuration**
- [ ] **Prepare rollback plan**
- [ ] **Test rotation procedure in staging environment**
- [ ] **Verify monitoring and alerting systems**

## Secret Rotation Procedures

### 1. Django SECRET_KEY Rotation

**Downtime Required:** Yes (brief - 2-3 minutes)
**Risk Level:** High (invalidates all sessions)

#### Steps:

1. **Generate new secret key:**
   ```bash
   python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
   ```

2. **Update .env file:**
   ```bash
   # Backup current .env
   cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
   
   # Update SECRET_KEY in .env
   sed -i 's/SECRET_KEY=.*/SECRET_KEY=new_secret_key_here/' .env
   ```

3. **Restart services:**
   ```bash
   docker-compose restart backend
   ```

4. **Verify functionality:**
   ```bash
   # Test login functionality
   curl -X POST https://yourdomain.com/api/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"password"}'
   ```

#### Impact:
- All user sessions invalidated (users must re-login)
- CSRF tokens invalidated
- Password reset tokens invalidated

### 2. Database Password Rotation

**Downtime Required:** Yes (5-10 minutes)
**Risk Level:** High

#### Steps:

1. **Generate new password:**
   ```bash
   NEW_DB_PASSWORD=$(openssl rand -base64 32)
   echo "New password: $NEW_DB_PASSWORD"
   ```

2. **Update database user password:**
   ```bash
   # Connect to database as superuser
   docker-compose exec postgres psql -U postgres
   
   # Change password
   ALTER USER onlinejudge PASSWORD 'new_password_here';
   \q
   ```

3. **Update .env file:**
   ```bash
   sed -i "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$NEW_DB_PASSWORD/" .env
   ```

4. **Restart backend services:**
   ```bash
   docker-compose restart backend
   ```

5. **Verify database connectivity:**
   ```bash
   docker-compose exec backend python manage.py check --database default
   ```

#### Rollback Procedure:
```bash
# Restore old password in database
docker-compose exec postgres psql -U postgres -c "ALTER USER onlinejudge PASSWORD 'old_password';"

# Restore old .env
cp .env.backup.YYYYMMDD_HHMMSS .env

# Restart services
docker-compose restart backend
```

### 3. Redis Password Rotation

**Downtime Required:** Yes (2-3 minutes)
**Risk Level:** Medium

#### Steps:

1. **Generate new password:**
   ```bash
   NEW_REDIS_PASSWORD=$(openssl rand -base64 24)
   echo "New password: $NEW_REDIS_PASSWORD"
   ```

2. **Update Redis configuration:**
   ```bash
   # Update .env file
   sed -i "s/REDIS_PASSWORD=.*/REDIS_PASSWORD=$NEW_REDIS_PASSWORD/" .env
   ```

3. **Restart Redis and dependent services:**
   ```bash
   docker-compose restart redis backend
   ```

4. **Verify Redis connectivity:**
   ```bash
   docker-compose exec redis redis-cli -a "$NEW_REDIS_PASSWORD" ping
   ```

#### Impact:
- Rate limiting counters reset
- Cached data cleared
- Active sessions may be affected

### 4. Judge Server Token Rotation

**Downtime Required:** Yes (2-3 minutes)
**Risk Level:** High

#### Steps:

1. **Generate new token:**
   ```bash
   NEW_JUDGE_TOKEN=$(openssl rand -hex 32)
   echo "New token: $NEW_JUDGE_TOKEN"
   ```

2. **Update .env file:**
   ```bash
   sed -i "s/JUDGE_SERVER_TOKEN=.*/JUDGE_SERVER_TOKEN=$NEW_JUDGE_TOKEN/" .env
   ```

3. **Restart both backend and judge server:**
   ```bash
   docker-compose restart backend judge-server
   ```

4. **Verify judge server communication:**
   ```bash
   # Test ping endpoint
   curl -X POST https://yourdomain.com/api/admin/test_judge_server/
   ```

### 5. HMAC Key Rotation (Zero-Downtime)

**Downtime Required:** No (with grace period)
**Risk Level:** High

#### Steps:

1. **Generate new HMAC key:**
   ```bash
   NEW_HMAC_KEY=$(openssl rand -hex 32)
   echo "New HMAC key: $NEW_HMAC_KEY"
   ```

2. **Set old key as backup:**
   ```bash
   # Get current key
   CURRENT_KEY=$(grep JUDGE_SERVER_HMAC_KEY= .env | cut -d= -f2)
   
   # Update .env with new key and old key as backup
   sed -i "s/JUDGE_SERVER_HMAC_KEY=.*/JUDGE_SERVER_HMAC_KEY=$NEW_HMAC_KEY/" .env
   echo "JUDGE_SERVER_HMAC_KEY_OLD=$CURRENT_KEY" >> .env
   ```

3. **Restart services:**
   ```bash
   docker-compose restart backend judge-server
   ```

4. **Wait for grace period (24 hours recommended):**
   ```bash
   # Monitor logs for old key usage
   docker-compose logs judge-server | grep "old HMAC key"
   ```

5. **Remove old key after grace period:**
   ```bash
   sed -i '/JUDGE_SERVER_HMAC_KEY_OLD=/d' .env
   docker-compose restart judge-server
   ```

### 6. SSL Certificate Rotation

**Downtime Required:** No (with proper setup)
**Risk Level:** High

#### Automated Renewal (Let's Encrypt):

1. **Test renewal:**
   ```bash
   sudo certbot renew --dry-run
   ```

2. **Perform renewal:**
   ```bash
   sudo certbot renew
   ```

3. **Reload services:**
   ```bash
   docker-compose restart judge-server nginx
   ```

#### Manual Certificate Replacement:

1. **Obtain new certificate**
2. **Update certificate paths in .env if needed**
3. **Replace certificate files:**
   ```bash
   # Backup old certificates
   cp /path/to/cert.pem /path/to/cert.pem.backup
   cp /path/to/key.pem /path/to/key.pem.backup
   
   # Install new certificates
   cp new_cert.pem /path/to/cert.pem
   cp new_key.pem /path/to/key.pem
   
   # Set proper permissions
   chmod 644 /path/to/cert.pem
   chmod 600 /path/to/key.pem
   ```

4. **Reload services:**
   ```bash
   docker-compose restart judge-server nginx
   ```

### 7. CAPTCHA Keys Rotation

**Downtime Required:** No
**Risk Level:** Low

#### Steps:

1. **Generate new keys in CAPTCHA provider dashboard**
2. **Update .env file:**
   ```bash
   sed -i "s/RECAPTCHA_SITE_KEY=.*/RECAPTCHA_SITE_KEY=new_site_key/" .env
   sed -i "s/RECAPTCHA_SECRET_KEY=.*/RECAPTCHA_SECRET_KEY=new_secret_key/" .env
   ```

3. **Restart backend:**
   ```bash
   docker-compose restart backend
   ```

4. **Update frontend configuration if needed**

## Bulk Rotation Procedure

For rotating multiple secrets simultaneously:

### 1. Preparation Phase

```bash
# Create backup
cp .env .env.backup.$(date +%Y%m%d_%H%M%S)

# Generate all new secrets
NEW_SECRET_KEY=$(python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())")
NEW_DB_PASSWORD=$(openssl rand -base64 32)
NEW_REDIS_PASSWORD=$(openssl rand -base64 24)
NEW_JUDGE_TOKEN=$(openssl rand -hex 32)
NEW_HMAC_KEY=$(openssl rand -hex 32)

# Save to temporary file for reference
cat > new_secrets.txt << EOF
SECRET_KEY=$NEW_SECRET_KEY
POSTGRES_PASSWORD=$NEW_DB_PASSWORD
REDIS_PASSWORD=$NEW_REDIS_PASSWORD
JUDGE_SERVER_TOKEN=$NEW_JUDGE_TOKEN
JUDGE_SERVER_HMAC_KEY=$NEW_HMAC_KEY
EOF
```

### 2. Database Updates

```bash
# Update database passwords
docker-compose exec postgres psql -U postgres -c "ALTER USER onlinejudge PASSWORD '$NEW_DB_PASSWORD';"
```

### 3. Configuration Updates

```bash
# Update .env file
sed -i "s/SECRET_KEY=.*/SECRET_KEY=$NEW_SECRET_KEY/" .env
sed -i "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$NEW_DB_PASSWORD/" .env
sed -i "s/REDIS_PASSWORD=.*/REDIS_PASSWORD=$NEW_REDIS_PASSWORD/" .env
sed -i "s/JUDGE_SERVER_TOKEN=.*/JUDGE_SERVER_TOKEN=$NEW_JUDGE_TOKEN/" .env

# For HMAC, keep old key as backup
CURRENT_HMAC=$(grep JUDGE_SERVER_HMAC_KEY= .env | cut -d= -f2)
sed -i "s/JUDGE_SERVER_HMAC_KEY=.*/JUDGE_SERVER_HMAC_KEY=$NEW_HMAC_KEY/" .env
echo "JUDGE_SERVER_HMAC_KEY_OLD=$CURRENT_HMAC" >> .env
```

### 4. Service Restart

```bash
# Restart all services
docker-compose down
docker-compose up -d
```

### 5. Verification

```bash
# Wait for services to start
sleep 30

# Test database connectivity
docker-compose exec backend python manage.py check --database default

# Test Redis connectivity
docker-compose exec redis redis-cli -a "$NEW_REDIS_PASSWORD" ping

# Test judge server communication
curl -X POST https://yourdomain.com/api/admin/test_judge_server/

# Test application functionality
curl -X GET https://yourdomain.com/api/health/
```

## Post-Rotation Verification

### Automated Testing Script

```bash
#!/bin/bash
# post_rotation_test.sh

echo "Starting post-rotation verification..."

# Test database
echo "Testing database connection..."
docker-compose exec backend python manage.py check --database default
if [ $? -eq 0 ]; then
    echo "✓ Database connection successful"
else
    echo "✗ Database connection failed"
    exit 1
fi

# Test Redis
echo "Testing Redis connection..."
docker-compose exec redis redis-cli -a "$REDIS_PASSWORD" ping > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✓ Redis connection successful"
else
    echo "✗ Redis connection failed"
    exit 1
fi

# Test judge server
echo "Testing judge server communication..."
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST https://yourdomain.com/api/admin/test_judge_server/)
if [ "$RESPONSE" -eq 200 ]; then
    echo "✓ Judge server communication successful"
else
    echo "✗ Judge server communication failed (HTTP $RESPONSE)"
    exit 1
fi

# Test authentication
echo "Testing authentication..."
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST https://yourdomain.com/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}')
if [ "$RESPONSE" -eq 200 ] || [ "$RESPONSE" -eq 400 ]; then
    echo "✓ Authentication endpoint accessible"
else
    echo "✗ Authentication endpoint failed (HTTP $RESPONSE)"
    exit 1
fi

echo "All post-rotation tests passed!"
```

## Monitoring and Alerting

### Log Monitoring

Monitor these log patterns after rotation:

```bash
# Authentication failures (may increase temporarily)
docker-compose logs backend | grep "authentication_failure"

# Database connection errors
docker-compose logs backend | grep "database.*error"

# Redis connection errors
docker-compose logs backend | grep "redis.*error"

# Judge server communication errors
docker-compose logs backend | grep "judge.*error"

# HMAC authentication errors
docker-compose logs judge-server | grep "HMAC.*failed"
```

### Health Check Script

```bash
#!/bin/bash
# health_check.sh

# Check all services are running
docker-compose ps | grep -q "Up" || { echo "Services not running"; exit 1; }

# Check application health
curl -f https://yourdomain.com/api/health/ || { echo "Health check failed"; exit 1; }

# Check judge server health
curl -f https://judge-server:8443/health || { echo "Judge server health check failed"; exit 1; }

echo "All health checks passed"
```

## Rollback Procedures

### Quick Rollback (All Secrets)

```bash
#!/bin/bash
# quick_rollback.sh

# Restore .env backup
BACKUP_FILE=$(ls -t .env.backup.* | head -n1)
cp "$BACKUP_FILE" .env

# Restart services
docker-compose down
docker-compose up -d

echo "Rollback completed using backup: $BACKUP_FILE"
```

### Selective Rollback

For rolling back individual secrets, reverse the rotation steps for that specific secret type.

## Security Considerations

### Secret Storage
- Never store secrets in version control
- Use encrypted storage for secret backups
- Limit access to secret files (chmod 600)
- Use secure channels for secret transmission

### Audit Trail
- Log all rotation activities
- Document who performed rotations and when
- Keep rotation history for compliance
- Monitor for unauthorized access attempts

### Testing
- Always test rotation procedures in staging first
- Verify rollback procedures work
- Test all application functionality after rotation
- Monitor system performance after rotation

## Compliance and Documentation

### Record Keeping
Maintain records of:
- Rotation dates and times
- Who performed the rotation
- Which secrets were rotated
- Any issues encountered
- Verification test results

### Compliance Requirements
Some compliance frameworks require:
- Regular secret rotation (PCI DSS, SOX, etc.)
- Documentation of rotation procedures
- Audit trails of rotation activities
- Testing of rotation procedures

## Emergency Procedures

### Suspected Compromise

If secrets are suspected to be compromised:

1. **Immediate Actions:**
   - Rotate all potentially compromised secrets immediately
   - Monitor logs for suspicious activity
   - Block suspicious IP addresses
   - Notify security team

2. **Investigation:**
   - Determine scope of compromise
   - Identify affected systems
   - Review access logs
   - Document findings

3. **Recovery:**
   - Rotate all secrets (not just suspected ones)
   - Update all systems
   - Verify system integrity
   - Implement additional monitoring

### Contact Information

For emergency secret rotation support:
- Security Team: security@company.com
- DevOps Team: devops@company.com
- On-call Engineer: +1-XXX-XXX-XXXX

Remember: Secret rotation is a critical security practice. Always follow procedures carefully and verify functionality after rotation.