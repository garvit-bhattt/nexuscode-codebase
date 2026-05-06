# Implementation Plan: Critical Security Fixes

## Overview

This implementation plan transforms the NexusCode online judge platform from an insecure development configuration to a production-ready system. The plan addresses critical vulnerabilities including hardcoded secrets, missing rate limiting, absent CAPTCHA protection, and insecure judge server communication.

The implementation is structured in 10 major phases with 56 tasks total, designed to be executed incrementally with validation checkpoints.

## Tasks

### Phase 1: Environment Configuration Infrastructure

- [x] 1. Create environment configuration management system
  - [x] 1.1 Implement EnvConfigManager class with validation methods
    - Create `OnlineJudge/OnlineJudge/OnlineJudge/utils/env_config.py`
    - Implement `load_required()`, `load_secret()`, `load_bool()`, `load_int()`, `load_url()` methods
    - Add type validation and conversion logic
    - Add minimum length validation for secrets
    - _Requirements: 1.1, 1.3, 1.4_

  - [ ] 1.2 Implement startup validation system
    - Create validation methods for all security-critical settings
    - Implement `validate_secrets()`, `validate_security_settings()`, `validate_production_settings()`
    - Add environment detection (dev/staging/production)
    - Collect and report all validation errors before startup
    - _Requirements: 1.7, 1.8, 7.1, 7.8_

  - [x] 1.3 Create .env.example template file
    - Document all required environment variables
    - Add description comments for each variable
    - Provide example values (non-sensitive)
    - Document minimum requirements for secrets
    - _Requirements: 1.5_

  - [x] 1.4 Update .gitignore to exclude secrets
    - Add `.env` to `.gitignore`
    - Add `*.env` pattern
    - Add `config/secret.key` if not already present
    - Verify no secrets in current commit
    - _Requirements: 1.2, 5.4_

### Phase 2: Secrets Migration

- [x] 2. Migrate all hardcoded secrets to environment variables
  - [x] 2.1 Migrate Django settings.py secrets
    - Replace hardcoded `SECRET_KEY` with `EnvConfigManager.load_secret()`
    - Replace hardcoded database password with environment variable
    - Replace hardcoded Redis password with environment variable
    - Add startup validation for all secrets
    - _Requirements: 5.2, 7.2, 7.3_

  - [x] 2.2 Migrate docker-compose.yml secrets
    - Replace `POSTGRES_PASSWORD` with `${POSTGRES_PASSWORD}`
    - Replace `REDIS_PASSWORD` with `${REDIS_PASSWORD}`
    - Replace `SECRET_KEY` with `${SECRET_KEY}`
    - Replace `JUDGE_SERVER_TOKEN` with `${JUDGE_SERVER_TOKEN}`
    - Add `env_file: .env` to all services
    - _Requirements: 5.1_

  - [x] 2.3 Migrate judge server configuration
    - Update judge server to load `JUDGE_SERVER_TOKEN` from environment
    - Update judge server to load `JUDGE_SERVER_HMAC_KEY` from environment
    - Add startup validation for required variables
    - Add clear error messages for missing variables
    - _Requirements: 5.3_

  - [ ] 2.4 Create secret generation script
    - Create `scripts/generate_secrets.py`
    - Generate cryptographically secure SECRET_KEY (50+ chars)
    - Generate secure database password (16+ chars)
    - Generate secure Redis password (16+ chars)
    - Generate secure HMAC key (32+ chars)
    - Output to `.env` file format
    - _Requirements: 5.5, 5.7_

- [ ] 3. Checkpoint - Verify secrets migration
  - Ensure all secrets loaded from environment variables
  - Ensure no hardcoded secrets in codebase
  - Ensure `.env.example` is complete
  - Ensure application starts with valid `.env` file
  - Ask the user if questions arise

### Phase 3: Rate Limiting System

- [ ] 4. Implement core rate limiting infrastructure
  - [ ] 4.1 Create Redis-backed rate limiter
    - Create `OnlineJudge/OnlineJudge/OnlineJudge/utils/rate_limiter.py`
    - Implement sliding window algorithm using Redis
    - Implement rate limit key generation (IP, user, combined)
    - Add Redis connection error handling
    - _Requirements: 2.5, 8.1_

  - [ ] 4.2 Create rate limiting decorator
    - Implement `@rate_limit()` decorator
    - Support configurable limits and windows
    - Support multiple key types (IP, user, IP+user)
    - Return HTTP 429 with appropriate headers
    - _Requirements: 2.4_

  - [ ] 4.3 Implement exponential backoff system
    - Track repeated violations in Redis
    - Implement progressive blocking (15min, 1hr, 24hr)
    - Store backoff duration in Redis with TTL
    - Reset backoff after clean period
    - _Requirements: 2.8_

  - [ ] 4.4 Add rate limit response headers
    - Implement `X-RateLimit-Limit` header
    - Implement `X-RateLimit-Remaining` header
    - Implement `X-RateLimit-Reset` header
    - Implement `Retry-After` header for 429 responses
    - _Requirements: 2.4_

- [ ] 5. Apply rate limiting to authentication endpoints
  - [ ] 5.1 Add rate limiting to login endpoint
    - Apply 5 attempts per 15 minutes per IP
    - Apply 8 attempts per 15 minutes per username
    - Apply 3 attempts per 15 minutes per IP+username
    - _Requirements: 2.1_

  - [ ] 5.2 Add rate limiting to registration endpoint
    - Apply 3 attempts per hour per IP
    - Apply 100 attempts per hour globally
    - _Requirements: 2.1_

  - [ ] 5.3 Add rate limiting to password reset endpoint
    - Apply 3 attempts per hour per IP
    - Apply 2 attempts per hour per email address
    - _Requirements: 2.1_

- [ ] 6. Apply rate limiting to submission endpoints
  - [ ] 6.1 Add rate limiting to code submission endpoint
    - Apply 10 submissions per minute per user
    - Apply 20 submissions per minute per IP
    - Enforce before judge server communication
    - _Requirements: 2.2_

  - [ ] 6.2 Add default rate limiting to all API endpoints
    - Apply 100 requests per minute per IP (default)
    - Apply 200 requests per minute per authenticated user (default)
    - Exclude health check endpoints
    - Implement admin bypass logic
    - _Requirements: 2.3, 2.6_

- [ ] 7. Checkpoint - Verify rate limiting
  - Test authentication endpoint rate limits
  - Test submission endpoint rate limits
  - Test exponential backoff
  - Verify rate limit headers
  - Ask the user if questions arise

### Phase 4: CAPTCHA Protection System

- [ ] 8. Implement CAPTCHA infrastructure
  - [ ] 8.1 Create CAPTCHA manager class
    - Create `OnlineJudge/OnlineJudge/OnlineJudge/utils/captcha.py`
    - Implement provider abstraction (reCAPTCHA v2, v3, hCaptcha)
    - Load configuration from environment variables
    - Implement provider selection logic
    - _Requirements: 3.5, 9.1_

  - [ ] 8.2 Implement reCAPTCHA v2 verification
    - Implement Google reCAPTCHA v2 API integration
    - Add 5-second timeout
    - Handle API errors gracefully
    - Return verification result with details
    - _Requirements: 3.5, 3.7_

  - [ ] 8.3 Implement reCAPTCHA v3 verification
    - Implement Google reCAPTCHA v3 API integration
    - Add score threshold validation
    - Add 5-second timeout
    - Handle API errors gracefully
    - _Requirements: 3.5, 3.7_

  - [ ] 8.4 Implement hCaptcha verification
    - Implement hCaptcha API integration
    - Add 5-second timeout
    - Handle API errors gracefully
    - Return verification result with details
    - _Requirements: 3.5, 3.7_

  - [ ] 8.5 Implement token replay prevention
    - Cache validated tokens in Redis with 5-minute TTL
    - Check for duplicate tokens before validation
    - Return clear error for replay attempts
    - _Requirements: 3.6_

  - [ ] 8.6 Create CAPTCHA decorator
    - Implement `@require_captcha()` decorator
    - Support configurable failure threshold
    - Support progressive requirement (login)
    - Return HTTP 400 for CAPTCHA failures
    - _Requirements: 3.4_

- [ ] 9. Apply CAPTCHA protection to endpoints
  - [ ] 9.1 Add CAPTCHA to registration endpoint
    - Apply `@require_captcha()` decorator
    - Require CAPTCHA for all registration attempts
    - Validate token server-side
    - _Requirements: 3.1_

  - [ ] 9.2 Add progressive CAPTCHA to login endpoint
    - Track failed login attempts in Redis
    - Require CAPTCHA after 3 failed attempts from same IP
    - Reset counter on successful login
    - _Requirements: 3.2_

  - [ ] 9.3 Add CAPTCHA to password reset endpoint
    - Apply `@require_captcha()` decorator
    - Require CAPTCHA for all password reset requests
    - Validate token server-side
    - _Requirements: 3.3_

- [ ] 10. Checkpoint - Verify CAPTCHA protection
  - Test registration CAPTCHA requirement
  - Test progressive login CAPTCHA
  - Test password reset CAPTCHA
  - Test token replay prevention
  - Ask the user if questions arise

### Phase 5: Secure Judge Server Communication

- [ ] 11. Implement HMAC authentication infrastructure
  - [ ] 11.1 Create HMAC signing utilities
    - Create `OnlineJudge/OnlineJudge/OnlineJudge/utils/hmac_auth.py`
    - Implement `sign_request()` function
    - Implement `verify_signature()` function
    - Support timestamp inclusion
    - _Requirements: 4.2, 4.3_

  - [ ] 11.2 Implement request signing for backend
    - Add HMAC signature to all judge server requests
    - Include timestamp in `X-Timestamp` header
    - Include signature in `X-Signature` header
    - Sign request body with shared secret
    - _Requirements: 4.2, 4.3_

  - [ ] 11.3 Implement response verification for backend
    - Verify HMAC signature on all judge server responses
    - Verify timestamp freshness (5-minute window)
    - Log and reject invalid signatures
    - Handle verification errors gracefully
    - _Requirements: 4.4, 4.5_

  - [ ] 11.4 Implement HMAC key rotation support
    - Support current and old HMAC keys simultaneously
    - Add grace period for old keys (configurable)
    - Log old key usage as warning
    - Document key rotation procedure
    - _Requirements: 4.9_

- [ ] 12. Implement judge server authentication middleware
  - [ ] 12.1 Create authentication middleware for judge server
    - Create middleware in `JudgeServer/server/auth_middleware.py`
    - Validate HMAC signature on all incoming requests
    - Validate timestamp freshness (5-minute window)
    - Reject invalid requests with HTTP 401
    - Exclude health check endpoint from authentication
    - _Requirements: 4.6, 4.7_

  - [ ] 12.2 Integrate middleware into judge server
    - Add middleware to judge server request pipeline
    - Load HMAC key from environment variable
    - Configure timestamp window tolerance
    - Add comprehensive error logging
    - _Requirements: 4.6, 4.8_

- [ ] 13. Implement TLS/SSL configuration
  - [ ] 13.1 Configure HTTPS for judge server
    - Update judge server to listen on HTTPS only
    - Load TLS certificate paths from environment variables
    - Require TLS 1.2+
    - Configure strong cipher suites only
    - _Requirements: 4.1, 4.12_

  - [ ] 13.2 Configure backend HTTPS client
    - Update backend to connect via HTTPS only
    - Enable certificate validation by default
    - Support custom CA certificates
    - Support self-signed certificates (dev only)
    - _Requirements: 4.1, 4.11_

- [ ] 14. Checkpoint - Verify judge server security
  - Test HMAC request signing
  - Test HMAC response verification
  - Test timestamp validation
  - Test HTTPS enforcement
  - Ask the user if questions arise

### Phase 6: Security Logging

- [ ] 15. Implement security logging infrastructure
  - [ ] 15.1 Create structured security logger
    - Create `OnlineJudge/OnlineJudge/OnlineJudge/utils/security_logger.py`
    - Implement JSON logging format
    - Add correlation ID support
    - Implement automatic log sanitization
    - _Requirements: 6.7, 6.8, 6.9_

  - [ ] 15.2 Implement authentication failure logging
    - Log failed login attempts with IP, username, timestamp
    - Log failed registration attempts
    - Log failed password reset attempts
    - Include failure reason in logs
    - _Requirements: 6.1_

  - [ ] 15.3 Implement rate limit violation logging
    - Log endpoint, IP, user for violations
    - Log limit type and value
    - Log violation count
    - Include timestamp
    - _Requirements: 6.2_

  - [ ] 15.4 Implement CAPTCHA failure logging
    - Log endpoint and IP for failures
    - Log failure reason (invalid token, replay, timeout)
    - Log CAPTCHA provider
    - Include timestamp
    - _Requirements: 6.3_

  - [ ] 15.5 Implement judge communication failure logging
    - Log signature validation failures
    - Log timestamp validation failures
    - Log network errors
    - Sanitize request/response details
    - _Requirements: 6.4_

  - [ ] 15.6 Implement admin action logging
    - Log rate limit resets
    - Log IP whitelist changes
    - Log configuration changes
    - Include admin user, action, timestamp
    - _Requirements: 6.6_

  - [ ] 15.7 Configure log rotation
    - Set up daily log rotation
    - Compress old logs
    - Configure retention period (30 days default)
    - Document rotation configuration
    - _Requirements: 6.10_

### Phase 7: Security Configuration Validation

- [ ] 16. Implement production security validation
  - [ ] 16.1 Create security validation module
    - Create `OnlineJudge/OnlineJudge/OnlineJudge/utils/security_validation.py`
    - Implement validation methods for all security settings
    - Collect all validation errors before reporting
    - Support warning vs critical error levels
    - _Requirements: 7.8_

  - [ ] 16.2 Implement DEBUG mode validation
    - Validate `DEBUG=False` in production
    - Prevent startup if `DEBUG=True` in production
    - Add clear error message
    - _Requirements: 7.1_

  - [ ] 16.3 Implement HTTPS enforcement validation
    - Validate `SECURE_SSL_REDIRECT=True` in production
    - Validate `SESSION_COOKIE_SECURE=True` in production
    - Validate `CSRF_COOKIE_SECURE=True` in production
    - Prevent startup if misconfigured
    - _Requirements: 7.4_

  - [ ] 16.4 Implement cookie security validation
    - Validate `SESSION_COOKIE_SECURE=True`
    - Validate `SESSION_COOKIE_HTTPONLY=True`
    - Validate `CSRF_COOKIE_SECURE=True`
    - Validate `CSRF_COOKIE_HTTPONLY=True`
    - _Requirements: 7.6_

  - [ ] 16.5 Implement CORS settings validation
    - Validate `CORS_ALLOW_ALL_ORIGINS=False` in production
    - Validate specific origins are whitelisted
    - Prevent startup if misconfigured
    - _Requirements: 7.5_

  - [ ] 16.6 Implement CSRF protection validation
    - Validate CSRF middleware is enabled
    - Validate CSRF token validation is enabled
    - Prevent startup if disabled
    - _Requirements: 7.7_

  - [ ] 16.7 Create Django management command for validation
    - Create `python manage.py validate_security` command
    - Output human-readable validation results
    - Exit with code 1 on failure, 0 on success
    - _Requirements: 7.9_

- [ ] 17. Checkpoint - Verify security validation
  - Test validation with invalid configuration
  - Test validation with valid configuration
  - Test management command
  - Verify startup prevention for critical failures
  - Ask the user if questions arise

### Phase 8: Rate Limiting Management APIs

- [ ] 18. Implement rate limiting management endpoints
  - [x] 18.1 Create rate limit statistics API
    - Create endpoint to view total requests blocked per endpoint
    - Create endpoint to view top violators (IPs and users)
    - Create endpoint to view rate limit utilization
    - Require admin authentication
    - _Requirements: 8.2, 8.3_

  - [x] 18.2 Create rate limit viewing API
    - Create endpoint to list all configured rate limits
    - Show endpoint, limit, window for each
    - Show current usage statistics
    - Require admin authentication
    - _Requirements: 8.3_

  - [x] 18.3 Create rate limit reset API
    - Create endpoint to reset rate limits for specific users
    - Create endpoint to reset rate limits for specific IPs
    - Log all reset actions
    - Require admin authentication
    - _Requirements: 8.6_

  - [x] 18.4 Create IP whitelist management API
    - Create endpoint to add whitelisted IPs
    - Create endpoint to remove whitelisted IPs
    - Create endpoint to list whitelisted IPs
    - Log all whitelist changes
    - Require admin authentication
    - _Requirements: 8.5_

### Phase 9: CAPTCHA Management APIs

- [ ] 19. Implement CAPTCHA management endpoints
  - [x] 19.1 Create CAPTCHA testing API
    - Create endpoint to test CAPTCHA integration
    - Support testing all providers
    - Return detailed verification results
    - Require admin authentication
    - _Requirements: 9.3_

  - [x] 19.2 Create CAPTCHA metrics API
    - Track success rates per provider
    - Track failure reasons
    - Track API response times
    - Store metrics in Redis with TTL
    - _Requirements: 9.4_

  - [x] 19.3 Create CAPTCHA metrics viewing API
    - Create endpoint to view CAPTCHA metrics
    - Show success/failure rates
    - Show response times
    - Require admin authentication
    - _Requirements: 9.5_

### Phase 10: Judge Server Security Hardening

- [ ] 20. Implement judge server security features
  - [x] 20.1 Implement concurrent execution limiting
    - Track active submissions in Redis
    - Limit to 50 concurrent submissions (configurable)
    - Return HTTP 503 when limit exceeded
    - _Requirements: 10.4_

  - [x] 20.2 Implement request payload validation
    - Validate JSON schema for all requests
    - Validate required fields
    - Validate field types
    - Return HTTP 400 for invalid payloads
    - _Requirements: 10.6, 10.8_

  - [x] 20.3 Implement submission payload validation
    - Validate language is supported
    - Validate code length limits
    - Validate test case IDs exist
    - Reject invalid payloads before execution
    - _Requirements: 10.8_

  - [x] 20.4 Implement judge server security logging
    - Log authentication failures
    - Log rejected requests
    - Log validation failures
    - Sanitize submission code and test data from logs
    - _Requirements: 10.5, 10.9_

  - [x] 20.5 Create health check endpoint
    - Create `/health` endpoint
    - No authentication required
    - Return HTTP 200 when healthy
    - Return service status information
    - _Requirements: 10.10_

  - [x] 20.6 Implement response signing for judge server
    - Sign all response bodies with HMAC
    - Include signature in response header
    - Include timestamp in response header
    - _Requirements: 10.3_

- [x] 21. Final checkpoint - Complete security audit
  - Run complete security validation
  - Test all authentication flows with rate limiting and CAPTCHA
  - Test judge server HMAC authentication
  - Verify all security logging is working
  - Verify no secrets in codebase or git history
  - Ask the user if questions arise

### Phase 11: Documentation and Deployment

- [ ] 22. Create comprehensive documentation
  - [x] 22.1 Create migration guide
    - Document step-by-step migration process
    - Provide secret generation instructions
    - Document rollback procedures
    - Document common issues and solutions
    - _Requirements: 5.5_

  - [x] 22.2 Create secrets rotation guide
    - Document rotation steps for each secret type
    - Document downtime requirements
    - Document testing procedures
    - Document rollback procedures
    - _Requirements: 5.6_

  - [x] 22.3 Create production deployment checklist
    - List all required environment variables
    - List all security validation checks
    - List secret generation requirements
    - List verification steps
    - _Requirements: 5.7_

  - [x] 22.4 Create CAPTCHA provider setup guide
    - Document reCAPTCHA v2 setup
    - Document reCAPTCHA v3 setup
    - Document hCaptcha setup
    - Document API key generation for each provider
    - _Requirements: 9.8_

  - [x] 22.5 Update main README with security features
    - Document environment variable requirements
    - Document rate limiting configuration
    - Document CAPTCHA configuration
    - Document judge server security
    - _Requirements: 1.5_

- [x] 23. Final verification and deployment preparation
  - Ensure all tests pass
  - Ensure security validation passes
  - Ensure documentation is complete
  - Ensure `.env.example` is up to date
  - Ask the user if ready for deployment

## Notes

- All tasks reference specific requirements from the requirements document
- Tasks are designed to be executed incrementally with validation checkpoints
- Each checkpoint ensures system stability before proceeding
- Security logging is integrated throughout all phases
- All secrets must be loaded from environment variables, never hardcoded
- Rate limiting and CAPTCHA protection are applied progressively
- Judge server communication is secured with HMAC authentication and HTTPS
- Production deployment requires passing all security validation checks

## Implementation Guidelines

1. **Incremental Implementation**: Each task builds on previous tasks
2. **Validation First**: Implement validation before enforcement
3. **Logging Always**: Add security logging for all security events
4. **Test Thoroughly**: Test each feature before moving to next task
5. **Document Everything**: Update documentation as features are implemented
6. **Security First**: Never compromise security for convenience
7. **Environment Variables**: All configuration via environment variables
8. **Fail Secure**: Default to secure behavior when in doubt
