# Nexus Code by avpthegreat

Welcome to **Nexus Code**, a startup idea by avpthegreat. Nexus Code is a next-generation online judge platform designed to gamify the coding experience and offer SaaS solutions to colleges and universities. Our mission is to help institutions transition from pen-and-paper CS exams to a modern, engaging, and fair digital environment for students.

---

## Branding & Startup Vision

**Nexus Code** is powered by avpthegreat. Our vision is to:

- Gamify the coding experience for students and professionals
- Offer SaaS to colleges for digital CS exams, replacing pen-and-paper with a better, fairer, and more engaging platform
- Provide real-time proctoring, contest management, and automated feedback

---

## Security Features

**Nexus Code** implements enterprise-grade security measures to protect your platform and users:

### 🔐 Authentication & Access Control
- **Environment-based Configuration**: All secrets managed via environment variables
- **Strong Password Policies**: Enforced minimum complexity requirements
- **Session Security**: Secure cookies with HttpOnly and Secure flags
- **CSRF Protection**: Built-in Cross-Site Request Forgery protection

### 🛡️ Rate Limiting & DDoS Protection
- **Redis-backed Rate Limiting**: Prevents brute force attacks and API abuse
- **Progressive Blocking**: Exponential backoff for repeated violations
- **Endpoint-specific Limits**: Customized limits for authentication, submissions, and API calls
- **IP Whitelisting**: Admin-managed IP whitelist for trusted sources

### 🤖 CAPTCHA Protection
- **Multiple Provider Support**: reCAPTCHA v2, reCAPTCHA v3, and hCaptcha
- **Progressive CAPTCHA**: Required after failed login attempts
- **Token Replay Prevention**: Prevents CAPTCHA token reuse
- **Admin Management**: Real-time CAPTCHA metrics and testing tools

### 🔒 Judge Server Security
- **HMAC Authentication**: Cryptographic request signing between services
- **HTTPS Enforcement**: TLS 1.2+ with strong cipher suites
- **Request Validation**: Comprehensive payload validation and sanitization
- **Concurrent Limiting**: Prevents resource exhaustion attacks

### 📊 Security Monitoring & Logging
- **Structured Security Logging**: JSON-formatted security events
- **Real-time Monitoring**: Authentication failures, rate limit violations, and suspicious activity
- **Admin APIs**: Security statistics, rate limit management, and IP whitelisting
- **Audit Trail**: Complete logging of admin actions and security events

### 🔧 Production Security Validation
- **Startup Validation**: Automatic security configuration checks
- **Management Commands**: `python manage.py validate_security`
- **Environment Detection**: Different security policies for dev/staging/production
- **Compliance Checks**: HTTPS enforcement, secure cookies, and CORS validation

---

## Features

- **Contest Types:**
  - **ACM (ICPC):** Only fully correct solutions are accepted (AC). No partial credit.
  - **OI (Olympiad):** Partial scoring per test case. Each passed test case earns points.
- **Judging Engines (Dual Engine):**
  - **Internal Judger:** Lightweight, Docker-based C++ judger.
  - **Judge0 Integration:** High-security, enterprise-grade sandbox for 60+ languages.
- **Problem Management:**
  - **Native Worksheet:** Edit test cases directly as text in the admin UI (no zips required).
  - **Zip Upload:** Support for legacy bulk test case data.
- **Submission Results:**
  - **AC (Accepted):** Solution passed all test cases.
  - **WA (Wrong Answer):** Solution failed at least one test case.
  - **PC (Partial Correct):** (OI only) Some test cases passed, some failed.

- **User Authentication:**
  - Registration, login, password reset, and email verification.
  - Two-factor authentication (2FA) support.
- **Proctoring:**
  - Fullscreen enforcement during contests.
  - Tracks and warns on fullscreen exits; auto-submits after repeated violations.
  - Admin panel for real-time monitoring.
- **Contest Result Emails:**
  - After contest ends, users receive a summary of their results via email.
- **Admin Tools:**
  - Contest management, announcements, user management, and bulk result mailing.
- **Extensible API:**
  - RESTful endpoints for all major actions.

---

## How It Works

### Contest Flow

1. **User registers and verifies email.**
2. **User joins a contest (ACM or OI).**
3. **Submits solutions:**
   - ACM: Only AC counts.
   - OI: Partial scores possible.
4. **Proctoring active:**
   - Must stay in fullscreen.
   - Exiting fullscreen triggers warnings and is logged.
5. **After contest:**
   - Results are emailed to participants.
   - Admin can view all attempts and violations.

### Email Services

- **Authentication:**
  - Email verification after registration.
  - Password reset emails.
- **Contest Results:**
  - Automated summary sent to each participant after contest.

---

## Quick Start Guide

### Prerequisites

Before starting, ensure you have:
- Python 3.8+
- Node.js 14+
- Redis server (for rate limiting and caching)
- PostgreSQL (recommended for production)

### Step 1: Environment Configuration

1. **Generate secure secrets:**
   ```bash
   cd scripts/
   python generate_secrets.py
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Required environment variables:**
   ```bash
   # Security
   SECRET_KEY=your_generated_secret_key
   DEBUG=False  # CRITICAL: Must be False in production
   
   # Database
   POSTGRES_PASSWORD=your_secure_db_password
   
   # Redis (for rate limiting)
   REDIS_PASSWORD=your_secure_redis_password
   
   # Judge Server Security
   JUDGE_SERVER_TOKEN=your_secure_judge_token
   JUDGE_SERVER_HMAC_KEY=your_secure_hmac_key
   
   # CAPTCHA (choose one provider)
   CAPTCHA_PROVIDER=recaptcha_v2
   RECAPTCHA_SITE_KEY=your_recaptcha_site_key
   RECAPTCHA_SECRET_KEY=your_recaptcha_secret_key
   
   # HTTPS (production)
   SECURE_SSL_REDIRECT=True
   SESSION_COOKIE_SECURE=True
   CSRF_COOKIE_SECURE=True
   ```

### Step 2: Install Backend Dependencies

```bash
cd OnlineJudge
python3 -m venv venv
source venv/bin/activate
pip install -r deploy/requirements.txt
```

### Step 3: Run Security Validation

```bash
python3 manage.py validate_security
```
Fix any reported security issues before proceeding.

### Step 4: Run Database Migrations

```bash
python3 manage.py makemigrations
python3 manage.py migrate
```

### Step 5: Create Super Admin

```bash
python3 manage.py createsuperuser
```

Follow prompts to set username, email, and password.

### Step 6: Start Backend Server

```bash
python3 manage.py runserver 0.0.0.0:8000
```

Backend will run at `http://localhost:8000`

### Step 7: Start Frontend (in new terminal)

```bash
cd ../OnlineJudgeFE
npm install
npm run dev
```

Frontend will run at `http://localhost:8080`

### Step 8: Start Dramatiq Worker (in new terminal, for emails)

```bash
cd OnlineJudge
source venv/bin/activate
python3 -m dramatiq account.tasks
```

---

## SMTP Setup (Enable Emails)

### Option 1: Using Gmail (Recommended for Testing)

1. **Enable 2-Step Verification** in your Google Account
2. **Generate App Password:**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Copy the 16-character password

3. **Configure in Admin Panel:**
   - Login at `http://localhost:8080/admin`
   - Navigate to **System** → **Configuration**
   - Fill in SMTP settings:
   ```
   Server: smtp.gmail.com
   Port: 587
   Email: your-email@gmail.com
   Password: [16-character app password]
   TLS: ✓ Enable
   ```

   - Click **Save**
   - Click **Test Email** to verify

### Option 2: Using Other SMTP Providers

**Outlook/Hotmail:**

```
Server: smtp-mail.outlook.com
Port: 587
TLS: Enabled
```

**Yahoo Mail:**

```
Server: smtp.mail.yahoo.com
Port: 587
TLS: Enabled
```

**SendGrid:**

```
Server: smtp.sendgrid.net
Port: 587
Email: apikey
Password: [your SendGrid API key]
TLS: Enabled
```

### Option 3: Using API (for programmatic setup)

```bash
curl -X POST http://localhost:8000/api/admin/conf/smtp/ \
  -H "Content-Type: application/json" \
  -d '{
    "server": "smtp.gmail.com",
    "port": 587,
    "email": "your-email@gmail.com",
    "password": "your-app-password",
    "tls": true
  }'
```

---

## Complete Usage Guide

### For Admins:

1. **Login** at `http://localhost:8080/admin`
2. **Configure SMTP** (see above)
3. **Create a Contest:**
   - Go to **Contest** → **Create Contest**
   - Set title, start/end time, type (ACM/OI)
   - Add problems
4. **Add Problems:**
   - Go to **Problem** → **Create Problem**
   - Upload test cases
5. **Monitor Contestants:**
   - View real-time proctoring data
   - Check submissions and rankings
6. **Send Contest Results:**
   - After contest ends, go to contest page
   - Click "Send Result Emails" to notify all participants

### For Students/Users:

1. **Register** at `http://localhost:8080/register`
2. **Verify Email** (check inbox for verification link)
3. **Browse Contests** at `http://localhost:8080/contests`
4. **Join Contest:**
   - Click on contest
   - Enter password if required
   - Click "Start Contest"
5. **Enter Fullscreen Mode** (required for proctored contests)
6. **Submit Solutions:**
   - Read problem
   - Write code
   - Submit
7. **View Results** after contest ends (emailed to you)

---

## Troubleshooting

### Emails not sending?

- Check SMTP config in admin panel
- Verify app password is correct (not regular password)
- Check Dramatiq worker is running
- Look at backend terminal for error logs

### Can't login to admin?

- Make sure you created superuser (Step 3)
- Default URL: `http://localhost:8080/admin`

### Frontend not loading?

- Check if npm install completed
- Verify backend is running on port 8000
- Try `npm run dev` again

### Database errors?

- Run migrations again: `python3 manage.py migrate`
- Delete `db.sqlite3` and start fresh if needed

---

## Security Configuration

### CAPTCHA Setup

1. **Choose a CAPTCHA provider** (reCAPTCHA v2, reCAPTCHA v3, or hCaptcha)
2. **Create provider account** and obtain API keys
3. **Configure in .env file:**
   ```bash
   CAPTCHA_PROVIDER=recaptcha_v2
   RECAPTCHA_SITE_KEY=your_site_key
   RECAPTCHA_SECRET_KEY=your_secret_key
   ```
4. **Test CAPTCHA integration:**
   ```bash
   curl -X POST http://localhost:8000/api/admin/captcha/test \
     -H "Authorization: Bearer admin_token" \
     -d '{"provider":"recaptcha_v2","test_token":"test_token"}'
   ```

See [CAPTCHA_SETUP_GUIDE.md](CAPTCHA_SETUP_GUIDE.md) for detailed setup instructions.

### Rate Limiting Configuration

Rate limiting is automatically enabled when Redis is configured:

```bash
# Redis configuration for rate limiting
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_secure_password
RATE_LIMIT_ENABLED=true
```

**Default rate limits:**
- Login: 5 attempts per 15 minutes per IP
- Registration: 3 attempts per hour per IP
- API calls: 100 requests per minute per IP
- Submissions: 10 per minute per user

### Judge Server Security

For production deployment, enable HMAC authentication:

```bash
# Judge server security
JUDGE_SERVER_HMAC_KEY=your_secure_hmac_key
JUDGE_SERVER_HTTPS_ENABLED=true
TLS_CERT_PATH=/path/to/certificate.pem
TLS_KEY_PATH=/path/to/private_key.pem
```

### Production Security Checklist

Before deploying to production:

- [ ] Run `python manage.py validate_security`
- [ ] Set `DEBUG=False`
- [ ] Configure HTTPS with valid SSL certificates
- [ ] Enable rate limiting with Redis
- [ ] Configure CAPTCHA protection
- [ ] Set up security monitoring and logging
- [ ] Review firewall and network security

See [PRODUCTION_DEPLOYMENT_CHECKLIST.md](PRODUCTION_DEPLOYMENT_CHECKLIST.md) for complete checklist.

---

## API Endpoints (Highlights)

### Public Endpoints
- `/api/register` — User registration (with CAPTCHA)
- `/api/verify_email` — Email verification
- `/api/apply_reset_password` — Request password reset (with CAPTCHA)
- `/api/contest/start` — Start contest
- `/api/contest/stop` — Stop contest
- `/api/contest/proctor` — Log proctoring events

### Admin Security Endpoints
- `/api/admin/rate_limit/stats` — View rate limiting statistics
- `/api/admin/rate_limit/config` — View rate limit configuration
- `/api/admin/rate_limit/reset` — Reset rate limits for users/IPs
- `/api/admin/ip_whitelist` — Manage IP whitelist
- `/api/admin/captcha/test` — Test CAPTCHA integration
- `/api/admin/captcha/metrics` — View CAPTCHA metrics
- `/api/admin/contest/send_results` — Send contest result emails

### Security Features
- **Rate Limiting**: All endpoints protected with configurable rate limits
- **CAPTCHA Protection**: Registration, password reset, and progressive login protection
- **HMAC Authentication**: Secure judge server communication
- **Request Validation**: Comprehensive input validation and sanitization
- **Security Logging**: Structured logging of all security events

---

## Documentation

### Security Documentation
- [Security Migration Guide](SECURITY_MIGRATION_GUIDE.md) - Step-by-step security migration
- [Secrets Rotation Guide](SECRETS_ROTATION_GUIDE.md) - Regular secret rotation procedures
- [Production Deployment Checklist](PRODUCTION_DEPLOYMENT_CHECKLIST.md) - Complete production setup
- [CAPTCHA Setup Guide](CAPTCHA_SETUP_GUIDE.md) - CAPTCHA provider configuration

### File Structure Overview

- `OnlineJudge/` — Django backend
  - `account/` — User management, authentication, email
  - `contest/` — Contest logic, attempts, proctoring
  - `utils/` — Security utilities, rate limiting, CAPTCHA, logging
    - `rate_limiting.py` — Redis-backed rate limiting system
    - `captcha.py` — Multi-provider CAPTCHA integration
    - `security_logger.py` — Structured security logging
    - `security_validation.py` — Production security validation
    - `hmac_auth.py` — HMAC authentication utilities
  - `account/templates/` — Email HTML templates
- `OnlineJudgeFE/` — Frontend (Vue.js)
- `JudgeServer/` — Secure judge server with HMAC authentication
- `scripts/` — Utility scripts including secret generation

---

## Contact & Support

For issues, feature requests, or support, contact the **avpthegreat** team.

---

## License

**Proprietary – All rights reserved.**

This software and its source code are proprietary to avpthegreat and Nexus Code. Unauthorized copying, distribution, modification, or use of this software, in whole or in part, is strictly prohibited.

This software is provided for demonstration and evaluation purposes only. Commercial use, redistribution, or deployment is not permitted without explicit written permission from avpthegreat.

For licensing inquiries, partnership, or SaaS offerings, contact avpthegreat directly.

---

## Credits

Developed and maintained by **avpthegreat** for Nexus Code.
