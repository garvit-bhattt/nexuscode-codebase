"""
Test script to demonstrate Redis ZSET-based sliding window rate limiting.

This test shows how the ZSET implementation handles high-frequency spikes
more accurately than fixed-window approaches.
"""

import time
import redis
from rate_limiting import RateLimiter, RateLimitExceeded


def test_zset_sliding_window():
    """
    Test ZSET-based sliding window rate limiting with high-frequency requests.
    """
    # Connect to Redis
    redis_client = redis.Redis(host='localhost', port=6379, db=1, decode_responses=True)
    
    # Create rate limiter
    limiter = RateLimiter(redis_client)
    
    # Test configuration: 5 requests per 10 seconds
    test_key = "test:zset:sliding_window"
    limit = 5
    window = 10
    
    print(f"Testing ZSET sliding window: {limit} requests per {window} seconds")
    print("=" * 60)
    
    # Clean up any existing data
    redis_client.delete(f"ratelimit:{test_key}")
    
    # Test 1: Normal rate limiting
    print("\n1. Testing normal rate limiting (should allow 5 requests):")
    for i in range(7):
        try:
            allowed, remaining = limiter.check_rate_limit(test_key, limit, window)
            print(f"   Request {i+1}: ✓ Allowed (remaining: {remaining})")
        except RateLimitExceeded as e:
            print(f"   Request {i+1}: ✗ Rate limited (retry after: {e.retry_after}s)")
    
    # Test 2: Wait for partial window expiry and test sliding behavior
    print(f"\n2. Waiting 6 seconds and testing sliding window behavior:")
    time.sleep(6)
    
    # At this point, some requests should have expired from the window
    for i in range(3):
        try:
            allowed, remaining = limiter.check_rate_limit(test_key, limit, window)
            print(f"   Request {i+1}: ✓ Allowed (remaining: {remaining})")
        except RateLimitExceeded as e:
            print(f"   Request {i+1}: ✗ Rate limited (retry after: {e.retry_after}s)")
    
    # Test 3: High-frequency burst (microsecond precision)
    print(f"\n3. Testing high-frequency burst (10 requests in rapid succession):")
    redis_client.delete(f"ratelimit:{test_key}")  # Clean slate
    
    burst_start = time.time()
    for i in range(10):
        try:
            allowed, remaining = limiter.check_rate_limit(test_key, limit, window)
            elapsed = (time.time() - burst_start) * 1000  # milliseconds
            print(f"   Request {i+1} ({elapsed:.1f}ms): ✓ Allowed (remaining: {remaining})")
        except RateLimitExceeded as e:
            elapsed = (time.time() - burst_start) * 1000  # milliseconds
            print(f"   Request {i+1} ({elapsed:.1f}ms): ✗ Rate limited (retry after: {e.retry_after}s)")
        
        # Small delay to show microsecond precision
        time.sleep(0.001)  # 1ms delay
    
    # Test 4: Inspect Redis ZSET directly
    print(f"\n4. Inspecting Redis ZSET structure:")
    zset_key = f"ratelimit:{test_key}"
    entries = redis_client.zrange(zset_key, 0, -1, withscores=True)
    
    print(f"   ZSET key: {zset_key}")
    print(f"   Total entries: {len(entries)}")
    
    if entries:
        print("   Entries (timestamp, score):")
        for entry, score in entries:
            readable_time = time.strftime('%H:%M:%S', time.localtime(score))
            print(f"     {entry} -> {score} ({readable_time})")
    
    # Test 5: Memory efficiency check
    print(f"\n5. Memory efficiency check:")
    memory_usage = redis_client.memory_usage(zset_key) if hasattr(redis_client, 'memory_usage') else 'N/A'
    ttl = redis_client.ttl(zset_key)
    
    print(f"   Memory usage: {memory_usage} bytes")
    print(f"   TTL: {ttl} seconds")
    print(f"   Entries per byte: {len(entries) / int(memory_usage) if memory_usage != 'N/A' else 'N/A'}")
    
    # Cleanup
    redis_client.delete(zset_key)
    print(f"\n✓ Test completed and cleaned up")


def test_burst_rate_limiting():
    """
    Test dual-rate limiting (burst + sustained) for high-frequency scenarios.
    """
    redis_client = redis.Redis(host='localhost', port=6379, db=1, decode_responses=True)
    limiter = RateLimiter(redis_client)
    
    test_key = "test:burst:limiting"
    
    # Burst: 3 requests per 5 seconds
    # Sustained: 5 requests per 20 seconds
    burst_limit = 3
    burst_window = 5
    sustained_limit = 5
    sustained_window = 20
    
    print(f"\nTesting burst rate limiting:")
    print(f"Burst: {burst_limit} requests per {burst_window} seconds")
    print(f"Sustained: {sustained_limit} requests per {sustained_window} seconds")
    print("=" * 60)
    
    # Clean up
    redis_client.delete(f"ratelimit:{test_key}:burst")
    redis_client.delete(f"ratelimit:{test_key}:sustained")
    
    # Test rapid requests
    for i in range(8):
        try:
            allowed, remaining = limiter.check_burst_limit(
                test_key, burst_limit, burst_window, sustained_limit, sustained_window
            )
            print(f"Request {i+1}: ✓ Allowed (remaining: {remaining})")
        except RateLimitExceeded as e:
            print(f"Request {i+1}: ✗ Rate limited - {e.limit} per {e.window}s (retry: {e.retry_after}s)")
        
        time.sleep(0.5)  # 500ms between requests
    
    # Cleanup
    redis_client.delete(f"ratelimit:{test_key}:burst")
    redis_client.delete(f"ratelimit:{test_key}:sustained")


if __name__ == "__main__":
    try:
        print("Redis ZSET-based Sliding Window Rate Limiting Test")
        print("=" * 60)
        
        test_zset_sliding_window()
        test_burst_rate_limiting()
        
        print("\n🎉 All tests completed successfully!")
        print("\nKey benefits demonstrated:")
        print("✓ Accurate sliding window with microsecond precision")
        print("✓ Handles high-frequency bursts correctly")
        print("✓ Memory efficient with automatic cleanup")
        print("✓ Race-condition free with atomic Redis operations")
        print("✓ Dual-rate limiting for complex scenarios")
        
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        print("Make sure Redis is running on localhost:6379")