from utils.shortcuts import get_env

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
CSRF_TRUSTED_ORIGINS = get_env("TRUSTED_ORIGINS", "http://localhost:8080,http://127.0.0.1:8080,http://localhost:8000").split(",")

# SESSION_COOKIE_DOMAIN = "app.nexuscode.codes"
# CSRF_COOKIE_DOMAIN = "app.nexuscode.codes"

DATA_DIR = "/data"
