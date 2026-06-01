"""
Rate Limiting Management APIs

Admin endpoints for managing rate limits, viewing statistics,
and controlling IP whitelists.
"""

from django.http import JsonResponse
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.core.cache import cache
from django.contrib.auth.decorators import user_passes_test
from utils.api import APIView
from utils.security_logger import security_logger
import json
import time
from typing import Dict, List


def is_admin_user(user):
    """Check if user is admin."""
    return user.is_authenticated and user.is_admin_role()


class RateLimitStatsAPI(APIView):
    """API for viewing rate limit statistics."""
    
    @method_decorator(user_passes_test(is_admin_user))
    def get(self, request):
        """Get rate limit statistics."""
        try:
            # Get blocked requests per endpoint
            blocked_stats = {}
            endpoints = [
                'login', 'register', 'password_reset', 'submission', 'api_default'
            ]
            
            for endpoint in endpoints:
                cache_key = f"rate_limit:blocked:{endpoint}"
                blocked_count = cache.get(cache_key, 0)
                blocked_stats[endpoint] = blocked_count
            
            # Get top violators (IPs)
            top_ips = []
            for i in range(10):  # Top 10 IPs
                cache_key = f"rate_limit:top_violator:{i}"
                violator_data = cache.get(cache_key)
                if violator_data:
                    top_ips.append(violator_data)
            
            # Get top violators (users)
            top_users = []
            for i in range(10):  # Top 10 users
                cache_key = f"rate_limit:top_user_violator:{i}"
                violator_data = cache.get(cache_key)
                if violator_data:
                    top_users.append(violator_data)
            
            # Get rate limit utilization
            utilization = {}
            for endpoint in endpoints:
                cache_key = f"rate_limit:utilization:{endpoint}"
                util_data = cache.get(cache_key, {'current': 0, 'limit': 0})
                utilization[endpoint] = util_data
            
            return self.success({
                'blocked_requests': blocked_stats,
                'top_violator_ips': top_ips,
                'top_violator_users': top_users,
                'utilization': utilization,
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to get rate limit statistics: {str(e)}")


class RateLimitConfigAPI(APIView):
    """API for viewing rate limit configuration."""
    
    @method_decorator(user_passes_test(is_admin_user))
    def get(self, request):
        """Get all configured rate limits."""
        try:
            # Rate limit configurations
            configs = {
                'authentication': {
                    'login': {
                        'ip_limit': '5 per 15 minutes',
                        'username_limit': '8 per 15 minutes', 
                        'combined_limit': '3 per 15 minutes'
                    },
                    'register': {
                        'ip_limit': '3 per hour',
                        'global_limit': '100 per hour'
                    },
                    'password_reset': {
                        'ip_limit': '3 per hour',
                        'email_limit': '2 per hour'
                    }
                },
                'submission': {
                    'user_limit': '10 per minute',
                    'ip_limit': '20 per minute'
                },
                'api_default': {
                    'ip_limit': '100 per minute',
                    'user_limit': '200 per minute'
                }
            }
            
            # Get current usage statistics
            usage_stats = {}
            for category, endpoints in configs.items():
                usage_stats[category] = {}
                for endpoint, limits in endpoints.items():
                    cache_key = f"rate_limit:usage:{endpoint}"
                    usage_data = cache.get(cache_key, {
                        'current_requests': 0,
                        'window_start': int(time.time()),
                        'violations_today': 0
                    })
                    usage_stats[category][endpoint] = usage_data
            
            return self.success({
                'configurations': configs,
                'usage_statistics': usage_stats,
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to get rate limit configuration: {str(e)}")


class RateLimitResetAPI(APIView):
    """API for resetting rate limits."""
    
    @method_decorator(user_passes_test(is_admin_user))
    def post(self, request):
        """Reset rate limits for specific users or IPs."""
        try:
            data = request.data
            reset_type = data.get('type')  # 'user' or 'ip'
            target = data.get('target')    # username or IP address
            
            if not reset_type or not target:
                return self.error("Missing 'type' or 'target' parameter")
            
            if reset_type not in ['user', 'ip']:
                return self.error("Invalid type. Must be 'user' or 'ip'")
            
            # Reset rate limit keys
            reset_count = 0
            
            if reset_type == 'ip':
                # Reset IP-based rate limits
                ip_keys = [
                    f"rate_limit:ip:{target}:*",
                    f"rate_limit:backoff:{target}",
                    f"captcha:failures:{target}"
                ]
                for key_pattern in ip_keys:
                    # Get all matching keys
                    if '*' in key_pattern:
                        base_key = key_pattern.replace(':*', '')
                        for endpoint in ['login', 'register', 'password_reset', 'submission', 'api']:
                            full_key = f"{base_key}:{endpoint}"
                            if cache.delete(full_key):
                                reset_count += 1
                    else:
                        if cache.delete(key_pattern):
                            reset_count += 1
            
            elif reset_type == 'user':
                # Reset user-based rate limits
                user_keys = [
                    f"rate_limit:user:{target}:*",
                    f"rate_limit:username:{target}:*"
                ]
                for key_pattern in user_keys:
                    base_key = key_pattern.replace(':*', '')
                    for endpoint in ['login', 'register', 'submission', 'api']:
                        full_key = f"{base_key}:{endpoint}"
                        if cache.delete(full_key):
                            reset_count += 1
            
            # Log the reset action
            security_logger.log_admin_action(
                request,
                'rate_limit_reset',
                target=target,
                reset_type=reset_type,
                keys_reset=reset_count
            )
            
            return self.success({
                'message': f'Rate limits reset for {reset_type}: {target}',
                'keys_reset': reset_count,
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to reset rate limits: {str(e)}")


class IPWhitelistAPI(APIView):
    """API for managing IP whitelist."""
    
    @method_decorator(user_passes_test(is_admin_user))
    def get(self, request):
        """Get list of whitelisted IPs."""
        try:
            # Get whitelisted IPs from cache
            whitelist_key = "rate_limit:ip_whitelist"
            whitelisted_ips = cache.get(whitelist_key, [])
            
            # Get whitelist with metadata
            whitelist_data = []
            for ip in whitelisted_ips:
                metadata_key = f"rate_limit:ip_whitelist_meta:{ip}"
                metadata = cache.get(metadata_key, {
                    'added_by': 'unknown',
                    'added_at': int(time.time()),
                    'reason': 'No reason provided'
                })
                whitelist_data.append({
                    'ip': ip,
                    'added_by': metadata.get('added_by'),
                    'added_at': metadata.get('added_at'),
                    'reason': metadata.get('reason')
                })
            
            return self.success({
                'whitelisted_ips': whitelist_data,
                'total_count': len(whitelist_data),
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to get IP whitelist: {str(e)}")
    
    @method_decorator(user_passes_test(is_admin_user))
    def post(self, request):
        """Add IP to whitelist."""
        try:
            data = request.data
            ip = data.get('ip')
            reason = data.get('reason', 'Added via admin API')
            
            if not ip:
                return self.error("Missing 'ip' parameter")
            
            # Validate IP format (basic validation)
            import ipaddress
            try:
                ipaddress.ip_address(ip)
            except ValueError:
                return self.error("Invalid IP address format")
            
            # Get current whitelist
            whitelist_key = "rate_limit:ip_whitelist"
            whitelisted_ips = cache.get(whitelist_key, [])
            
            if ip in whitelisted_ips:
                return self.error("IP is already whitelisted")
            
            # Add to whitelist
            whitelisted_ips.append(ip)
            cache.set(whitelist_key, whitelisted_ips, timeout=None)  # No expiration
            
            # Store metadata
            metadata_key = f"rate_limit:ip_whitelist_meta:{ip}"
            metadata = {
                'added_by': request.user.username,
                'added_at': int(time.time()),
                'reason': reason
            }
            cache.set(metadata_key, metadata, timeout=None)
            
            # Log the action
            security_logger.log_admin_action(
                request,
                'ip_whitelist_add',
                ip=ip,
                reason=reason
            )
            
            return self.success({
                'message': f'IP {ip} added to whitelist',
                'ip': ip,
                'reason': reason,
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to add IP to whitelist: {str(e)}")
    
    @method_decorator(user_passes_test(is_admin_user))
    def delete(self, request):
        """Remove IP from whitelist."""
        try:
            data = request.data
            ip = data.get('ip')
            
            if not ip:
                return self.error("Missing 'ip' parameter")
            
            # Get current whitelist
            whitelist_key = "rate_limit:ip_whitelist"
            whitelisted_ips = cache.get(whitelist_key, [])
            
            if ip not in whitelisted_ips:
                return self.error("IP is not in whitelist")
            
            # Remove from whitelist
            whitelisted_ips.remove(ip)
            cache.set(whitelist_key, whitelisted_ips, timeout=None)
            
            # Remove metadata
            metadata_key = f"rate_limit:ip_whitelist_meta:{ip}"
            cache.delete(metadata_key)
            
            # Log the action
            security_logger.log_admin_action(
                request,
                'ip_whitelist_remove',
                ip=ip
            )
            
            return self.success({
                'message': f'IP {ip} removed from whitelist',
                'ip': ip,
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to remove IP from whitelist: {str(e)}")