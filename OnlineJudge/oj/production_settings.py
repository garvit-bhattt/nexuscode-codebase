import socket

from utils.shortcuts import get_env


def get_local_ips():
    """Get all local IP addresses for LAN access"""
    ips = ['127.0.0.1', 'localhost']
    try:
        # Get hostname-based IP
        hostname = socket.gethostname()
        host_ip = socket.gethostbyname(hostname)
        if host_ip and host_ip not in ips:
            ips.append(host_ip)
    except Exception:
        pass
    
    try:
        # Get all network interfaces
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if ip not in ips and not ip.startswith('127.'):
                ips.append(ip)
    except Exception:
        pass
    
    return ips


DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql_psycopg2',
        'HOST': get_env("POSTGRES_HOST", "oj-postgres"),
        'PORT': get_env("POSTGRES_PORT", "5432"),
        'NAME': get_env("POSTGRES_DB"),
        'USER': get_env("POSTGRES_USER"),
        'PASSWORD': get_env("POSTGRES_PASSWORD")
    }
}

REDIS_CONF = {
    "host": get_env("REDIS_HOST", "oj-redis"),
    "port": get_env("REDIS_PORT", "6379"),
    "password": get_env("REDIS_PASSWORD", "")
}

# REDIS_URL for channels-redis (CHANNEL_LAYERS)
auth = f":{REDIS_CONF['password']}@" if REDIS_CONF['password'] else ""
REDIS_URL = f"redis://{auth}{REDIS_CONF['host']}:{REDIS_CONF['port']}"

DEBUG = False

ALLOWED_HOSTS = get_env("ALLOWED_HOSTS", "*").split(",")

# Build CSRF trusted origins from environment + auto-detected local IPs
_env_origins = get_env("TRUSTED_ORIGINS", "")
_trusted = [o.strip() for o in _env_origins.split(",") if o.strip()] if _env_origins else []

# Add common localhost origins
_trusted.extend([
    "http://localhost",
    "http://localhost:8080",
    "http://localhost:8000",
    "http://127.0.0.1",
    "http://127.0.0.1:8080",
    "http://127.0.0.1:8000",
])

# Add all detected local IPs for LAN access
for _ip in get_local_ips():
    _trusted.extend([f"http://{_ip}", f"http://{_ip}:8080", f"http://{_ip}:8000"])

# Remove duplicates while preserving order
CSRF_TRUSTED_ORIGINS = list(dict.fromkeys(_trusted))

# Emergency for Pilot 3: Allow all origins and hosts
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True
ALLOWED_HOSTS = ['*']
# Trust the specific network IP explicitly just in case
CSRF_TRUSTED_ORIGINS += ['http://10.110.156.47', 'http://10.110.156.47:8080']

# SESSION_COOKIE_DOMAIN = "app.nexuscode.codes"
# CSRF_COOKIE_DOMAIN = "app.nexuscode.codes"

DATA_DIR = "/data"

