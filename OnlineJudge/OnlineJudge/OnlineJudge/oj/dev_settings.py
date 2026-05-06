# coding=utf-8
import os
import dj_database_url
from utils.shortcuts import get_env

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Use DATABASE_URL if available, otherwise fallback to SQLite for easy local dev
DATABASE_URL = get_env("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'db.sqlite3')}")

if DATABASE_URL.startswith("sqlite"):
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': os.path.join(BASE_DIR, 'db.sqlite3'),
        }
    }
else:
    DATABASES = {'default': dj_database_url.config(default=DATABASE_URL)}

REDIS_CONF = {
    'host': get_env('REDIS_HOST', '127.0.0.1'),
    'port': get_env('REDIS_PORT', '6379'),
    'password': get_env('REDIS_PASSWORD', None)
}

# REDIS_URL for channels-redis (CHANNEL_LAYERS)
auth = f":{REDIS_CONF['password']}@" if REDIS_CONF.get('password') else ""
REDIS_URL = f"redis://{auth}{REDIS_CONF['host']}:{REDIS_CONF['port']}"


DEBUG = True

ALLOWED_HOSTS = ["*"]

CSRF_TRUSTED_ORIGINS = ["http://localhost:8080", "http://10.110.156.47:8080", "http://10.110.156.47"]
CORS_ALLOW_ALL_ORIGINS = True  # Simplified for dev mode
CORS_ALLOW_CREDENTIALS = True

DATA_DIR = f"{BASE_DIR}/data"
