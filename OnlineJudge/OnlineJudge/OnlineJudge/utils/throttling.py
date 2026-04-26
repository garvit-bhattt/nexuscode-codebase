import time
import functools
import logging

from django.conf import settings
from django.core.cache import cache

from utils.captcha import Captcha


class TokenBucket:
    """
    注意：对于单个key的操作不是线程安全的
    """
    def __init__(self, key, capacity, fill_rate, default_capacity, redis_conn):
        """
        :param capacity: 最大容量
        :param fill_rate: 填充速度/每秒
        :param default_capacity: 初始容量
        :param redis_conn: redis connection
        """
        self._key = key
        self._capacity = capacity
        self._fill_rate = fill_rate
        self._default_capacity = default_capacity
        self._redis_conn = redis_conn

        self._last_capacity_key = "last_capacity"
        self._last_timestamp_key = "last_timestamp"

    def _init_key(self):
        self._last_capacity = self._default_capacity
        now = time.time()
        self._last_timestamp = now
        return self._default_capacity, now

    def consume(self, num=1):
        """
        消耗 num 个 token，返回是否成功
        :param num:
        :return: result: bool, wait_time: float
        """
        now = time.time()
        
        # Fetch both values at once to reduce roundtrips
        data = self._redis_conn.hmget(self._key, [self._last_capacity_key, self._last_timestamp_key])
        last_capacity, last_timestamp = data[0], data[1]
        
        if last_capacity is None or last_timestamp is None:
            # Initialize if not exists
            cur_capacity = self._default_capacity
            cur_timestamp = now
        else:
            try:
                cur_capacity = float(last_capacity)
                cur_timestamp = float(last_timestamp)
            except (ValueError, TypeError):
                # Fallback to pickle for legacy data
                import pickle
                try:
                    cur_capacity = float(pickle.loads(last_capacity)) if last_capacity else self._default_capacity
                    cur_timestamp = float(pickle.loads(last_timestamp)) if last_timestamp else now
                except Exception:
                    cur_capacity = self._default_capacity
                    cur_timestamp = now

        # Calculate current capacity based on fill rate
        delta = self._fill_rate * (now - cur_timestamp)
        total_capacity = min(cur_capacity + delta, self._capacity)
        
        if total_capacity >= num:
            # Update values in Redis in a single call
            self._redis_conn.hmset(self._key, {
                self._last_capacity_key: total_capacity - num,
                self._last_timestamp_key: now
            })
            return True, 0
        else:
            return False, (num - total_capacity) / self._fill_rate


def _as_bool(value, default=False):
    if value is None:
        return default
    if isinstance(value, bool):
        return value
    text = str(value).strip().lower()
    return text in ("1", "true", "yes", "on")


def _as_int(value, default):
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def _as_float(value, default):
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def get_request_ip(request):
    ip_header = getattr(settings, "IP_HEADER", "HTTP_X_REAL_IP")
    ip = request.META.get(ip_header, request.META.get("REMOTE_ADDR", "0.0.0.0"))
    if not ip:
        return "0.0.0.0"
    if "," in ip:
        return ip.split(",")[0].strip()
    return str(ip)


def is_noid_request(request, username=None, user=None):
    expected = getattr(settings, "NOID_SERVICE_TOKEN", "") or ""
    provided = request.META.get("HTTP_X_NOID_TOKEN", "")
    if expected and provided and expected == provided:
        return True

    marker = request.META.get("HTTP_X_NOID_CLIENT", "")
    if str(marker).lower() in ("1", "true", "yes", "on"):
        return True

    email = None
    if user is not None:
        email = getattr(user, "email", None)
    if email and any(domain in email for domain in ("@nexuscode.noid", "@nexuscode.bot")):
        return True

    if username and str(username).lower().endswith("_noid"):
        return True

    return False


class AuthThrottle:
    logger = logging.getLogger("nexus.auth")

    def __init__(self, request, action, username=None, user=None):
        self.request = request
        self.action = action
        self.username = (username or "").strip().lower()
        self.user = user
        self.ip = get_request_ip(request)
        self.redis_conn = cache.client.get_client()
        self.noid = is_noid_request(request, username=self.username, user=self.user)

    def _consume(self, key, capacity, fill_rate):
        bucket = TokenBucket(
            key=key,
            capacity=_as_int(capacity, 1),
            fill_rate=max(_as_float(fill_rate, 1.0), 0.0001),
            default_capacity=_as_int(capacity, 1),
            redis_conn=self.redis_conn,
        )
        return bucket.consume()

    def _limit(self, scope, key, capacity, fill_rate):
        ok, wait_time = self._consume(key, capacity, fill_rate)
        if ok:
            return None
        wait_seconds = int(wait_time) + 1
        self.logger.warning(
            "AUTH_THROTTLED scope=%s action=%s ip=%s username=%s wait=%s",
            scope,
            self.action,
            self.ip,
            self.username or "-",
            wait_seconds,
        )
        return {
            "scope": scope,
            "wait": wait_seconds,
            "err": "throtlle-error",
            "msg": f"Too many requests. Please try again in {wait_seconds}s",
        }

    def enforce(self):
        if not _as_bool(getattr(settings, "AUTH_THROTTLE_ENABLED", True), True):
            return None

        if self.noid:
            if self.action == "login":
                return self._limit(
                    "noid_ip_login",
                    f"auth:noid:login:ip:{self.ip}",
                    getattr(settings, "NOID_LOGIN_CAPACITY", 5),
                    getattr(settings, "NOID_LOGIN_FILL_RATE", 0.06),
                )
            if self.action == "register":
                return self._limit(
                    "noid_ip_register",
                    f"auth:noid:register:ip:{self.ip}",
                    getattr(settings, "NOID_REGISTER_CAPACITY", 5),
                    getattr(settings, "NOID_REGISTER_FILL_RATE", 0.1),
                )
            return None

        # Human lane (NAT-safe composite throttles)
        if self.action == "login":
            checks = [
                (
                    "human_ip_login",
                    f"auth:human:login:ip:{self.ip}",
                    getattr(settings, "AUTH_LOGIN_IP_CAPACITY", 30),
                    getattr(settings, "AUTH_LOGIN_IP_FILL_RATE", 10 / 60),
                )
            ]
            if self.username:
                checks.extend([
                    (
                        "human_user_login",
                        f"auth:human:login:user:{self.username}",
                        getattr(settings, "AUTH_LOGIN_USER_CAPACITY", 8),
                        getattr(settings, "AUTH_LOGIN_USER_FILL_RATE", 8 / 60),
                    ),
                    (
                        "human_ip_user_login",
                        f"auth:human:login:pair:{self.ip}:{self.username}",
                        getattr(settings, "AUTH_LOGIN_PAIR_CAPACITY", 12),
                        getattr(settings, "AUTH_LOGIN_PAIR_FILL_RATE", 12 / 60),
                    ),
                ])

            for scope, key, capacity, fill_rate in checks:
                blocked = self._limit(scope, key, capacity, fill_rate)
                if blocked:
                    return blocked

        if self.action == "register":
            checks = [
                (
                    "human_ip_register",
                    f"auth:human:register:ip:{self.ip}",
                    getattr(settings, "AUTH_REGISTER_IP_CAPACITY", 5),
                    getattr(settings, "AUTH_REGISTER_IP_FILL_RATE", 0.1),
                )
            ]
            if self.username:
                checks.append(
                    (
                        "human_ip_user_register",
                        f"auth:human:register:pair:{self.ip}:{self.username}",
                        getattr(settings, "AUTH_REGISTER_PAIR_CAPACITY", 6),
                        getattr(settings, "AUTH_REGISTER_PAIR_FILL_RATE", 0.1),
                    )
                )

            for scope, key, capacity, fill_rate in checks:
                blocked = self._limit(scope, key, capacity, fill_rate)
                if blocked:
                    return blocked

        return None

    def _incr_with_ttl(self, key, ttl_seconds):
        count = self.redis_conn.incr(key)
        self.redis_conn.expire(key, ttl_seconds)
        return int(count)

    def _get_int(self, key):
        value = self.redis_conn.get(key)
        if value is None:
            return 0
        try:
            return int(value)
        except (TypeError, ValueError):
            return 0

    def _get_float(self, key):
        value = self.redis_conn.get(key)
        if value is None:
            return 0.0
        try:
            return float(value)
        except (TypeError, ValueError):
            return 0.0

    def _del_keys(self, keys):
        keys = [k for k in keys if k]
        if keys:
            self.redis_conn.delete(*keys)

    def _failure_keys(self):
        user_key = f"auth:fail:user:{self.username}" if self.username else None
        pair_key = f"auth:fail:pair:{self.ip}:{self.username}" if self.username else None
        ip_key = f"auth:fail:ip:{self.ip}"
        cooldown_key = f"auth:cooldown:pair:{self.ip}:{self.username}" if self.username else None
        return user_key, pair_key, ip_key, cooldown_key

    def on_login_failed(self):
        if self.action != "login" or self.noid:
            return

        window = _as_int(getattr(settings, "AUTH_FAIL_WINDOW_SECONDS", 900), 900)
        user_key, pair_key, ip_key, cooldown_key = self._failure_keys()
        pair_count = self._incr_with_ttl(pair_key, window) if pair_key else 0
        ip_count = self._incr_with_ttl(ip_key, window)
        if user_key:
            self._incr_with_ttl(user_key, window)

        cooldown_threshold = _as_int(getattr(settings, "AUTH_COOLDOWN_THRESHOLD", 5), 5)
        if pair_key and pair_count >= cooldown_threshold:
            cooldown_seconds = _as_int(getattr(settings, "AUTH_COOLDOWN_SECONDS", 20), 20)
            until = time.time() + cooldown_seconds
            self.redis_conn.set(cooldown_key, until, ex=cooldown_seconds)

        self.logger.info(
            "AUTH_FAIL action=login ip=%s username=%s pair_fail=%s ip_fail=%s",
            self.ip,
            self.username or "-",
            pair_count,
            ip_count,
        )

    def on_login_success(self):
        if self.action != "login":
            return
        user_key, pair_key, ip_key, cooldown_key = self._failure_keys()
        self._del_keys([user_key, pair_key, ip_key, cooldown_key])
        self.logger.info("AUTH_SUCCESS action=login ip=%s username=%s", self.ip, self.username or "-")

    def check_progressive_controls(self, captcha_value=None, user=None):
        if self.action != "login" or self.noid or not _as_bool(getattr(settings, "AUTH_PROGRESSIVE_ENABLED", True), True):
            return None

        user_key, pair_key, ip_key, cooldown_key = self._failure_keys()
        now = time.time()
        cooldown_until = self._get_float(cooldown_key) if cooldown_key else 0.0
        if cooldown_until > now:
            wait = int(cooldown_until - now) + 1
            return {
                "err": "auth-cooldown",
                "msg": f"Too many failed attempts. Please try again in {wait}s",
                "wait": wait,
            }

        pair_fail = self._get_int(pair_key) if pair_key else 0
        ip_fail = self._get_int(ip_key)
        fail_score = max(pair_fail, int(ip_fail / 2))

        captcha_threshold = _as_int(getattr(settings, "AUTH_CAPTCHA_THRESHOLD", 7), 7)
        tfa_threshold = _as_int(getattr(settings, "AUTH_TFA_THRESHOLD", 10), 10)

        if fail_score >= tfa_threshold and user is not None and getattr(user, "two_factor_auth", False):
            return {
                "err": "tfa_required",
                "msg": "Additional verification required. Please provide your two-factor authentication code.",
            }

        if fail_score >= captcha_threshold:
            if not captcha_value:
                return {
                    "err": "captcha-required",
                    "msg": "Captcha verification is required due to repeated failed logins.",
                }
            if not Captcha(self.request).check(captcha_value):
                return {
                    "err": "invalid-captcha",
                    "msg": "Invalid captcha",
                }

        return None


def throttle(capacity, fill_rate):
    """
    Throttling decorator for APIView methods.
    Usage:
        @throttle(capacity=5, fill_rate=1)
        def post(self, request):
            ...
    """
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            self = args[0]
            request = args[1]
            
            # Use user_id if authenticated, otherwise fallback to IP
            func_name = getattr(func, "__name__", str(func))
            user = getattr(request, 'user', None)
            
            # Human-Priority Logic
            current_capacity = capacity
            current_fill_rate = fill_rate
            
            if user and user.is_authenticated:
                key = f"throttle:user:{user.id}:{func_name}"
                # If noid, strictly override rates
                if user.email and ('@nexuscode.noid' in user.email or '@nexuscode.bot' in user.email):
                    current_capacity = 2  # Strict burst
                    current_fill_rate = 0.0027  # ~10 per hour (1/360s)
            else:
                from utils.shortcuts import get_env
                ip = request.META.get(get_env("IP_HEADER", "HTTP_X_REAL_IP"), request.META.get("REMOTE_ADDR"))
                key = f"throttle:ip:{ip}:{func_name}"
            
            # Get raw redis connection from django cache
            redis_conn = cache.client.get_client()
            
            bucket = TokenBucket(key=key, 
                                 capacity=current_capacity, 
                                 fill_rate=current_fill_rate, 
                                 default_capacity=current_capacity, 
                                 redis_conn=redis_conn)
            
            can_consume, wait_time = bucket.consume()
            if not can_consume:
                return self.error(err="throtlle-error", msg=f"Too many requests. Please try again in {int(wait_time) + 1}s")
            
            return func(*args, **kwargs)
        return wrapper
    return decorator



from rest_framework.throttling import UserRateThrottle

class HumanPriorityThrottle(UserRateThrottle):
    """
    Throttle that provides high capacity for real humans and extremely 
    strict capacity for Noids.
    """
    scope = 'human_priority'

    def get_cache_key(self, request, view):
        if request.user.is_authenticated:
            # Check if user is a noid
            is_noid = False
            if hasattr(request.user, 'userprofile') and request.user.userprofile.real_name:
                if request.user.email and ('@nexuscode.noid' in request.user.email or '@nexuscode.bot' in request.user.email):
                    is_noid = True
            if request.META.get("HTTP_X_NOID_TOKEN") and request.META.get("HTTP_X_NOID_TOKEN") == getattr(settings, "NOID_SERVICE_TOKEN", ""):
                is_noid = True
            
            if is_noid:
                self.scope = 'noid_submission'
            else:
                self.scope = 'human_submission'
            
            return self.cache_format % {
                'scope': self.scope,
                'ident': request.user.pk
            }
        return super().get_cache_key(request, view)
