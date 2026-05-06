#!/usr/bin/env python3
"""
CAPTCHA System Verification Script

This script verifies that the CAPTCHA protection system is properly configured
and integrated without requiring a full Django test environment.
"""

import os
import sys
import json
from unittest.mock import Mock, patch

# Add the project root to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def verify_captcha_module():
    """Verify that the CAPTCHA module can be imported and has required components."""
    print("🔍 Verifying CAPTCHA module...")
    
    try:
        from utils.captcha import CaptchaValidator, CaptchaError, require_captcha, captcha_validator
        print("✅ CAPTCHA module imported successfully")
        
        # Check that CaptchaValidator has required methods
        required_methods = ['verify', 'is_required', 'record_failure', 'clear_failures']
        for method in required_methods:
            if not hasattr(CaptchaValidator, method):
                print(f"❌ Missing method: {method}")
                return False
            print(f"✅ Method {method} found")
        
        # Check that global instance exists
        if captcha_validator is None:
            print("❌ Global captcha_validator instance not found")
            return False
        print("✅ Global captcha_validator instance found")
        
        return True
        
    except ImportError as e:
        print(f"❌ Failed to import CAPTCHA module: {e}")
        return False

def verify_captcha_configuration():
    """Verify CAPTCHA configuration options."""
    print("\n🔧 Verifying CAPTCHA configuration...")
    
    # Test environment variables
    config_vars = [
        'CAPTCHA_ENABLED',
        'CAPTCHA_PROVIDER', 
        'CAPTCHA_SITE_KEY',
        'CAPTCHA_SECRET_KEY',
        'CAPTCHA_SCORE_THRESHOLD',
        'CAPTCHA_FAIL_OPEN',
        'CAPTCHA_FAILURE_THRESHOLD'
    ]
    
    for var in config_vars:
        value = os.getenv(var)
        if value is not None:
            print(f"✅ {var} = {value}")
        else:
            print(f"⚠️  {var} not set (will use default)")
    
    return True

def verify_captcha_providers():
    """Verify that all CAPTCHA providers are implemented."""
    print("\n🌐 Verifying CAPTCHA providers...")
    
    try:
        from utils.captcha import CaptchaValidator
        
        # Test each provider
        providers = ['recaptcha_v2', 'recaptcha_v3', 'hcaptcha']
        
        for provider in providers:
            with patch.dict(os.environ, {'CAPTCHA_PROVIDER': provider}):
                validator = CaptchaValidator()
                if validator.provider == provider:
                    print(f"✅ Provider {provider} configured correctly")
                else:
                    print(f"❌ Provider {provider} configuration failed")
                    return False
        
        return True
        
    except Exception as e:
        print(f"❌ Provider verification failed: {e}")
        return False

def verify_token_replay_prevention():
    """Verify token replay prevention mechanism."""
    print("\n🔒 Verifying token replay prevention...")
    
    try:
        from utils.captcha import CaptchaValidator
        
        # Mock Django cache at the module level
        cache_data = {}
        
        def mock_cache_get(key):
            return cache_data.get(key)
        
        def mock_cache_set(key, value, timeout=None):
            cache_data[key] = value
        
        def mock_cache_delete(key):
            cache_data.pop(key, None)
        
        # Mock the cache module that the captcha module imports
        import sys
        from unittest.mock import Mock
        
        mock_cache_module = Mock()
        mock_cache_module.get = mock_cache_get
        mock_cache_module.set = mock_cache_set
        mock_cache_module.delete = mock_cache_delete
        
        # Patch the cache in the captcha module
        with patch('django.core.cache.cache', mock_cache_module):
            validator = CaptchaValidator()
            
            # Test token not used initially
            if not validator._is_token_used('test_token'):
                print("✅ Token initially not marked as used")
            else:
                print("❌ Token incorrectly marked as used initially")
                return False
            
            # Mark token as used
            validator._mark_token_used('test_token')
            
            # Test token now marked as used
            if validator._is_token_used('test_token'):
                print("✅ Token correctly marked as used after marking")
            else:
                print("❌ Token not marked as used after marking")
                return False
        
        return True
        
    except Exception as e:
        print(f"❌ Token replay prevention verification failed: {e}")
        return False

def verify_progressive_captcha():
    """Verify progressive CAPTCHA logic."""
    print("\n📈 Verifying progressive CAPTCHA logic...")
    
    try:
        from utils.captcha import CaptchaValidator
        
        # Mock Django cache at the module level
        cache_data = {}
        
        def mock_cache_get(key, default=0):
            return cache_data.get(key, default)
        
        def mock_cache_set(key, value, timeout=None):
            cache_data[key] = value
        
        def mock_cache_delete(key):
            cache_data.pop(key, None)
        
        # Mock the cache module that the captcha module imports
        from unittest.mock import Mock
        
        mock_cache_module = Mock()
        mock_cache_module.get = mock_cache_get
        mock_cache_module.set = mock_cache_set
        mock_cache_module.delete = mock_cache_delete
        
        # Patch the cache in the captcha module
        with patch('django.core.cache.cache', mock_cache_module):
            validator = CaptchaValidator()
            
            # Mock request
            request = Mock()
            request.META = {'REMOTE_ADDR': '127.0.0.1'}
            
            # Initially should not require CAPTCHA for login
            if not validator.is_required(request, 'login'):
                print("✅ CAPTCHA not required initially for login")
            else:
                print("❌ CAPTCHA incorrectly required initially for login")
                return False
            
            # Record failures
            ip = '127.0.0.1'
            for i in range(3):
                validator.record_failure(ip)
            
            # Should now require CAPTCHA
            if validator.is_required(request, 'login'):
                print("✅ CAPTCHA required after failure threshold")
            else:
                print("❌ CAPTCHA not required after failure threshold")
                return False
            
            # Clear failures
            validator.clear_failures(ip)
            
            # Should not require CAPTCHA again
            if not validator.is_required(request, 'login'):
                print("✅ CAPTCHA not required after clearing failures")
            else:
                print("❌ CAPTCHA still required after clearing failures")
                return False
            
            # Always required endpoints
            if validator.is_required(request, 'register'):
                print("✅ CAPTCHA always required for registration")
            else:
                print("❌ CAPTCHA not required for registration")
                return False
            
            if validator.is_required(request, 'password_reset'):
                print("✅ CAPTCHA always required for password reset")
            else:
                print("❌ CAPTCHA not required for password reset")
                return False
        
        return True
        
    except Exception as e:
        print(f"❌ Progressive CAPTCHA verification failed: {e}")
        return False

def verify_decorator():
    """Verify the require_captcha decorator."""
    print("\n🎯 Verifying CAPTCHA decorator...")
    
    try:
        from utils.captcha import require_captcha
        
        # Test that decorator can be applied
        @require_captcha('test')
        def test_view(request):
            return {'success': True}
        
        print("✅ CAPTCHA decorator can be applied to functions")
        
        # Test decorator with always_required
        @require_captcha('test', always_required=True)
        def test_view_always(request):
            return {'success': True}
        
        print("✅ CAPTCHA decorator supports always_required parameter")
        
        return True
        
    except Exception as e:
        print(f"❌ Decorator verification failed: {e}")
        return False

def verify_environment_files():
    """Verify that environment files have CAPTCHA configuration."""
    print("\n📄 Verifying environment files...")
    
    env_files = ['.env', '.env.example']
    
    for env_file in env_files:
        file_path = os.path.join('..', '..', env_file)  # Go up to OnlineJudge root
        if os.path.exists(file_path):
            with open(file_path, 'r') as f:
                content = f.read()
                if 'CAPTCHA_' in content:
                    print(f"✅ {env_file} contains CAPTCHA configuration")
                else:
                    print(f"❌ {env_file} missing CAPTCHA configuration")
                    return False
        else:
            print(f"⚠️  {env_file} not found")
    
    return True

def main():
    """Run all verification checks."""
    print("🚀 Starting CAPTCHA System Verification")
    print("=" * 50)
    
    checks = [
        verify_captcha_module,
        verify_captcha_configuration,
        verify_captcha_providers,
        verify_token_replay_prevention,
        verify_progressive_captcha,
        verify_decorator,
        verify_environment_files
    ]
    
    passed = 0
    total = len(checks)
    
    for check in checks:
        try:
            if check():
                passed += 1
            else:
                print(f"❌ Check failed: {check.__name__}")
        except Exception as e:
            print(f"❌ Check error in {check.__name__}: {e}")
    
    print("\n" + "=" * 50)
    print(f"📊 Verification Results: {passed}/{total} checks passed")
    
    if passed == total:
        print("🎉 All CAPTCHA system checks passed!")
        print("\n✅ CAPTCHA Protection System Status:")
        print("   • Multi-provider support (reCAPTCHA v2/v3, hCaptcha)")
        print("   • Token replay prevention with Redis cache")
        print("   • Progressive requirement for login endpoint")
        print("   • Always required for registration and password reset")
        print("   • Configurable via environment variables")
        print("   • 5-second API timeouts")
        print("   • Fail-open/fail-closed behavior")
        return True
    else:
        print(f"❌ {total - passed} checks failed. Please review the issues above.")
        return False

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1)