import socket

from utils.shortcuts import get_env


def get_local_ips():
    """Get all local IP addresses for LAN access"""
    ips = ['127.0.0.1', 'localhost']
    # Skip complex DNS lookups on Mac to avoid hangs
    return ips


DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql_psycopg2',
        'HOST': get_env("POSTGRES_HOST", "postgres"),
        'PORT': get_env("POSTGRES_PORT", "5432"),
        'NAME': get_env("POSTGRES_DB"),
        'USER': get_env("POSTGRES_USER"),
        'PASSWORD': get_env("POSTGRES_PASSWORD", "onlinejudge"),
        'CONN_MAX_AGE': 0,  # PgBouncer handles connection pooling
        'OPTIONS': {
            'connect_timeout': 5,  # Fail fast instead of hanging under load
        },
    }
}

REDIS_CONF = {
    "host": get_env("REDIS_HOST", "redis"),
    "port": get_env("REDIS_PORT", "6379"),
    "password": get_env("REDIS_PASSWORD", "ChangeThisToSecureRedisP@ss2024!")
}

# REDIS_URL for channels-redis (CHANNEL_LAYERS)
auth = f":{REDIS_CONF['password']}@" if REDIS_CONF['password'] else ""
REDIS_URL = f"redis://{auth}{REDIS_CONF['host']}:{REDIS_CONF['port']}"

DEBUG = False

# Allow local health checks and loopback probes even when running in production containers.
_allowed_hosts = get_env("ALLOWED_HOSTS", "nexuscode.codes,app.nexuscode.codes").split(",")
ALLOWED_HOSTS = list(dict.fromkeys([
    host.strip()
    for host in _allowed_hosts
    if host.strip()
] + ["localhost", "127.0.0.1", "oj-backend"]))

# Build CSRF trusted origins from environment + auto-detected local IPs
_env_origins = get_env("CSRF_TRUSTED_ORIGINS", "")
_trusted = [o.strip() for o in _env_origins.split(",") if o.strip()] if _env_origins else []

# Add common localhost origins
_trusted.extend([
    "http://localhost",
    "http://localhost:8080",
    "http://localhost:8000",
    "http://127.0.0.1",
    "http://127.0.0.1:8080",
    "http://127.0.0.1:8000",
    "https://app.nexuscode.codes",
    "https://nexuscode.codes",
])

# Add all detected local IPs for LAN access
for _ip in get_local_ips():
    _trusted.extend([f"http://{_ip}", f"http://{_ip}:8080", f"http://{_ip}:8000"])

# Remove duplicates while preserving order
CSRF_TRUSTED_ORIGINS = list(dict.fromkeys(_trusted))

# Production Security Settings
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True
# ALLOWED_HOSTS is defined above from env

# Enforce secure cookies for HTTPS deployment
CSRF_COOKIE_SECURE = True
SESSION_COOKIE_SECURE = True
# Django SSL redirect is DISABLED because Nginx handles it.
# This prevents internal container-to-container heartbeats from failing with 301.
SECURE_SSL_REDIRECT = False
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SECURE_HSTS_SECONDS = 31536000 # 1 year
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True


# SESSION_COOKIE_DOMAIN = "app.nexuscode.codes"
# CSRF_COOKIE_DOMAIN = "app.nexuscode.codes"

DATA_DIR = get_env("DATA_DIR", "/data")

