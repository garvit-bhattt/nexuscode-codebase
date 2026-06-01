"""
CAPTCHA Management APIs

Admin endpoints for testing CAPTCHA integration and viewing metrics.
"""

from django.http import JsonResponse
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.core.cache import cache
from django.contrib.auth.decorators import user_passes_test
from utils.api import APIView
from utils.captcha import CaptchaManager
from utils.security_logger import security_logger
import json
import time
from typing import Dict, List


def is_admin_user(user):
    """Check if user is admin."""
    return user.is_authenticated and user.is_admin_role()


class CaptchaTestAPI(APIView):
    """API for testing CAPTCHA integration."""
    
    @method_decorator(user_passes_test(is_admin_user))
    def post(self, request):
        """Test CAPTCHA integration with all providers."""
        try:
            data = request.data
            test_token = data.get('test_token')
            provider = data.get('provider', 'all')  # 'recaptcha_v2', 'recaptcha_v3', 'hcaptcha', or 'all'
            
            if not test_token:
                return self.error("Missing 'test_token' parameter")
            
            captcha_manager = CaptchaManager()
            results = {}
            
            # Test specific provider or all providers
            providers_to_test = []
            if provider == 'all':
                providers_to_test = ['recaptcha_v2', 'recaptcha_v3', 'hcaptcha']
            elif provider in ['recaptcha_v2', 'recaptcha_v3', 'hcaptcha']:
                providers_to_test = [provider]
            else:
                return self.error("Invalid provider. Must be 'recaptcha_v2', 'recaptcha_v3', 'hcaptcha', or 'all'")
            
            for test_provider in providers_to_test:
                try:
                    start_time = time.time()
                    
                    # Test the provider
                    if test_provider == 'recaptcha_v2':
                        result = captcha_manager.verify_recaptcha_v2(test_token, request.META.get('REMOTE_ADDR'))
                    elif test_provider == 'recaptcha_v3':
                        result = captcha_manager.verify_recaptcha_v3(test_token, request.META.get('REMOTE_ADDR'))
                    elif test_provider == 'hcaptcha':
                        result = captcha_manager.verify_hcaptcha(test_token, request.META.get('REMOTE_ADDR'))
                    
                    response_time = time.time() - start_time
                    
                    results[test_provider] = {
                        'success': result.get('success', False),
                        'response_time_ms': round(response_time * 1000, 2),
                        'details': result,
                        'error': None
                    }
                    
                except Exception as e:
                    results[test_provider] = {
                        'success': False,
                        'response_time_ms': 0,
                        'details': {},
                        'error': str(e)
                    }
            
            # Log the test action
            security_logger.log_admin_action(
                request,
                'captcha_test',
                provider=provider,
                results_summary={p: r['success'] for p, r in results.items()}
            )
            
            return self.success({
                'test_results': results,
                'timestamp': int(time.time()),
                'test_token_used': test_token[:10] + '...' if len(test_token) > 10 else test_token
            })
            
        except Exception as e:
            return self.error(f"Failed to test CAPTCHA integration: {str(e)}")


class CaptchaMetricsAPI(APIView):
    """API for viewing CAPTCHA metrics."""
    
    @method_decorator(user_passes_test(is_admin_user))
    def get(self, request):
        """Get CAPTCHA metrics and statistics."""
        try:
            # Get metrics for each provider
            providers = ['recaptcha_v2', 'recaptcha_v3', 'hcaptcha']
            metrics = {}
            
            for provider in providers:
                # Get success/failure counts
                success_key = f"captcha:metrics:{provider}:success"
                failure_key = f"captcha:metrics:{provider}:failure"
                
                success_count = cache.get(success_key, 0)
                failure_count = cache.get(failure_key, 0)
                total_count = success_count + failure_count
                
                success_rate = (success_count / total_count * 100) if total_count > 0 else 0
                
                # Get response time metrics
                response_times_key = f"captcha:metrics:{provider}:response_times"
                response_times = cache.get(response_times_key, [])
                
                avg_response_time = sum(response_times) / len(response_times) if response_times else 0
                max_response_time = max(response_times) if response_times else 0
                min_response_time = min(response_times) if response_times else 0
                
                # Get failure reasons
                failure_reasons_key = f"captcha:metrics:{provider}:failure_reasons"
                failure_reasons = cache.get(failure_reasons_key, {})
                
                metrics[provider] = {
                    'success_count': success_count,
                    'failure_count': failure_count,
                    'total_count': total_count,
                    'success_rate_percent': round(success_rate, 2),
                    'response_times': {
                        'average_ms': round(avg_response_time, 2),
                        'max_ms': round(max_response_time, 2),
                        'min_ms': round(min_response_time, 2),
                        'sample_count': len(response_times)
                    },
                    'failure_reasons': failure_reasons
                }
            
            # Get overall statistics
            total_success = sum(m['success_count'] for m in metrics.values())
            total_failure = sum(m['failure_count'] for m in metrics.values())
            total_requests = total_success + total_failure
            overall_success_rate = (total_success / total_requests * 100) if total_requests > 0 else 0
            
            # Get recent activity (last 24 hours)
            recent_activity_key = "captcha:metrics:recent_activity"
            recent_activity = cache.get(recent_activity_key, [])
            
            return self.success({
                'provider_metrics': metrics,
                'overall_statistics': {
                    'total_success': total_success,
                    'total_failure': total_failure,
                    'total_requests': total_requests,
                    'overall_success_rate_percent': round(overall_success_rate, 2)
                },
                'recent_activity': recent_activity[-100:],  # Last 100 activities
                'timestamp': int(time.time())
            })
            
        except Exception as e:
            return self.error(f"Failed to get CAPTCHA metrics: {str(e)}")


def update_captcha_metrics(provider: str, success: bool, response_time: float, failure_reason: str = None):
    """
    Update CAPTCHA metrics in cache.
    This function should be called from the CAPTCHA manager after each verification.
    """
    try:
        # Update success/failure counts
        if success:
            success_key = f"captcha:metrics:{provider}:success"
            cache.set(success_key, cache.get(success_key, 0) + 1, timeout=86400 * 30)  # 30 days
        else:
            failure_key = f"captcha:metrics:{provider}:failure"
            cache.set(failure_key, cache.get(failure_key, 0) + 1, timeout=86400 * 30)  # 30 days
            
            # Update failure reasons
            if failure_reason:
                failure_reasons_key = f"captcha:metrics:{provider}:failure_reasons"
                failure_reasons = cache.get(failure_reasons_key, {})
                failure_reasons[failure_reason] = failure_reasons.get(failure_reason, 0) + 1
                cache.set(failure_reasons_key, failure_reasons, timeout=86400 * 30)  # 30 days
        
        # Update response times (keep last 1000 measurements)
        response_times_key = f"captcha:metrics:{provider}:response_times"
        response_times = cache.get(response_times_key, [])
        response_times.append(response_time * 1000)  # Convert to milliseconds
        
        # Keep only last 1000 measurements
        if len(response_times) > 1000:
            response_times = response_times[-1000:]
        
        cache.set(response_times_key, response_times, timeout=86400 * 7)  # 7 days
        
        # Update recent activity
        recent_activity_key = "captcha:metrics:recent_activity"
        recent_activity = cache.get(recent_activity_key, [])
        
        activity_entry = {
            'timestamp': int(time.time()),
            'provider': provider,
            'success': success,
            'response_time_ms': round(response_time * 1000, 2),
            'failure_reason': failure_reason
        }
        
        recent_activity.append(activity_entry)
        
        # Keep only last 1000 activities
        if len(recent_activity) > 1000:
            recent_activity = recent_activity[-1000:]
        
        cache.set(recent_activity_key, recent_activity, timeout=86400 * 7)  # 7 days
        
    except Exception as e:
        # Don't let metrics collection break CAPTCHA functionality
        pass