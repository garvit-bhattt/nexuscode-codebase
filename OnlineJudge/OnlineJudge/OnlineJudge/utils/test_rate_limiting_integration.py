#!/usr/bin/env python3
"""
Integration test for rate limiting system.

This test verifies that the rate limiting system works correctly
with a real Redis-like backend (using a simple in-memory implementation).
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import time
from collections import defaultdict
from rate_limiting import RateLimiter, ExponentialBackoff, RateLimitExceeded


class MockRedis:
    """Simple in-memory Redis-like implementation for testing."""
    
    def __init__(self):
        self.data = {}
        self.sorted_sets = defaultdict(list)
        self.expiry = {}
    
    def get(self, key, default=None):
        if key in self.expiry and time.time() > self.expiry[key]:
            del self.data[key]
            del self.expiry[key]
            return default
        return self.data.get(key, default)
    
    def set(self, key, value, timeout=None):
        self.data[key] = value
        if timeout:
            self.expiry[key] = time.time() + timeout
    
    def delete(self, key):
        self.data.pop(key, None)
        self.expiry.pop(key, None)
        self.sorted_sets.pop(key, None)
    
    def pipeline(self):
        return MockPipeline(self)
    
    def zremrangebyscore(self, key, min_score, max_score):
        if key in self.sorted_sets:
            self.sorted_sets[key] = [
                (member, score) for member, score in self.sorted_sets[key]
                if not (min_score <= score <= max_score)
            ]
    
    def zcard(self, key):
        return len(self.sorted_sets.get(key, []))
    
    def zadd(self, key, mapping):
        if key not in self.sorted_sets:
            self.sorted_sets[key] = []
        for member, score in mapping.items():
            self.sorted_sets[key].append((member, score))
    
    def expire(self, key, seconds):
        self.expiry[key] = time.time() + seconds
    
    def zrem(self, key, member):
        if key in self.sorted_sets:
            self.sorted_sets[key] = [
                (m, s) for m, s in self.sorted_sets[key] if m != member
            ]
    
    def zcount(self, key, min_score, max_score):
        if key not in self.sorted_sets:
            return 0
        return len([
            (m, s) for m, s in self.sorted_sets[key]
            if min_score <= s <= max_score
        ])


class MockPipeline:
    """Mock Redis pipeline for batch operations."""
    
    def __init__(self, redis_client):
        self.redis = redis_client
        self.commands = []
    
    def __enter__(self):
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        pass
    
    def zremrangebyscore(self, key, min_score, max_score):
        self.commands.append(('zremrangebyscore', key, min_score, max_score))
        return self
    
    def zcard(self, key):
        self.commands.append(('zcard', key))
        return self
    
    def zadd(self, key, mapping):
        self.commands.append(('zadd', key, mapping))
        return self
    
    def expire(self, key, seconds):
        self.commands.append(('expire', key, seconds))
        return self
    
    def execute(self):
        results = []
        for cmd in self.commands:
            if cmd[0] == 'zremrangebyscore':
                self.redis.zremrangebyscore(cmd[1], cmd[2], cmd[3])
                results.append(None)
            elif cmd[0] == 'zcard':
                results.append(self.redis.zcard(cmd[1]))
            elif cmd[0] == 'zadd':
                self.redis.zadd(cmd[1], cmd[2])
                results.append(None)
            elif cmd[0] == 'expire':
                self.redis.expire(cmd[1], cmd[2])
                results.append(None)
        self.commands = []
        return results


def test_rate_limiter_basic():
    """Test basic rate limiter functionality."""
    print("Testing basic rate limiter functionality...")
    
    mock_redis = MockRedis()
    limiter = RateLimiter(redis_client=mock_redis)
    
    # Test within limit
    allowed, remaining = limiter.check_rate_limit("test:key", 5, 60)
    assert allowed == True
    assert remaining == 4
    print("✓ First request allowed, remaining: 4")
    
    # Test multiple requests
    for i in range(4):
        allowed, remaining = limiter.check_rate_limit("test:key", 5, 60)
        assert allowed == True
        print(f"✓ Request {i+2} allowed, remaining: {remaining}")
    
    # Test limit exceeded
    try:
        limiter.check_rate_limit("test:key", 5, 60)
        assert False, "Should have raised RateLimitExceeded"
    except RateLimitExceeded as e:
        print(f"✓ Rate limit exceeded as expected, retry after: {e.retry_after}s")
    
    print("Basic rate limiter test passed!\n")


def test_exponential_backoff():
    """Test exponential backoff functionality."""
    print("Testing exponential backoff functionality...")
    
    mock_redis = MockRedis()
    backoff = ExponentialBackoff(redis_client=mock_redis)
    
    # Test first violation
    duration1 = backoff.record_violation("test:key")
    assert duration1 == 15 * 60  # 15 minutes
    print(f"✓ First violation: {duration1}s backoff")
    
    # Test second violation
    duration2 = backoff.record_violation("test:key")
    assert duration2 == 60 * 60  # 1 hour
    print(f"✓ Second violation: {duration2}s backoff")
    
    # Test third violation
    duration3 = backoff.record_violation("test:key")
    assert duration3 == 24 * 60 * 60  # 24 hours
    print(f"✓ Third violation: {duration3}s backoff")
    
    # Test backoff status
    assert backoff.is_in_backoff("test:key") == True
    print("✓ Key is in backoff as expected")
    
    # Test getting backoff duration
    remaining = backoff.get_backoff_duration("test:key")
    assert remaining is not None and remaining > 0
    print(f"✓ Remaining backoff time: {remaining}s")
    
    print("Exponential backoff test passed!\n")


def test_sliding_window():
    """Test sliding window algorithm."""
    print("Testing sliding window algorithm...")
    
    mock_redis = MockRedis()
    limiter = RateLimiter(redis_client=mock_redis)
    
    # Make requests at different times
    start_time = time.time()
    
    # Make 3 requests quickly
    for i in range(3):
        allowed, remaining = limiter.check_rate_limit("sliding:key", 5, 10)
        assert allowed == True
        print(f"✓ Quick request {i+1} allowed, remaining: {remaining}")
    
    # Wait a bit and make more requests
    time.sleep(1)
    
    # Should still be within limit
    allowed, remaining = limiter.check_rate_limit("sliding:key", 5, 10)
    assert allowed == True
    print(f"✓ Request after 1s allowed, remaining: {remaining}")
    
    # Fill up the limit
    allowed, remaining = limiter.check_rate_limit("sliding:key", 5, 10)
    assert allowed == True
    print(f"✓ Final allowed request, remaining: {remaining}")
    
    # Should now be at limit
    try:
        limiter.check_rate_limit("sliding:key", 5, 10)
        assert False, "Should have raised RateLimitExceeded"
    except RateLimitExceeded:
        print("✓ Rate limit exceeded as expected")
    
    print("Sliding window test passed!\n")


def test_rate_limit_reset():
    """Test rate limit reset functionality."""
    print("Testing rate limit reset functionality...")
    
    mock_redis = MockRedis()
    limiter = RateLimiter(redis_client=mock_redis)
    
    # Fill up the limit
    for i in range(5):
        limiter.check_rate_limit("reset:key", 5, 60)
    
    # Should be at limit
    try:
        limiter.check_rate_limit("reset:key", 5, 60)
        assert False, "Should have raised RateLimitExceeded"
    except RateLimitExceeded:
        print("✓ Rate limit exceeded before reset")
    
    # Reset the limit
    limiter.reset_limit("reset:key")
    print("✓ Rate limit reset")
    
    # Should be able to make requests again
    allowed, remaining = limiter.check_rate_limit("reset:key", 5, 60)
    assert allowed == True
    print(f"✓ Request allowed after reset, remaining: {remaining}")
    
    print("Rate limit reset test passed!\n")


def main():
    """Run all integration tests."""
    print("Running Rate Limiting Integration Tests")
    print("=" * 50)
    
    try:
        test_rate_limiter_basic()
        test_exponential_backoff()
        test_sliding_window()
        test_rate_limit_reset()
        
        print("🎉 All integration tests passed!")
        return True
        
    except Exception as e:
        print(f"❌ Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)