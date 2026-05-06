"""
Test suite for rate limiting system.

Tests the core functionality of the Redis-backed rate limiter,
exponential backoff, and rate limiting decorators.
"""

import time
import unittest
from unittest.mock import Mock, patch, MagicMock

# Mock Django imports to avoid configuration issues
import sys
from unittest.mock import MagicMock

# Mock Django modules
django_mock = MagicMock()
django_mock.http.JsonResponse = lambda data, status=200: Mock(status_code=status, data=data)
django_mock.contrib.auth.models.AnonymousUser = Mock
django_mock.test.TestCase = unittest.TestCase
django_mock.test.RequestFactory = Mock

sys.modules['django'] = django_mock
sys.modules['django.http'] = django_mock.http
sys.modules['django.contrib'] = django_mock.contrib
sys.modules['django.contrib.auth'] = django_mock.contrib.auth
sys.modules['django.contrib.auth.models'] = django_mock.contrib.auth.models
sys.modules['django.test'] = django_mock.test
sys.modules['django.core'] = django_mock.core
sys.modules['django.core.cache'] = django_mock.core.cache
sys.modules['django.conf'] = django_mock.conf

from .rate_limiting import (
    RateLimiter, ExponentialBackoff, RateLimitExceeded
)


class TestRateLimiter(unittest.TestCase):
    """Test the RateLimiter class."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.mock_redis = MagicMock()
        self.rate_limiter = RateLimiter(redis_client=self.mock_redis)
    
    def test_check_rate_limit_within_limit(self):
        """Test rate limit check when within limit."""
        # Mock Redis operations for sliding window
        mock_pipeline = MagicMock()
        mock_pipeline.execute.return_value = [
            None,  # zremrangebyscore result
            5,     # zcard result (current count)
            None,  # zadd result
            None   # expire result
        ]
        self.mock_redis.pipeline.return_value.__enter__.return_value = mock_pipeline
        
        # Should allow request
        allowed, remaining = self.rate_limiter.check_rate_limit("test:key", 10, 60)
        
        self.assertTrue(allowed)
        self.assertEqual(remaining, 4)  # 10 - 5 - 1 = 4
    
    def test_check_rate_limit_exceeded(self):
        """Test rate limit check when limit exceeded."""
        # Mock Redis operations for sliding window
        mock_pipeline = MagicMock()
        mock_pipeline.execute.return_value = [
            None,  # zremrangebyscore result
            10,    # zcard result (current count equals limit)
            None,  # zadd result
            None   # expire result
        ]
        self.mock_redis.pipeline.return_value.__enter__.return_value = mock_pipeline
        self.mock_redis.zrem.return_value = None
        
        # Should raise RateLimitExceeded
        with self.assertRaises(RateLimitExceeded) as cm:
            self.rate_limiter.check_rate_limit("test:key", 10, 60)
        
        self.assertEqual(cm.exception.limit, 10)
        self.assertGreater(cm.exception.retry_after, 0)
    
    def test_get_remaining(self):
        """Test getting remaining requests."""
        self.mock_redis.zcount.return_value = 3
        
        remaining = self.rate_limiter.get_remaining("test:key", 10, 60)
        
        self.assertEqual(remaining, 7)  # 10 - 3 = 7
    
    def test_reset_limit(self):
        """Test resetting rate limit."""
        self.rate_limiter.reset_limit("test:key")
        
        self.mock_redis.delete.assert_called_with("ratelimit:test:key")


class TestExponentialBackoff(unittest.TestCase):
    """Test the ExponentialBackoff class."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.mock_redis = MagicMock()
        self.backoff = ExponentialBackoff(redis_client=self.mock_redis)
    
    def test_record_violation_first_time(self):
        """Test recording first violation."""
        self.mock_redis.get.return_value = 0  # No previous violations
        
        backoff_duration = self.backoff.record_violation("test:key")
        
        self.assertEqual(backoff_duration, 15 * 60)  # 15 minutes
        self.mock_redis.set.assert_called()
    
    def test_record_violation_escalation(self):
        """Test violation escalation."""
        self.mock_redis.get.return_value = 1  # One previous violation
        
        backoff_duration = self.backoff.record_violation("test:key")
        
        self.assertEqual(backoff_duration, 60 * 60)  # 1 hour
    
    def test_get_backoff_duration_active(self):
        """Test getting backoff duration when active."""
        future_time = int(time.time()) + 300  # 5 minutes from now
        self.mock_redis.get.return_value = future_time
        
        duration = self.backoff.get_backoff_duration("test:key")
        
        self.assertGreater(duration, 0)
        self.assertLessEqual(duration, 300)
    
    def test_get_backoff_duration_expired(self):
        """Test getting backoff duration when expired."""
        past_time = int(time.time()) - 300  # 5 minutes ago
        self.mock_redis.get.return_value = past_time
        
        duration = self.backoff.get_backoff_duration("test:key")
        
        self.assertIsNone(duration)
    
    def test_is_in_backoff(self):
        """Test checking if key is in backoff."""
        future_time = int(time.time()) + 300
        self.mock_redis.get.return_value = future_time
        
        self.assertTrue(self.backoff.is_in_backoff("test:key"))


class TestRateLimitExceeded(unittest.TestCase):
    """Test the RateLimitExceeded exception."""
    
    def test_exception_creation(self):
        """Test creating RateLimitExceeded exception."""
        exc = RateLimitExceeded(300, 10, 60)
        
        self.assertEqual(exc.retry_after, 300)
        self.assertEqual(exc.limit, 10)
        self.assertEqual(exc.window, 60)
        self.assertIn("Rate limit exceeded", str(exc))


if __name__ == '__main__':
    unittest.main()