import time
import functools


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
            if user and user.is_authenticated:
                key = f"throttle:user:{user.id}:{func_name}"
            else:
                from utils.shortcuts import get_env
                ip = request.META.get(get_env("IP_HEADER", "HTTP_X_REAL_IP"), request.META.get("REMOTE_ADDR"))
                key = f"throttle:ip:{ip}:{func_name}"
            
            from django.core.cache import cache
            # Get raw redis connection from django cache
            redis_conn = cache.client.get_client()
            
            bucket = TokenBucket(key=key, 
                                 capacity=capacity, 
                                 fill_rate=fill_rate, 
                                 default_capacity=capacity, 
                                 redis_conn=redis_conn)
            
            can_consume, wait_time = bucket.consume()
            if not can_consume:
                return self.error(err="throtlle-error", msg=f"Too many requests. Please try again in {int(wait_time) + 1}s")
            
            return func(*args, **kwargs)
        return wrapper
    return decorator


import functools
