#!/usr/bin/env python3
"""
Test script for judge server security features.

This script tests:
- HMAC request signing
- HMAC response verification  
- Timestamp validation
- HTTPS enforcement

Usage:
    python scripts/test_judge_server_security.py
"""

import os
import sys
import json
import time
import requests
import hashlib
from urllib.parse import urljoin

# Add the project root to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

def load_env_file(env_path='.env'):
    """Load environment variables from .env file."""
    if not os.path.exists(env_path):
        print(f"❌ Environment file not found: {env_path}")
        return False
    
    with open(env_path, 'r') as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                key, value = line.split('=', 1)
                os.environ[key] = value
    
    return True

def test_hmac_signing():
    """Test HMAC request signing functionality."""
    print("\n🔐 Testing HMAC Request Signing...")
    
    try:
        # Import HMAC utilities
        sys.path.insert(0, 'OnlineJudge/OnlineJudge/OnlineJudge')
        from utils.hmac_auth import sign_judge_request
        
        # Test signing a request
        method = "POST"
        path = "/judge"
        body = {"test": "data"}
        
        headers = sign_judge_request(method, path, body)
        
        if 'X-Signature' in headers and 'X-Timestamp' in headers:
            print("✅ HMAC request signing working")
            print(f"   Generated signature: {headers['X-Signature'][:20]}...")
            print(f"   Timestamp: {headers['X-Timestamp']}")
            return True
        else:
            print("❌ HMAC request signing failed - missing headers")
            return False
            
    except ImportError as e:
        print(f"❌ Failed to import HMAC utilities: {e}")
        return False
    except Exception as e:
        print(f"❌ HMAC request signing test failed: {e}")
        return False

def test_hmac_verification():
    """Test HMAC response verification functionality."""
    print("\n🔍 Testing HMAC Response Verification...")
    
    try:
        # Import HMAC utilities
        from utils.hmac_auth import verify_judge_response, hmac_auth
        
        # Create a test response
        response_body = '{"test": "response"}'
        timestamp = int(time.time())
        
        # Sign the response
        signature, timestamp = hmac_auth.sign_response(response_body, timestamp)
        
        # Verify the signature
        result = verify_judge_response(response_body, signature, str(timestamp))
        
        if result:
            print("✅ HMAC response verification working")
            return True
        else:
            print("❌ HMAC response verification failed")
            return False
            
    except Exception as e:
        print(f"❌ HMAC response verification test failed: {e}")
        return False

def test_timestamp_validation():
    """Test timestamp validation functionality."""
    print("\n⏰ Testing Timestamp Validation...")
    
    try:
        from utils.hmac_auth import verify_judge_response, hmac_auth
        
        # Test with current timestamp (should pass)
        response_body = '{"test": "response"}'
        current_timestamp = int(time.time())
        signature, timestamp = hmac_auth.sign_response(response_body, current_timestamp)
        
        result = verify_judge_response(response_body, signature, str(timestamp))
        if not result:
            print("❌ Current timestamp validation failed")
            return False
        
        # Test with old timestamp (should fail)
        old_timestamp = current_timestamp - 600  # 10 minutes ago
        old_signature, old_ts = hmac_auth.sign_response(response_body, old_timestamp)
        
        try:
            verify_judge_response(response_body, old_signature, str(old_ts))
            print("❌ Old timestamp validation should have failed but didn't")
            return False
        except Exception:
            print("✅ Timestamp validation working (correctly rejected old timestamp)")
            return True
            
    except Exception as e:
        print(f"❌ Timestamp validation test failed: {e}")
        return False

def test_https_enforcement():
    """Test HTTPS enforcement."""
    print("\n🔒 Testing HTTPS Enforcement...")
    
    judge_server_url = os.getenv('JUDGE_SERVER_URL', 'http://localhost:12358')
    https_enabled = os.getenv('JUDGE_SERVER_HTTPS_ENABLED', 'false').lower() == 'true'
    
    if https_enabled:
        if not judge_server_url.startswith('https://'):
            print("❌ HTTPS enabled but JUDGE_SERVER_URL doesn't use https://")
            return False
        
        print("✅ HTTPS enforcement configured")
        print(f"   Judge server URL: {judge_server_url}")
        
        # Test TLS configuration
        tls_cert_path = os.getenv('TLS_CERT_PATH')
        tls_key_path = os.getenv('TLS_KEY_PATH')
        
        if not tls_cert_path or not tls_key_path:
            print("❌ HTTPS enabled but TLS certificate paths not configured")
            return False
        
        print(f"   TLS certificate: {tls_cert_path}")
        print(f"   TLS private key: {tls_key_path}")
        
        # Check if certificate files exist
        if not os.path.exists(tls_cert_path):
            print(f"⚠️  TLS certificate file not found: {tls_cert_path}")
        
        if not os.path.exists(tls_key_path):
            print(f"⚠️  TLS private key file not found: {tls_key_path}")
        
        return True
    else:
        print("⚠️  HTTPS not enabled (OK for development)")
        print(f"   Judge server URL: {judge_server_url}")
        return True

def test_judge_server_connection():
    """Test connection to judge server."""
    print("\n🌐 Testing Judge Server Connection...")
    
    judge_server_url = os.getenv('JUDGE_SERVER_URL', 'http://localhost:12358')
    judge_server_token = os.getenv('JUDGE_SERVER_TOKEN')
    
    if not judge_server_token:
        print("❌ JUDGE_SERVER_TOKEN not configured")
        return False
    
    # Hash the token as expected by the judge server
    token_hash = hashlib.sha256(judge_server_token.encode("utf-8")).hexdigest()
    
    try:
        # Test ping endpoint
        ping_url = urljoin(judge_server_url, '/ping')
        headers = {'X-Judge-Server-Token': token_hash}
        
        print(f"   Connecting to: {ping_url}")
        
        # Configure SSL settings for HTTPS
        verify_ssl = True
        if judge_server_url.startswith('https://'):
            allow_self_signed = os.getenv('TLS_ALLOW_SELF_SIGNED', 'false').lower() == 'true'
            env = os.getenv('OJ_ENV', 'dev')
            
            if allow_self_signed and env == 'dev':
                verify_ssl = False
                print("   ⚠️  SSL verification disabled for development")
        
        response = requests.post(ping_url, headers=headers, timeout=10, verify=verify_ssl)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('err') is None:
                print("✅ Judge server connection successful")
                print(f"   Response: {result.get('data', {}).get('action', 'unknown')}")
                return True
            else:
                print(f"❌ Judge server returned error: {result.get('err')}")
                return False
        else:
            print(f"❌ Judge server returned status {response.status_code}")
            return False
            
    except requests.exceptions.SSLError as e:
        print(f"❌ SSL/TLS connection error: {e}")
        return False
    except requests.exceptions.ConnectionError as e:
        print(f"❌ Connection error: {e}")
        print("   Make sure the judge server is running")
        return False
    except Exception as e:
        print(f"❌ Judge server connection test failed: {e}")
        return False

def main():
    """Run all security tests."""
    print("🔒 Judge Server Security Test Suite")
    print("=" * 50)
    
    # Load environment variables
    if not load_env_file():
        print("❌ Failed to load environment variables")
        return False
    
    # Check required environment variables
    required_vars = ['JUDGE_SERVER_TOKEN', 'JUDGE_SERVER_HMAC_KEY']
    missing_vars = [var for var in required_vars if not os.getenv(var)]
    
    if missing_vars:
        print(f"❌ Missing required environment variables: {', '.join(missing_vars)}")
        return False
    
    # Run tests
    tests = [
        ("HMAC Request Signing", test_hmac_signing),
        ("HMAC Response Verification", test_hmac_verification),
        ("Timestamp Validation", test_timestamp_validation),
        ("HTTPS Enforcement", test_https_enforcement),
        ("Judge Server Connection", test_judge_server_connection),
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} test crashed: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 Test Results Summary:")
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"   {status} {test_name}")
        if result:
            passed += 1
    
    print(f"\n🎯 Overall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All security tests passed!")
        return True
    else:
        print("⚠️  Some security tests failed. Please review the configuration.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)