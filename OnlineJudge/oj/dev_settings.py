# coding=utf-8
import os
import dj_database_url
from utils.shortcuts import get_env

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Construct DATABASE_URL from individual variables if they exist
pg_user = get_env("POSTGRES_USER", "onlinejudge")
pg_password = get_env("POSTGRES_PASSWORD", "")
pg_host = get_env("POSTGRES_HOST", "oj-postgres")
pg_db = get_env("POSTGRES_DB", "onlinejudge")

# Fallback to DATABASE_URL or SQLite
default_url = f"postgres://{pg_user}:{pg_password}@{pg_host}/{pg_db}"
DATABASE_URL = get_env("DATABASE_URL", default_url)

if DATABASE_URL.startswith("sqlite"):
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': os.path.join(BASE_DIR, 'db.sqlite3'),
        }
    }
else:
    DATABASES = {'default': dj_database_url.config(default=DATABASE_URL, conn_max_age=600)}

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

# Groq API Configuration
GROQ_API_KEY = get_env("GROQ_API_KEY", "")
GROQ_MODEL_NAME = get_env("GROQ_MODEL_NAME", "meta-llama/llama-4-scout-17b-16e-instruct")
