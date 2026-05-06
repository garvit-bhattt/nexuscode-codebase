# Production Deployment Checklist

This comprehensive checklist ensures your NexusCode online judge platform is properly configured and secured for production deployment.

## Pre-Deployment Requirements

### System Requirements
- [ ] **Operating System**: Linux (Ubuntu 20.04+ or CentOS 8+ recommended)
- [ ] **Docker**: Version 20.10+
- [ ] **Docker Compose**: Version 1.29+
- [ ] **Memory**: Minimum 8GB RAM (16GB+ recommended)
- [ ] **Storage**: Minimum 100GB SSD (500GB+ recommended)
- [ ] **Network**: Static IP address and domain name configured

### External Services
- [ ] **Database**: PostgreSQL 12+ instance available
- [ ] **Redis**: Redis 6.0+ instance available
- [ ] **SSL Certificate**: Valid SSL certificate obtained
- [ ] **CAPTCHA Provider**: Account created (reCAPTCHA or hCaptcha)
- [ ] **DNS**: Domain name pointing to server IP
- [ ] **Firewall**: Ports 80, 443 open; other ports restricted

## Environment Configuration

### 1. Secret Generation
- [ ] **Run secret generation script**:
  ```bash
  cd scripts/
  python generate_secrets.py
  ```
- [ ] **Verify .env file created** with all required secrets
- [ ] **Backup .env file** to secure location
- [ ] **Set proper file permissions**:
  ```bash
  chmod 600 .env
  chown root:root .env
  ```

### 2. Environment Variables Validation

#### Required Variables Checklist
- [ ] `SECRET_KEY` (50+ characters, cryptographically secure)
- [ ] `DEBUG=False` (CRITICAL: Must be False in production)
- [ ] `ALLOWED_HOSTS` (comma-separated list of your domains)
- [ ] `POSTGRES_DB` (database name)
- [ ] `POSTGRES_USER` (database username)
- [ ] `POSTGRES_PASSWORD` (16+ characters, secure password)
- [ ] `POSTGRES_HOST` (database host)
- [ ] `POSTGRES_PORT` (database port, default 5432)
- [ ] `REDIS_HOST` (Redis server host)
- [ ] `REDIS_PORT` (Redis server port, default 6379)
- [ ] `REDIS_PASSWORD` (16+ characters, secure password)
- [ ] `REDIS_DB` (Redis database number, default 0)

#### Security Configuration
- [ ] `SECURE_SSL_REDIRECT=True`
- [ ] `SESSION_COOKIE_SECURE=True`
- [ ] `CSRF_COOKIE_SECURE=True`
- [ ] `SESSION_COOKIE_HTTPONLY=True`
- [ ] `CSRF_COOKIE_HTTPONLY=True`
- [ ] `SECURE_BROWSER_XSS_FILTER=True`
- [ ] `SECURE_CONTENT_TYPE_NOSNIFF=True`
- [ ] `X_FRAME_OPTIONS=DENY`

#### CORS Configuration
- [ ] `CORS_ALLOW_ALL_ORIGINS=False`
- [ ] `CORS_ALLOWED_ORIGINS` (specific domains only)
- [ ] `CORS_ALLOW_CREDENTIALS=True`

#### Judge Server Configuration
- [ ] `JUDGE_SERVER_TOKEN` (32+ characters, secure token)
- [ ] `JUDGE_SERVER_HMAC_KEY` (32+ characters, secure key)
- [ ] `JUDGE_SERVER_HTTPS_ENABLED=true`
- [ ] `TLS_CERT_PATH` (path to SSL certificate)
- [ ] `TLS_KEY_PATH` (path to SSL private key)
- [ ] `MAX_CONCURRENT_SUBMISSIONS` (default 50)

#### Rate Limiting Configuration
- [ ] `RATE_LIMIT_ENABLED=true`
- [ ] `REDIS_HOST` and `REDIS_PASSWORD` configured for rate limiting

#### CAPTCHA Configuration (choose one)
**Option A: reCAPTCHA v2**
- [ ] `CAPTCHA_PROVIDER=recaptcha_v2`
- [ ] `RECAPTCHA_SITE_KEY` (from Google reCAPTCHA console)
- [ ] `RECAPTCHA_SECRET_KEY` (from Google reCAPTCHA console)

**Option B: hCaptcha**
- [ ] `CAPTCHA_PROVIDER=hcaptcha`
- [ ] `HCAPTCHA_SITE_KEY` (from hCaptcha dashboard)
- [ ] `HCAPTCHA_SECRET_KEY` (from hCaptcha dashboard)

### 3. SSL/TLS Certificate Setup
- [ ] **Certificate files present**:
  - Certificate file (`.pem` or `.crt`)
  - Private key file (`.key` or `.pem`)
  - Certificate chain file (if required)
- [ ] **Certificate validity verified**:
  ```bash
  openssl x509 -in certificate.pem -text -noout
  ```
- [ ] **Certificate includes all required domains**
- [ ] **Private key permissions set correctly**:
  ```bash
  chmod 600 private_key.pem
  ```
- [ ] **Certificate expiration date noted** for renewal planning

## Security Validation

### 1. Run Security Validation Command
- [ ] **Execute security validation**:
  ```bash
  python manage.py validate_security
  ```
- [ ] **All validation checks pass** (no errors or warnings)
- [ ] **Fix any reported issues** before proceeding

### 2. Manual Security Checks
- [ ] **No hardcoded secrets** in codebase
- [ ] **No secrets in git history**:
  ```bash
  git log --all --full-history -- .env
  ```
- [ ] **Debug mode disabled** (`DEBUG=False`)
- [ ] **Admin interface secured** (strong admin password)
- [ ] **Database user has minimal privileges**
- [ ] **Redis authentication enabled**

### 3. Network Security
- [ ] **Firewall configured**:
  - Port 80 (HTTP) open for redirect
  - Port 443 (HTTPS) open
  - Port 22 (SSH) restricted to admin IPs
  - All other ports closed
- [ ] **SSH key-based authentication** (password auth disabled)
- [ ] **Fail2ban or similar** intrusion prevention installed
- [ ] **Regular security updates** scheduled

## Application Configuration

### 1. Database Setup
- [ ] **Database created** and accessible
- [ ] **Database user created** with appropriate permissions
- [ ] **Database migrations applied**:
  ```bash
  python manage.py migrate
  ```
- [ ] **Database backup strategy** implemented
- [ ] **Database connection pooling** configured

### 2. Static Files and Media
- [ ] **Static files collected**:
  ```bash
  python manage.py collectstatic --noinput
  ```
- [ ] **Media directory permissions** set correctly
- [ ] **CDN configured** (if applicable)

### 3. Admin User Setup
- [ ] **Superuser created**:
  ```bash
  python manage.py createsuperuser
  ```
- [ ] **Strong admin password** set
- [ ] **Admin email configured**
- [ ] **Two-factor authentication** enabled (if available)

## Docker Configuration

### 1. Docker Compose Validation
- [ ] **docker-compose.yml updated** with production settings
- [ ] **Environment variables** properly referenced
- [ ] **Volume mounts** configured for persistence
- [ ] **Network configuration** secure
- [ ] **Resource limits** set appropriately

### 2. Container Security
- [ ] **Non-root user** in containers where possible
- [ ] **Minimal base images** used
- [ ] **Security updates** applied to base images
- [ ] **Secrets not in Dockerfile** or docker-compose.yml

### 3. Service Configuration
- [ ] **Health checks** configured for all services
- [ ] **Restart policies** set to `unless-stopped`
- [ ] **Log rotation** configured
- [ ] **Resource monitoring** enabled

## Testing and Validation

### 1. Functional Testing
- [ ] **Application starts successfully**:
  ```bash
  docker-compose up -d
  docker-compose ps
  ```
- [ ] **All services healthy**:
  ```bash
  docker-compose logs
  ```
- [ ] **Database connectivity** verified
- [ ] **Redis connectivity** verified
- [ ] **Judge server communication** working

### 2. Security Feature Testing

#### Rate Limiting Tests
- [ ] **Login rate limiting** works:
  ```bash
  # Should block after 5 failed attempts
  for i in {1..10}; do
    curl -X POST https://yourdomain.com/api/login \
      -H "Content-Type: application/json" \
      -d '{"username":"test","password":"wrong"}'
  done
  ```
- [ ] **Registration rate limiting** works
- [ ] **API rate limiting** works
- [ ] **Rate limit headers** present in responses

#### CAPTCHA Testing
- [ ] **Registration requires CAPTCHA**
- [ ] **Password reset requires CAPTCHA**
- [ ] **Progressive login CAPTCHA** works after failed attempts
- [ ] **CAPTCHA validation** rejects invalid tokens

#### HTTPS and Security Headers
- [ ] **HTTP redirects to HTTPS**:
  ```bash
  curl -I http://yourdomain.com/
  ```
- [ ] **Security headers present**:
  ```bash
  curl -I https://yourdomain.com/
  ```
- [ ] **SSL certificate valid**:
  ```bash
  openssl s_client -connect yourdomain.com:443 -servername yourdomain.com
  ```

#### Judge Server Security
- [ ] **HMAC authentication** required
- [ ] **Direct judge server access** blocked
- [ ] **Request payload validation** working
- [ ] **Concurrent execution limiting** working

### 3. Performance Testing
- [ ] **Load testing** completed
- [ ] **Response times** acceptable
- [ ] **Resource usage** within limits
- [ ] **Database performance** optimized

## Monitoring and Logging

### 1. Log Configuration
- [ ] **Application logs** configured
- [ ] **Security logs** enabled
- [ ] **Access logs** enabled
- [ ] **Error logs** configured
- [ ] **Log rotation** set up
- [ ] **Log retention policy** defined

### 2. Monitoring Setup
- [ ] **Health check endpoints** accessible
- [ ] **System monitoring** (CPU, memory, disk)
- [ ] **Application monitoring** (response times, errors)
- [ ] **Security monitoring** (failed logins, rate limits)
- [ ] **Alert thresholds** configured
- [ ] **Notification channels** set up

### 3. Backup Strategy
- [ ] **Database backups** automated
- [ ] **File system backups** configured
- [ ] **Configuration backups** included
- [ ] **Backup restoration** tested
- [ ] **Backup retention policy** defined
- [ ] **Off-site backup storage** configured

## Final Deployment Steps

### 1. Pre-Deployment Verification
- [ ] **All checklist items completed**
- [ ] **Staging environment tested**
- [ ] **Rollback plan prepared**
- [ ] **Maintenance window scheduled**
- [ ] **Team notifications sent**

### 2. Deployment Execution
- [ ] **Services stopped gracefully**:
  ```bash
  docker-compose down
  ```
- [ ] **Latest images pulled**:
  ```bash
  docker-compose pull
  ```
- [ ] **Services started**:
  ```bash
  docker-compose up -d
  ```
- [ ] **Health checks passed**
- [ ] **Smoke tests completed**

### 3. Post-Deployment Validation
- [ ] **All services running**:
  ```bash
  docker-compose ps
  ```
- [ ] **Application accessible** via HTTPS
- [ ] **Authentication working**
- [ ] **Judge server functional**
- [ ] **Rate limiting active**
- [ ] **CAPTCHA protection working**
- [ ] **Security logging active**

## Post-Deployment Tasks

### 1. Monitoring Setup
- [ ] **Monitor logs** for first 24 hours
- [ ] **Check error rates**
- [ ] **Verify security events** are logged
- [ ] **Monitor performance metrics**
- [ ] **Review resource usage**

### 2. Documentation Updates
- [ ] **Update deployment documentation**
- [ ] **Document any issues encountered**
- [ ] **Update runbooks**
- [ ] **Share access credentials** securely
- [ ] **Update emergency contacts**

### 3. Security Hardening
- [ ] **Change default passwords**
- [ ] **Remove unnecessary services**
- [ ] **Update system packages**
- [ ] **Configure automatic security updates**
- [ ] **Set up intrusion detection**

## Maintenance Schedule

### Daily Tasks
- [ ] **Monitor system health**
- [ ] **Check error logs**
- [ ] **Verify backups completed**

### Weekly Tasks
- [ ] **Review security logs**
- [ ] **Check system updates**
- [ ] **Monitor performance trends**
- [ ] **Test backup restoration**

### Monthly Tasks
- [ ] **Security audit**
- [ ] **Performance review**
- [ ] **Capacity planning**
- [ ] **Update documentation**

### Quarterly Tasks
- [ ] **Rotate secrets** (see SECRETS_ROTATION_GUIDE.md)
- [ ] **Security assessment**
- [ ] **Disaster recovery test**
- [ ] **Update dependencies**

## Emergency Procedures

### Rollback Plan
If critical issues occur:

1. **Immediate rollback**:
   ```bash
   docker-compose down
   git checkout previous-stable-tag
   docker-compose up -d
   ```

2. **Restore database** (if needed):
   ```bash
   # Restore from latest backup
   ```

3. **Notify stakeholders**
4. **Investigate issues**
5. **Plan fix and re-deployment**

### Emergency Contacts
- **System Administrator**: admin@company.com
- **Security Team**: security@company.com
- **DevOps Team**: devops@company.com
- **On-call Engineer**: +1-XXX-XXX-XXXX

## Compliance Considerations

### Data Protection
- [ ] **GDPR compliance** (if applicable)
- [ ] **Data encryption** at rest and in transit
- [ ] **Data retention policies** implemented
- [ ] **User consent mechanisms** in place

### Security Standards
- [ ] **OWASP Top 10** vulnerabilities addressed
- [ ] **Security headers** implemented
- [ ] **Input validation** comprehensive
- [ ] **Authentication** secure
- [ ] **Authorization** properly implemented

### Audit Requirements
- [ ] **Audit logging** enabled
- [ ] **Access controls** documented
- [ ] **Change management** process followed
- [ ] **Security policies** documented

## Sign-off

### Technical Review
- [ ] **System Administrator** approval: _________________ Date: _______
- [ ] **Security Team** approval: _________________ Date: _______
- [ ] **DevOps Team** approval: _________________ Date: _______

### Business Approval
- [ ] **Project Manager** approval: _________________ Date: _______
- [ ] **Business Owner** approval: _________________ Date: _______

### Final Deployment Authorization
- [ ] **Deployment Manager** approval: _________________ Date: _______

---

**Deployment Date**: _________________
**Deployed By**: _________________
**Deployment Version**: _________________
**Rollback Plan Verified**: Yes / No
**All Tests Passed**: Yes / No

**Notes**:
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

Remember: This checklist is a living document. Update it based on lessons learned and changing requirements.