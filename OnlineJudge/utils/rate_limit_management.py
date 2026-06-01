"""
Rate Limiting Management APIs

Admin endpoints for managing rate limits, viewing statistics, and managing IP whitelists.
All endpoints require admin authentication.
"""

import time
from typing import Dict, List, Tuple
from collections import defaultdict

try:
    from django.core.cache import cache
    from django.http import JsonResponse
    from django.conf import settings
    from utils.api import APIView
    from account.decorators import admin_role_required
    from utils.security_logger import security_logger
    DJANGO_AVAILABLE = True
except ImportError:
    DJANGO_AVAILABLE = False
    cache = None
    JsonResponse = None
    APIView = object
    admin_role_required = lambda f: f

from .rate_limiting import (
    get_rate_limiter, 
    get_backoff_tracker, 
    RATE_LIMITS,
    get_client_ip
)


class RateLimitStatisticsAPI(APIView):
    """
    API endpoint to view rate limiting statistics.
    
    GET: View statistics including:
        - Total requests blocked per endpoint
        - Top violators (IPs and users)
        - Rate limit utilization
    
    Requires admin authentication.
    """
    
    @admin_role_required
    def get(self, request):
        """
        Get rate limiting statistics.
        
        Query parameters:
            - endpoint: Filter by specific endpoint (optional)
            - limit: Number of top violators to return (default: 10)
        """
        endpoint_filter = request.GET.get('endpoint')
        top_limit = int(request.GET.get('limit', 10))
        
        try:
            limiter = get_rate_limiter()
            redis_client = limiter.redis
            
            # Get all rate limit keys
            if hasattr(redis_client, 'keys'):
                # Use Redis directly
                all_keys = redis_client.keys('ratelimit:*')
                backoff_keys = redis_client.keys('backoff:violations:*')
            else:
                # Fallback: we can't enumerate Django cache keys easily
                return self.error("Statistics require direct Redis access")
            
            # Parse statistics
            endpoint_stats = defaultdict(lambda: {'blocked': 0, 'total_requests': 0})
            ip_violations = defaultdict(int)
            user_violations = defaultdict(int)
            
            # Count requests per endpoint
            for key in all_keys:
                if isinstance(key, bytes):
                    key = key.decode('utf-8')
                
                # Parse key: ratelimit:endpoint:type:identifier
                parts = key.split(':')
                if len(parts) < 3:
                    continue
                
                endpoint = parts[1]
                
                # Apply endpoint filter
                if endpoint_filter and endpoint != endpoint_filter:
                    continue
                
                # Count requests in this key
                if hasattr(redis_client, 'zcard'):
                    count = redis_client.zcard(key)
                else:
                    count = 1  # Fallback estimate
                
                endpoint_stats[endpoint]['total_requests'] += count
            
            # Count violations from backoff keys
            for key in backoff_keys:
                if isinstance(key, bytes):
                    key = key.decode('utf-8')
                
                # Parse key: backoff:violations:endpoint:type:identifier
                parts = key.split(':')
                if len(parts) < 4:
                    continue
                
                endpoint = parts[2]
                key_type = parts[3] if len(parts) > 3 else 'unknown'
                identifier = ':'.join(parts[4:]) if len(parts) > 4 else 'unknown'
                
                # Apply endpoint filter
                if endpoint_filter and endpoint != endpoint_filter:
                    continue
                
                # Get violation count
                violations = redis_client.get(key)
                if violations:
                    if isinstance(violations, bytes):
                        violations = int(violations)
                    
                    endpoint_stats[endpoint]['blocked'] += violations
                    
                    # Track by IP or user
                    if key_type == 'ip':
                        ip_violations[identifier] += violations
                    elif key_type == 'user':
                        user_violations[identifier] += violations
            
            # Calculate utilization for each endpoint
            utilization_stats = []
            for endpoint, config in RATE_LIMITS.items():
                if endpoint_filter and not endpoint.startswith(endpoint_filter):
                    continue
                
                limit = config['limit']
                window = config['window']
                
                # Get current usage
                # This is an approximation - we'd need to track all active keys
                current_usage = endpoint_stats.get(endpoint.split(':')[0], {}).get('total_requests', 0)
                utilization = min(100, (current_usage / limit) * 100) if limit > 0 else 0
                
                utilization_stats.append({
                    'endpoint': endpoint,
                    'limit': limit,
                    'window': window,
                    'current_usage': current_usage,
                    'utilization_percent': round(utilization, 2)
                })
            
            # Get top violators
            top_ips = sorted(ip_violations.items(), key=lambda x: x[1], reverse=True)[:top_limit]
            top_users = sorted(user_violations.items(), key=lambda x: x[1], reverse=True)[:top_limit]
            
            # Format response
            response_data = {
                'endpoint_statistics': [
                    {
                        'endpoint': endpoint,
                        'total_requests': stats['total_requests'],
                        'blocked_requests': stats['blocked'],
                        'block_rate_percent': round((stats['blocked'] / stats['total_requests'] * 100) if stats['total_requests'] > 0 else 0, 2)
                    }
                    for endpoint, stats in endpoint_stats.items()
                ],
                'top_violators': {
                    'ips': [
                        {'ip': ip, 'violations': count}
                        for ip, count in top_ips
                    ],
                    'users': [
                        {'user_id': user, 'violations': count}
                        for user, count in top_users
                    ]
                },
                'utilization': utilization_stats,
                'timestamp': int(time.time())
            }
            
            return self.success(data=response_data)
            
        except Exception as e:
            return self.error(f"Failed to retrieve statistics: {str(e)}")


class RateLimitViewAPI(APIView):
    """
    API endpoint to view all configured rate limits.
    
    GET: List all rate limits with current usage statistics
    
    Requires admin authentication.
    """
    
    @admin_role_required
    def get(self, request):
        """
        Get all configured rate limits with usage statistics.
        
        Query parameters:
            - endpoint: Filter by specific endpoint (optional)
        """
        endpoint_filter = request.GET.get('endpoint')
        
        try:
            limiter = get_rate_limiter()
            
            rate_limits_info = []
            
            for endpoint_key, config in RATE_LIMITS.items():
                # Apply filter
                if endpoint_filter and not endpoint_key.startswith(endpoint_filter):
                    continue
                
                limit = config['limit']
                window = config['window']
                
                # Try to get current usage (this is approximate)
                # We'd need to check all possible keys for this endpoint
                # For now, we'll just show the configuration
                
                rate_limits_info.append({
                    'endpoint': endpoint_key,
                    'limit': limit,
                    'window': window,
                    'window_human': self._format_window(window),
                    'description': self._get_endpoint_description(endpoint_key)
                })
            
            return self.success(data={
                'rate_limits': rate_limits_info,
                'total_count': len(rate_limits_info),
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to retrieve rate limits: {str(e)}")
    
    def _format_window(self, seconds: int) -> str:
        """Format window duration in human-readable format."""
        if seconds < 60:
            return f"{seconds} seconds"
        elif seconds < 3600:
            return f"{seconds // 60} minutes"
        else:
            return f"{seconds // 3600} hours"
    
    def _get_endpoint_description(self, endpoint_key: str) -> str:
        """Get human-readable description for endpoint."""
        descriptions = {
            'login:ip': 'Login attempts per IP address',
            'login:user': 'Login attempts per username',
            'login:ip_user': 'Login attempts per IP+username combination',
            'register:ip': 'Registration attempts per IP address',
            'register:global': 'Global registration attempts',
            'password_reset:ip': 'Password reset requests per IP address',
            'password_reset:email': 'Password reset requests per email address',
            'submission:user': 'Code submissions per user',
            'submission:ip': 'Code submissions per IP address',
            'api:ip': 'General API requests per IP address',
            'api:user': 'General API requests per authenticated user',
            'api:admin': 'API requests for admin users'
        }
        return descriptions.get(endpoint_key, 'Rate limit for ' + endpoint_key)


class RateLimitResetAPI(APIView):
    """
    API endpoint to reset rate limits for specific users or IPs.
    
    POST: Reset rate limits
        - user_id: User ID to reset (optional)
        - ip: IP address to reset (optional)
        - endpoint: Specific endpoint to reset (optional, resets all if not specified)
    
    Requires admin authentication. All actions are logged.
    """
    
    @admin_role_required
    def post(self, request):
        """
        Reset rate limits for a specific user or IP.
        
        Request body:
            - user_id: User ID to reset (optional)
            - ip: IP address to reset (optional)
            - endpoint: Specific endpoint to reset (optional)
            
        At least one of user_id or ip must be provided.
        """
        user_id = request.data.get('user_id')
        ip = request.data.get('ip')
        endpoint = request.data.get('endpoint')
        
        if not user_id and not ip:
            return self.error("Either user_id or ip must be provided")
        
        try:
            limiter = get_rate_limiter()
            backoff_tracker = get_backoff_tracker()
            redis_client = limiter.redis
            
            reset_count = 0
            reset_keys = []
            
            # Build key patterns to reset
            if hasattr(redis_client, 'keys'):
                # Use Redis directly for pattern matching
                patterns = []
                
                if user_id:
                    if endpoint:
                        patterns.append(f"ratelimit:{endpoint}:*user*:{user_id}")
                        patterns.append(f"backoff:*:{endpoint}:*user*:{user_id}")
                    else:
                        patterns.append(f"ratelimit:*:*user*:{user_id}")
                        patterns.append(f"backoff:*:*:*user*:{user_id}")
                
                if ip:
                    if endpoint:
                        patterns.append(f"ratelimit:{endpoint}:*ip*:{ip}")
                        patterns.append(f"backoff:*:{endpoint}:*ip*:{ip}")
                    else:
                        patterns.append(f"ratelimit:*:*ip*:{ip}")
                        patterns.append(f"backoff:*:*:*ip*:{ip}")
                
                # Find and delete matching keys
                for pattern in patterns:
                    matching_keys = redis_client.keys(pattern)
                    for key in matching_keys:
                        if isinstance(key, bytes):
                            key = key.decode('utf-8')
                        redis_client.delete(key)
                        reset_keys.append(key)
                        reset_count += 1
            else:
                # Fallback: reset known endpoint patterns
                endpoints_to_reset = [endpoint] if endpoint else list(RATE_LIMITS.keys())
                
                for ep in endpoints_to_reset:
                    ep_name = ep.split(':')[0]
                    
                    if user_id:
                        key = f"{ep_name}:user:{user_id}"
                        limiter.reset_limit(key)
                        reset_keys.append(key)
                        reset_count += 1
                    
                    if ip:
                        key = f"{ep_name}:ip:{ip}"
                        limiter.reset_limit(key)
                        reset_keys.append(key)
                        reset_count += 1
            
            # Log the reset action
            security_logger.log_admin_action(
                request=request,
                action='rate_limit_reset',
                target_type='rate_limit',
                target_id=user_id or ip,
                additional_data={
                    'user_id': user_id,
                    'ip': ip,
                    'endpoint': endpoint,
                    'reset_count': reset_count,
                    'reset_keys': reset_keys[:10]  # Log first 10 keys
                }
            )
            
            return self.success(data={
                'message': 'Rate limits reset successfully',
                'reset_count': reset_count,
                'user_id': user_id,
                'ip': ip,
                'endpoint': endpoint,
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to reset rate limits: {str(e)}")


class IPWhitelistAPI(APIView):
    """
    API endpoint to manage IP whitelist for rate limiting bypass.
    
    GET: List all whitelisted IPs
    POST: Add IP to whitelist
    DELETE: Remove IP from whitelist
    
    Requires admin authentication. All changes are logged.
    """
    
    WHITELIST_KEY = 'rate_limit:ip_whitelist'
    
    @admin_role_required
    def get(self, request):
        """
        Get list of whitelisted IPs.
        """
        try:
            # Get whitelist from Redis
            redis_client = cache
            
            if hasattr(redis_client, '_cache') and hasattr(redis_client._cache, '_client'):
                redis_client = redis_client._cache._client.get_client()
            
            if hasattr(redis_client, 'smembers'):
                # Use Redis set
                whitelist = redis_client.smembers(self.WHITELIST_KEY)
                whitelist = [ip.decode('utf-8') if isinstance(ip, bytes) else ip for ip in whitelist]
            else:
                # Fallback to Django cache
                whitelist = cache.get(self.WHITELIST_KEY, [])
            
            return self.success(data={
                'whitelisted_ips': sorted(whitelist),
                'count': len(whitelist),
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to retrieve whitelist: {str(e)}")
    
    @admin_role_required
    def post(self, request):
        """
        Add IP to whitelist.
        
        Request body:
            - ip: IP address to whitelist (required)
            - reason: Reason for whitelisting (optional)
        """
        ip = request.data.get('ip')
        reason = request.data.get('reason', 'No reason provided')
        
        if not ip:
            return self.error("IP address is required")
        
        # Basic IP validation
        if not self._is_valid_ip(ip):
            return self.error("Invalid IP address format")
        
        try:
            redis_client = cache
            
            if hasattr(redis_client, '_cache') and hasattr(redis_client._cache, '_client'):
                redis_client = redis_client._cache._client.get_client()
            
            if hasattr(redis_client, 'sadd'):
                # Use Redis set
                redis_client.sadd(self.WHITELIST_KEY, ip)
            else:
                # Fallback to Django cache
                whitelist = cache.get(self.WHITELIST_KEY, [])
                if ip not in whitelist:
                    whitelist.append(ip)
                cache.set(self.WHITELIST_KEY, whitelist, timeout=None)
            
            # Log the action
            security_logger.log_admin_action(
                request=request,
                action='ip_whitelist_add',
                target_type='ip_whitelist',
                target_id=ip,
                additional_data={
                    'ip': ip,
                    'reason': reason
                }
            )
            
            return self.success(data={
                'message': 'IP added to whitelist successfully',
                'ip': ip,
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to add IP to whitelist: {str(e)}")
    
    @admin_role_required
    def delete(self, request):
        """
        Remove IP from whitelist.
        
        Request body:
            - ip: IP address to remove (required)
        """
        ip = request.data.get('ip')
        
        if not ip:
            return self.error("IP address is required")
        
        try:
            redis_client = cache
            
            if hasattr(redis_client, '_cache') and hasattr(redis_client._cache, '_client'):
                redis_client = redis_client._cache._client.get_client()
            
            if hasattr(redis_client, 'srem'):
                # Use Redis set
                removed = redis_client.srem(self.WHITELIST_KEY, ip)
                if removed == 0:
                    return self.error("IP not found in whitelist")
            else:
                # Fallback to Django cache
                whitelist = cache.get(self.WHITELIST_KEY, [])
                if ip not in whitelist:
                    return self.error("IP not found in whitelist")
                whitelist.remove(ip)
                cache.set(self.WHITELIST_KEY, whitelist, timeout=None)
            
            # Log the action
            security_logger.log_admin_action(
                request=request,
                action='ip_whitelist_remove',
                target_type='ip_whitelist',
                target_id=ip,
                additional_data={
                    'ip': ip
                }
            )
            
            return self.success(data={
                'message': 'IP removed from whitelist successfully',
                'ip': ip,
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to remove IP from whitelist: {str(e)}")
    
    def _is_valid_ip(self, ip: str) -> bool:
        """
        Validate IP address format (IPv4 or IPv6).
        """
        import re
        
        # IPv4 pattern
        ipv4_pattern = r'^(\d{1,3}\.){3}\d{1,3}$'
        if re.match(ipv4_pattern, ip):
            # Check each octet is 0-255
            octets = ip.split('.')
            return all(0 <= int(octet) <= 255 for octet in octets)
        
        # IPv6 pattern (simplified)
        ipv6_pattern = r'^([0-9a-fA-F]{0,4}:){7}[0-9a-fA-F]{0,4}$'
        if re.match(ipv6_pattern, ip):
            return True
        
        return False


# Helper function to check if IP is whitelisted
def is_ip_whitelisted(ip: str) -> bool:
    """
    Check if an IP address is whitelisted for rate limiting bypass.
    
    Args:
        ip: IP address to check
        
    Returns:
        True if whitelisted, False otherwise
    """
    try:
        redis_client = cache
        
        if hasattr(redis_client, '_cache') and hasattr(redis_client._cache, '_client'):
            redis_client = redis_client._cache._client.get_client()
        
        if hasattr(redis_client, 'sismember'):
            # Use Redis set
            return redis_client.sismember(IPWhitelistAPI.WHITELIST_KEY, ip)
        else:
            # Fallback to Django cache
            whitelist = cache.get(IPWhitelistAPI.WHITELIST_KEY, [])
            return ip in whitelist
            
    except Exception as e:
        print(f"Error checking IP whitelist: {e}")
        return False
