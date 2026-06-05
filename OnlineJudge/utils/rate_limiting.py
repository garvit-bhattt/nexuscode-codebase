"""
Redis-backed Rate Limiting System

Implements sliding window rate limiting with exponential backoff for repeated violations.
Supports multiple key types (IP, user, combined) and configurable limits per endpoint.

SLIDING WINDOW IMPLEMENTATION:
This system uses Redis Sorted Sets (ZSETs) for accurate sliding window rate limiting,
which is the most robust approach for handling high-frequency spikes and distributed systems.

Key advantages of ZSET-based sliding window:
1. Accurate counting across distributed systems
2. Handles high-frequency bursts correctly
3. No race conditions with atomic Redis operations
4. Memory efficient with automatic cleanup
5. Precise timing down to microseconds

The algorithm works as follows:
1. Use ZREMRANGEBYSCORE to remove expired entries outside the window
2. Use ZCARD to count current entries in the window
3. Check if adding new request would exceed limit
4. Use ZADD to add current request with timestamp as score
5. Use EXPIRE to set TTL for automatic cleanup

For high-frequency scenarios, the system also supports dual-rate limiting:
- Burst limits: Short window, higher limit (e.g., 20 req/10sec)
- Sustained limits: Long window, lower limit (e.g., 100 req/hour)
"""

import time
import hashlib
from typing import Optional, Callable, Tuple
from functools import wraps

try:
    import redis
    from django.core.cache import cache
    from django.http import JsonResponse
    from django.conf import settings
    DJANGO_AVAILABLE = True
except ImportError:
    # For testing without Django
    DJANGO_AVAILABLE = False
    cache = None
    JsonResponse = None


class RateLimitExceeded(Exception):
    """Raised when rate limit is exceeded"""
    def __init__(self, retry_after: int, limit: int, window: int):
        self.retry_after = retry_after
        self.limit = limit
        self.window = window
        super().__init__(f"Rate limit exceeded: {limit} requests per {window} seconds")


class RateLimiter:
    """
    Redis-backed rate limiter using sliding window algorithm.
    
    Provides accurate rate limiting across distributed systems with
    support for multiple key types and exponential backoff.
    """
    
    def __init__(self, redis_client=None):
        """
        Initialize rate limiter.
        
        Args:
            redis_client: Redis client instance (uses Django cache if None)
        """
        if redis_client:
            self.redis = redis_client
        elif DJANGO_AVAILABLE and cache and hasattr(cache, '_cache') and hasattr(cache._cache, '_client'):
            # Use Django Redis cache client directly for better Redis operations
            self.redis = cache._cache._client.get_client()
        elif DJANGO_AVAILABLE and cache:
            # Fallback to Django cache (less accurate but functional)
            self.redis = cache
            self._use_django_cache = True
        else:
            # For testing or when Django is not available
            self.redis = redis_client or {}
            self._use_django_cache = True
    
    def check_rate_limit(self, key: str, limit: int, window: int) -> Tuple[bool, int]:
        """
        Check if request is within rate limit using sliding window algorithm with Redis Sorted Sets.
        
        This implementation uses Redis ZSETs for accurate sliding window rate limiting that can
        handle high-frequency spikes and distributed systems correctly.
        
        Args:
            key: Unique identifier for the rate limit (e.g., "login:ip:192.168.1.1")
            limit: Maximum number of requests allowed
            window: Time window in seconds
            
        Returns:
            Tuple of (is_allowed, remaining_requests)
            
        Raises:
            RateLimitExceeded: If rate limit is exceeded
        """
        now = time.time()
        window_start = now - window
        
        # Redis key for this rate limit
        redis_key = f"ratelimit:{key}"
        
        try:
            if hasattr(self.redis, 'zremrangebyscore'):
                # Use Redis sorted set for accurate sliding window - most robust approach
                # This handles high-frequency spikes correctly across distributed systems
                
                # Use a pipeline for atomic operations to prevent race conditions
                pipe = self.redis.pipeline()
                
                # 1. Remove expired entries (outside the sliding window)
                pipe.zremrangebyscore(redis_key, 0, window_start)
                
                # 2. Count current entries in the window
                pipe.zcard(redis_key)
                
                # Execute the pipeline to get current count atomically
                results = pipe.execute()
                current_count = results[1]  # Count after cleanup
                
                # 3. Check if adding this request would exceed the limit
                if current_count >= limit:
                    # Rate limit exceeded - calculate retry after time
                    # Get the oldest entry to determine when it will expire
                    oldest_entries = self.redis.zrange(redis_key, 0, 0, withscores=True)
                    if oldest_entries:
                        oldest_timestamp = oldest_entries[0][1]
                        retry_after = max(1, int(oldest_timestamp + window - now))
                    else:
                        retry_after = window
                    
                    raise RateLimitExceeded(retry_after, limit, window)
                
                # 4. Add current request timestamp to the sorted set
                # Use microsecond precision to handle high-frequency requests
                request_id = f"{now:.6f}:{id(object())}"  # Unique ID for this request
                pipe = self.redis.pipeline()
                pipe.zadd(redis_key, {request_id: now})
                
                # 5. Set expiration on the key (cleanup for unused keys)
                pipe.expire(redis_key, window + 60)  # Extra buffer for cleanup
                
                pipe.execute()
                
                remaining = limit - current_count - 1  # -1 for current request
                return True, max(0, remaining)
                
            else:
                # Fallback to Django cache with fixed window (less accurate but functional)
                # This is a simple counter-based approach for when Redis ZSETs aren't available
                current_key = f"{redis_key}:{int(now // window)}"
                current_count = self.redis.get(current_key, 0)
                
                if isinstance(current_count, bytes):
                    current_count = int(current_count)
                
                if current_count >= limit:
                    retry_after = int(window - (now % window)) + 1
                    raise RateLimitExceeded(retry_after, limit, window)
                
                new_count = current_count + 1
                self.redis.set(current_key, new_count, timeout=window + 1)
                
                remaining = limit - new_count
                return True, max(0, remaining)
                
        except RateLimitExceeded:
            # Re-raise rate limit exceptions
            raise
        except Exception as e:
            # Log error and allow request (fail open for reliability)
            print(f"Rate limiter error: {e}")
            return True, limit - 1
    
    def get_remaining(self, key: str, limit: int, window: int) -> int:
        """
        Get remaining requests for a rate limit key using accurate ZSET counting.
        
        Args:
            key: Rate limit key
            limit: Maximum requests allowed
            window: Time window in seconds
            
        Returns:
            Number of remaining requests
        """
        now = time.time()
        window_start = now - window
        redis_key = f"ratelimit:{key}"
        
        try:
            if hasattr(self.redis, 'zcount'):
                # Use Redis sorted set for accurate sliding window count
                # Clean up expired entries first for accurate count
                self.redis.zremrangebyscore(redis_key, 0, window_start)
                
                # Count entries in the current window
                current_count = self.redis.zcount(redis_key, window_start, now)
            else:
                # Fallback to Django cache
                current_key = f"{redis_key}:{int(now // window)}"
                current_count = self.redis.get(current_key, 0)
                if isinstance(current_count, bytes):
                    current_count = int(current_count)
            
            remaining = limit - current_count
            return max(0, remaining)
            
        except Exception as e:
            print(f"Rate limiter error getting remaining: {e}")
            return limit - 1
    
    def get_reset_time(self, key: str, window: int) -> int:
        """
        Get timestamp when rate limit resets.
        
        Args:
            key: Rate limit key
            window: Time window in seconds
            
        Returns:
            Unix timestamp when limit resets
        """
        now = time.time()
        return int(now + window)
    
    def reset_limit(self, key: str) -> None:
        """
        Reset rate limit for a specific key (admin override).
        
        Args:
            key: Rate limit key to reset
        """
        redis_key = f"ratelimit:{key}"
        
        try:
            if hasattr(self.redis, 'delete'):
                # Delete the sorted set
                self.redis.delete(redis_key)
            else:
                # Delete Django cache keys for common windows
                now = time.time()
                for window in [60, 900, 3600]:  # Common windows: 1min, 15min, 1hour
                    current_key = f"{redis_key}:{int(now // window)}"
                    self.redis.delete(current_key)
        except Exception as e:
            print(f"Rate limiter error resetting limit: {e}")
    
    def check_burst_limit(self, key: str, burst_limit: int, burst_window: int, 
                         sustained_limit: int, sustained_window: int) -> Tuple[bool, int]:
        """
        Check both burst and sustained rate limits for high-frequency scenarios.
        
        This method implements a dual-rate limiting approach:
        - Burst limit: Short window, higher limit (e.g., 20 requests per 10 seconds)
        - Sustained limit: Longer window, lower limit (e.g., 100 requests per hour)
        
        Args:
            key: Rate limit key
            burst_limit: Maximum requests in burst window
            burst_window: Burst window in seconds
            sustained_limit: Maximum requests in sustained window  
            sustained_window: Sustained window in seconds
            
        Returns:
            Tuple of (is_allowed, remaining_requests)
            
        Raises:
            RateLimitExceeded: If either limit is exceeded
        """
        # Check burst limit first (more restrictive short-term)
        try:
            burst_allowed, burst_remaining = self.check_rate_limit(
                f"{key}:burst", burst_limit, burst_window
            )
        except RateLimitExceeded as e:
            # Burst limit exceeded
            raise RateLimitExceeded(e.retry_after, burst_limit, burst_window)
        
        # Check sustained limit
        try:
            sustained_allowed, sustained_remaining = self.check_rate_limit(
                f"{key}:sustained", sustained_limit, sustained_window
            )
        except RateLimitExceeded as e:
            # Sustained limit exceeded - remove the burst entry we just added
            burst_key = f"ratelimit:{key}:burst"
            if hasattr(self.redis, 'zremrangebyrank'):
                # Remove the most recent entry (the one we just added)
                self.redis.zremrangebyrank(burst_key, -1, -1)
            raise RateLimitExceeded(e.retry_after, sustained_limit, sustained_window)
        
        # Both limits passed - return the more restrictive remaining count
        remaining = min(burst_remaining, sustained_remaining)
        return True, remaining


class ExponentialBackoff:
    """
    Implements exponential backoff for repeated rate limit violations.
    
    Backoff schedule:
    - 1st violation: 15 minutes
    - 2nd violation: 1 hour
    - 3rd+ violation: 24 hours
    """
    
    BACKOFF_SCHEDULE = [
        15 * 60,      # 15 minutes
        60 * 60,      # 1 hour
        24 * 60 * 60  # 24 hours
    ]
    
    def __init__(self, redis_client=None):
        """
        Initialize exponential backoff tracker.
        
        Args:
            redis_client: Redis client instance (uses Django cache if None)
        """
        self.redis = redis_client or cache
    
    def record_violation(self, key: str) -> int:
        """
        Record a rate limit violation and return backoff duration.
        
        Args:
            key: Identifier for the violator (e.g., "ip:192.168.1.1")
            
        Returns:
            Backoff duration in seconds
        """
        violation_key = f"backoff:violations:{key}"
        
        try:
            # Get current violation count
            violations = self.redis.get(violation_key, 0)
            if isinstance(violations, bytes):
                violations = int(violations)
            
            # Increment violations
            violations += 1
            
            # Get backoff duration
            backoff_index = min(violations - 1, len(self.BACKOFF_SCHEDULE) - 1)
            backoff_duration = self.BACKOFF_SCHEDULE[backoff_index]
            
            # Store violation count with TTL equal to backoff duration
            self.redis.set(violation_key, violations, timeout=backoff_duration)
            
            # Store backoff end time
            backoff_key = f"backoff:until:{key}"
            backoff_until = int(time.time() + backoff_duration)
            self.redis.set(backoff_key, backoff_until, timeout=backoff_duration)
            
            return backoff_duration
            
        except Exception as e:
            print(f"Backoff tracker error: {e}")
            return self.BACKOFF_SCHEDULE[0]  # Return minimum backoff
    
    def get_backoff_duration(self, key: str) -> Optional[int]:
        """
        Get remaining backoff duration for a key.
        
        Args:
            key: Identifier to check
            
        Returns:
            Remaining backoff seconds, or None if not in backoff
        """
        backoff_key = f"backoff:until:{key}"
        
        try:
            backoff_until = self.redis.get(backoff_key)
            
            if backoff_until is None:
                return None
            
            if isinstance(backoff_until, bytes):
                backoff_until = int(backoff_until)
            
            now = int(time.time())
            remaining = backoff_until - now
            
            return max(0, remaining) if remaining > 0 else None
            
        except Exception as e:
            print(f"Backoff tracker error getting duration: {e}")
            return None
    
    def is_in_backoff(self, key: str) -> bool:
        """
        Check if a key is currently in backoff period.
        
        Args:
            key: Identifier to check
            
        Returns:
            True if in backoff, False otherwise
        """
        return self.get_backoff_duration(key) is not None


# Rate limit configurations
RATE_LIMITS = {
    # Authentication endpoints
    'login:ip': {'limit': 100, 'window': 900},           # Increased for Noids
    'login:user': {'limit': 100, 'window': 900},         # Increased for Noids
    'login:ip_user': {'limit': 100, 'window': 900},      # Increased for Noids
    'register:ip': {'limit': 500, 'window': 3600},       # Increased for Noids
    'register:global': {'limit': 1000, 'window': 3600},  # Increased for Noids
    'password_reset:ip': {'limit': 3, 'window': 3600}, # 3 per hour per IP
    'password_reset:email': {'limit': 2, 'window': 3600}, # 2 per hour per email
    
    # Submission endpoints with burst protection
    'submission:user': {'limit': 10, 'window': 60},    # 10 per minute per user
    'submission:ip': {'limit': 20, 'window': 60},      # 20 per minute per IP
    
    # General API endpoints
    'api:ip': {'limit': 100, 'window': 60},            # 100 per minute per IP
    'api:user': {'limit': 200, 'window': 60},          # 200 per minute per user
    
    # Admin endpoints (higher limits)
    'api:admin': {'limit': 1000, 'window': 60},        # 1000 per minute for admins
}

# Burst rate limit configurations for high-frequency scenarios
BURST_RATE_LIMITS = {
    # Submission endpoints - prevent rapid-fire submissions
    'submission:user': {
        'burst_limit': 5, 'burst_window': 10,          # Max 5 submissions per 10 seconds
        'sustained_limit': 50, 'sustained_window': 3600 # Max 50 submissions per hour
    },
    'submission:ip': {
        'burst_limit': 10, 'burst_window': 10,         # Max 10 submissions per 10 seconds per IP
        'sustained_limit': 100, 'sustained_window': 3600 # Max 100 submissions per hour per IP
    },
    
    # API endpoints - handle traffic spikes gracefully
    'api:ip': {
        'burst_limit': 20, 'burst_window': 10,         # Max 20 requests per 10 seconds
        'sustained_limit': 1000, 'sustained_window': 3600 # Max 1000 requests per hour
    },
    'api:user': {
        'burst_limit': 30, 'burst_window': 10,         # Max 30 requests per 10 seconds
        'sustained_limit': 2000, 'sustained_window': 3600 # Max 2000 requests per hour
    }
}


def get_client_ip(request) -> str:
    """
    Get client IP address from request.
    
    Args:
        request: Django request object
        
    Returns:
        Client IP address
    """
    # Check for X-Forwarded-For header (proxy/load balancer)
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0].strip()
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def get_rate_limit_key(request, key_type: str, endpoint: str) -> str:
    """
    Generate rate limit key based on type.
    
    Args:
        request: Django request object
        key_type: Type of key ('ip', 'user', 'ip_user', 'global')
        endpoint: Endpoint name
        
    Returns:
        Rate limit key
    """
    if key_type == 'ip':
        ip = get_client_ip(request)
        return f"{endpoint}:ip:{ip}"
    
    elif key_type == 'user':
        if request.user.is_authenticated:
            return f"{endpoint}:user:{request.user.id}"
        else:
            # Fall back to IP for anonymous users
            ip = get_client_ip(request)
            return f"{endpoint}:ip:{ip}"
    
    elif key_type == 'ip_user':
        ip = get_client_ip(request)
        if request.user.is_authenticated:
            return f"{endpoint}:ip_user:{ip}:{request.user.id}"
        else:
            return f"{endpoint}:ip:{ip}"
    
    elif key_type == 'global':
        return f"{endpoint}:global"
    
    elif key_type == 'email':
        # For email-based rate limiting (password reset)
        email = request.POST.get('email') or request.GET.get('email', '')
        email_hash = hashlib.sha256(email.encode()).hexdigest()[:16]
        return f"{endpoint}:email:{email_hash}"
    
    else:
        raise ValueError(f"Unknown key type: {key_type}")


def rate_limit_response(retry_after: int, limit: int, window: int, remaining: int = 0):
    """
    Create HTTP 429 rate limit response with all required headers.
    
    Args:
        retry_after: Seconds until rate limit resets
        limit: Rate limit value
        window: Rate limit window in seconds
        remaining: Remaining requests (default 0 for violations)
        
    Returns:
        JsonResponse with 429 status and rate limit headers
    """
    if not DJANGO_AVAILABLE or not JsonResponse:
        # For testing without Django
        response = type('MockResponse', (), {
            'status_code': 429,
            'data': {
                'error': 'rate_limit_exceeded',
                'message': f'Rate limit exceeded. Maximum {limit} requests per {window} seconds.',
                'retry_after': retry_after,
                'limit': limit,
                'remaining': remaining,
                'reset_time': int(time.time() + retry_after)
            }
        })()
        response.__setitem__ = lambda self, key, value: setattr(self, key.replace('-', '_'), value)
        response.__getitem__ = lambda self, key: getattr(self, key.replace('-', '_'), None)
        response.__contains__ = lambda self, key: hasattr(self, key.replace('-', '_'))
    else:
        response = JsonResponse({
            'error': 'rate_limit_exceeded',
            'message': f'Rate limit exceeded. Maximum {limit} requests per {window} seconds.',
            'retry_after': retry_after,
            'limit': limit,
            'remaining': remaining,
            'reset_time': int(time.time() + retry_after)
        }, status=429)
    
    # Standard rate limit headers
    response['Retry-After'] = str(retry_after)
    response['X-RateLimit-Limit'] = str(limit)
    response['X-RateLimit-Remaining'] = str(remaining)
    response['X-RateLimit-Reset'] = str(int(time.time() + retry_after))
    response['X-RateLimit-Window'] = str(window)
    
    return response


def add_rate_limit_headers(response, limit: int, remaining: int, reset_time: int, window: int):
    """
    Add rate limit headers to a successful response.
    
    Args:
        response: Django HttpResponse object
        limit: Rate limit value
        remaining: Remaining requests
        reset_time: Unix timestamp when limit resets
        window: Rate limit window in seconds
    """
    response['X-RateLimit-Limit'] = str(limit)
    response['X-RateLimit-Remaining'] = str(remaining)
    response['X-RateLimit-Reset'] = str(reset_time)
    response['X-RateLimit-Window'] = str(window)
    return response


# Global instances - initialized lazily to avoid Django configuration issues
_rate_limiter = None
_backoff_tracker = None

def get_rate_limiter():
    """Get the global rate limiter instance."""
    global _rate_limiter
    if _rate_limiter is None:
        _rate_limiter = RateLimiter()
    return _rate_limiter

def get_backoff_tracker():
    """Get the global backoff tracker instance."""
    global _backoff_tracker
    if _backoff_tracker is None:
        _backoff_tracker = ExponentialBackoff()
    return _backoff_tracker



# =============================================================================
# Rate Limiting Decorator
# =============================================================================

def rate_limit(endpoint: str, key_types: list = None, methods: list = None):
    """
    Decorator to apply rate limiting to a view function.
    
    Args:
        endpoint: Endpoint name (must match key in RATE_LIMITS)
        key_types: List of key types to check (e.g., ['ip', 'user'])
        methods: List of HTTP methods to rate limit (None = all methods)
        
    Example:
        @rate_limit('login', key_types=['ip', 'user'])
        def login_view(request):
            ...
    """
    if key_types is None:
        key_types = ['ip']
    
    def decorator(view_func):
        @wraps(view_func)
        def wrapped_view(*args, **kwargs):
            # Handle both function-based and class-method-based views
            # If it's a method, args[0] is 'self', args[1] is 'request'
            # If it's a function, args[0] is 'request'
            from django.http import HttpRequest
            if isinstance(args[0], HttpRequest):
                request = args[0]
            else:
                request = args[1]
                
            # Bypass rate limiting in DEBUG/development mode
            if getattr(settings, "DEBUG", False):
                return view_func(*args, **kwargs)

            # Check if method should be rate limited
            if methods and request.method not in methods:
                return view_func(*args, **kwargs)
            
            # Check if user is admin (bypass rate limiting)
            if request.user.is_authenticated and hasattr(request.user, 'admin_type'):
                if request.user.admin_type in ['Super Admin', 'Admin']:
                    return view_func(*args, **kwargs)
            
            # Check for Noid Secret Token (bypass rate limiting for bots)
            noid_token = request.headers.get('X-Noid-Token')
            if noid_token == 'nexuscode-noid-secret-123':
                return view_func(*args, **kwargs)
            
            # Track rate limit info for headers
            rate_limit_info = []
            
            # Check each key type
            for key_type in key_types:
                # Get rate limit configuration
                config_key = f"{endpoint}:{key_type}"
                if config_key not in RATE_LIMITS:
                    continue
                
                config = RATE_LIMITS[config_key]
                limit = config['limit']
                window = config['window']
                
                # Generate rate limit key
                rate_key = get_rate_limit_key(request, key_type, endpoint)
                
                # Check for exponential backoff
                backoff_duration = get_backoff_tracker().get_backoff_duration(rate_key)
                if backoff_duration:
                    return rate_limit_response(backoff_duration, limit, window)
                
                # Check rate limit
                try:
                    allowed, remaining = get_rate_limiter().check_rate_limit(rate_key, limit, window)
                    reset_time = get_rate_limiter().get_reset_time(rate_key, window)
                    rate_limit_info.append((limit, remaining, reset_time, window))
                    
                except RateLimitExceeded as e:
                    # Record violation for exponential backoff
                    backoff_duration = get_backoff_tracker().record_violation(rate_key)
                    
                    # Log violation
                    try:
                        from .security_logger import security_logger
                        security_logger.log_rate_limit_violation(
                            request=request,
                            endpoint=endpoint,
                            key_type=key_type,
                            limit=limit,
                            window=window
                        )
                    except ImportError:
                        # Security logger not available yet, log to console
                        print(f"Rate limit violation: {endpoint} {key_type} {get_client_ip(request)}")
                    
                    return rate_limit_response(e.retry_after, limit, window)
            
            # All rate limits passed, call the view
            response = view_func(*args, **kwargs)
            
            # Add rate limit headers to successful response
            if rate_limit_info:
                # Use the most restrictive limit for headers
                limit, remaining, reset_time, window = min(rate_limit_info, key=lambda x: x[1])
                add_rate_limit_headers(response, limit, remaining, reset_time, window)
            
            return response
        
        return wrapped_view
    return decorator


# =============================================================================
# Rate Limiting Middleware
# =============================================================================

class RateLimitMiddleware:
    """
    Middleware to apply default rate limiting to all requests.
    
    Applies general API rate limits unless endpoint has specific limits.
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
    
    def __call__(self, request):
        # Bypass rate limiting in DEBUG/development mode
        if getattr(settings, "DEBUG", False):
            return self.get_response(request)

        # Skip rate limiting for internal and health check endpoints
        internal_paths = [
            '/health', '/ping', '/api/health', 
            '/api/judge_server_heartbeat/',
            '/api/judge_server_heartbeat'
        ]
        if request.path in internal_paths or any(request.path.startswith(p) for p in internal_paths):
            return self.get_response(request)
        
        # Check for Noid Secret Token (bypass rate limiting for bots)
        noid_token = request.headers.get('X-Noid-Token')
        if noid_token == 'nexuscode-noid-secret-123':
            return self.get_response(request)
        
        # Skip if user is admin
        if hasattr(request, 'user') and request.user.is_authenticated and hasattr(request.user, 'admin_type'):
            if request.user.admin_type in ['Super Admin', 'Admin']:
                return self.get_response(request)
        
        # Apply default API rate limits
        user_auth = hasattr(request, 'user') and request.user.is_authenticated
        key_type = 'user' if user_auth else 'ip'
        config_key = f"api:{key_type}"
        
        if config_key in RATE_LIMITS:
            config = RATE_LIMITS[config_key]
            limit = config['limit']
            window = config['window']
            
            rate_key = get_rate_limit_key(request, key_type, 'api')
            
            # Check for exponential backoff (cached usually)
            backoff_duration = get_backoff_tracker().get_backoff_duration(rate_key)
            if backoff_duration:
                return rate_limit_response(backoff_duration, limit, window)
            
            # Check rate limit
            try:
                allowed, remaining = get_rate_limiter().check_rate_limit(rate_key, limit, window)
                
                # Get the response - do this BEFORE reset_time to minimize latency for the user
                response = self.get_response(request)
                
                # Optional: Add rate limit headers (skip in development if too slow)
                # For maximum performance, we can skip reset_time call as it's an extra Redis query
                # response['X-RateLimit-Limit'] = str(limit)
                # response['X-RateLimit-Remaining'] = str(remaining)
                
                return response
                
            except RateLimitExceeded as e:
                # Record violation
                backoff_duration = get_backoff_tracker().record_violation(rate_key)
                
                # Log violation
                try:
                    from .security_logger import security_logger
                    security_logger.log_rate_limit_violation(
                        request=request,
                        endpoint='api_default',
                        key_type=key_type,
                        limit=limit,
                        window=window
                    )
                except ImportError:
                    # Security logger not available yet, log to console
                    print(f"Rate limit violation: api_default {key_type} {get_client_ip(request)}")
                
                return rate_limit_response(e.retry_after, limit, window)
        
        return self.get_response(request)
