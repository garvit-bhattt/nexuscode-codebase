"""
Integration tests for CAPTCHA protection system.

Tests all CAPTCHA providers, progressive requirements, token replay prevention,
and endpoint integration.
"""

import os
import json
from unittest.mock import patch, Mock
from django.test import TestCase, Client
from django.core.cache import cache
from django.contrib.auth import get_user_model
from django.urls import reverse

from utils.captcha import CaptchaValidator, CaptchaError, require_captcha
from account.models import UserProfile

User = get_user_model()


class CaptchaValidatorTest(TestCase):
    """Test the CaptchaValidator class functionality."""
    
    def setUp(self):
        self.validator = CaptchaValidator()
        cache.clear()
    
    def tearDown(self):
        cache.clear()
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v2',
        'CAPTCHA_SECRET_KEY': 'test_secret',
        'CAPTCHA_FAIL_OPEN': 'false'
    })
    def test_recaptcha_v2_success(self):
        """Test successful reCAPTCHA v2 verification."""
        with patch('requests.post') as mock_post:
            mock_response = Mock()
            mock_response.json.return_value = {'success': True}
            mock_post.return_value = mock_response
            
            validator = CaptchaValidator()
            is_valid, score = validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertTrue(is_valid)
            self.assertIsNone(score)
            mock_post.assert_called_once()
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v3',
        'CAPTCHA_SECRET_KEY': 'test_secret',
        'CAPTCHA_SCORE_THRESHOLD': '0.5',
        'CAPTCHA_FAIL_OPEN': 'false'
    })
    def test_recaptcha_v3_success(self):
        """Test successful reCAPTCHA v3 verification with score."""
        with patch('requests.post') as mock_post:
            mock_response = Mock()
            mock_response.json.return_value = {'success': True, 'score': 0.8}
            mock_post.return_value = mock_response
            
            validator = CaptchaValidator()
            is_valid, score = validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertTrue(is_valid)
            self.assertEqual(score, 0.8)
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v3',
        'CAPTCHA_SECRET_KEY': 'test_secret',
        'CAPTCHA_SCORE_THRESHOLD': '0.5',
        'CAPTCHA_FAIL_OPEN': 'false'
    })
    def test_recaptcha_v3_low_score(self):
        """Test reCAPTCHA v3 verification with low score."""
        with patch('requests.post') as mock_post:
            mock_response = Mock()
            mock_response.json.return_value = {'success': True, 'score': 0.3}
            mock_post.return_value = mock_response
            
            validator = CaptchaValidator()
            is_valid, score = validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertFalse(is_valid)
            self.assertEqual(score, 0.3)
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'hcaptcha',
        'CAPTCHA_SECRET_KEY': 'test_secret',
        'CAPTCHA_FAIL_OPEN': 'false'
    })
    def test_hcaptcha_success(self):
        """Test successful hCaptcha verification."""
        with patch('requests.post') as mock_post:
            mock_response = Mock()
            mock_response.json.return_value = {'success': True}
            mock_post.return_value = mock_response
            
            validator = CaptchaValidator()
            is_valid, score = validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertTrue(is_valid)
            self.assertIsNone(score)
    
    def test_token_replay_prevention(self):
        """Test that tokens cannot be reused."""
        with patch('requests.post') as mock_post:
            mock_response = Mock()
            mock_response.json.return_value = {'success': True}
            mock_post.return_value = mock_response
            
            # First verification should succeed
            is_valid, _ = self.validator.verify('test_token', '127.0.0.1', 'test')
            self.assertTrue(is_valid)
            
            # Second verification with same token should fail
            with self.assertRaises(CaptchaError) as cm:
                self.validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertIn('already been used', str(cm.exception))
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v2',
        'CAPTCHA_SECRET_KEY': 'test_secret',
        'CAPTCHA_FAIL_OPEN': 'true'
    })
    def test_fail_open_behavior(self):
        """Test fail-open behavior when service is unavailable."""
        with patch('requests.post', side_effect=Exception('Service unavailable')):
            validator = CaptchaValidator()
            is_valid, score = validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertTrue(is_valid)  # Should pass when fail_open=True
            self.assertIsNone(score)
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v2',
        'CAPTCHA_SECRET_KEY': 'test_secret',
        'CAPTCHA_FAIL_OPEN': 'false'
    })
    def test_fail_closed_behavior(self):
        """Test fail-closed behavior when service is unavailable."""
        with patch('requests.post', side_effect=Exception('Service unavailable')):
            validator = CaptchaValidator()
            
            with self.assertRaises(CaptchaError) as cm:
                validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertIn('service error', str(cm.exception))
    
    def test_progressive_requirement_logic(self):
        """Test progressive CAPTCHA requirement for login."""
        # Mock request object
        request = Mock()
        request.META = {'REMOTE_ADDR': '127.0.0.1'}
        
        # Initially, CAPTCHA should not be required
        self.assertFalse(self.validator.is_required(request, 'login'))
        
        # After recording failures, CAPTCHA should be required
        ip = '127.0.0.1'
        for i in range(3):
            self.validator.record_failure(ip)
        
        self.assertTrue(self.validator.is_required(request, 'login'))
        
        # After clearing failures, CAPTCHA should not be required
        self.validator.clear_failures(ip)
        self.assertFalse(self.validator.is_required(request, 'login'))
    
    def test_always_required_endpoints(self):
        """Test that registration and password reset always require CAPTCHA."""
        request = Mock()
        request.META = {'REMOTE_ADDR': '127.0.0.1'}
        
        self.assertTrue(self.validator.is_required(request, 'register'))
        self.assertTrue(self.validator.is_required(request, 'password_reset'))
    
    @patch.dict(os.environ, {'CAPTCHA_ENABLED': 'false'})
    def test_disabled_captcha(self):
        """Test that CAPTCHA is not required when disabled."""
        validator = CaptchaValidator()
        request = Mock()
        request.META = {'REMOTE_ADDR': '127.0.0.1'}
        
        self.assertFalse(validator.is_required(request, 'register'))
        self.assertFalse(validator.is_required(request, 'login'))
        self.assertFalse(validator.is_required(request, 'password_reset'))


class CaptchaEndpointIntegrationTest(TestCase):
    """Test CAPTCHA integration with authentication endpoints."""
    
    def setUp(self):
        self.client = Client()
        cache.clear()
        
        # Create test user
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123'
        )
        UserProfile.objects.get_or_create(user=self.user)
    
    def tearDown(self):
        cache.clear()
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v2',
        'CAPTCHA_SECRET_KEY': 'test_secret'
    })
    def test_registration_captcha_required(self):
        """Test that registration requires CAPTCHA."""
        with patch('utils.captcha.captcha_validator.verify') as mock_verify:
            mock_verify.return_value = (True, None)
            
            response = self.client.post('/api/register/', {
                'username': 'newuser',
                'email': 'new@example.com',
                'password': 'newpass123',
                'captcha_token': 'valid_token'
            }, content_type='application/json')
            
            # Should succeed with valid CAPTCHA
            self.assertEqual(response.status_code, 200)
            mock_verify.assert_called_once()
    
    def test_registration_without_captcha_fails(self):
        """Test that registration fails without CAPTCHA token."""
        response = self.client.post('/api/register/', {
            'username': 'newuser',
            'email': 'new@example.com',
            'password': 'newpass123'
        }, content_type='application/json')
        
        # Should fail without CAPTCHA token
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.content)
        self.assertIn('captcha', data.get('data', '').lower())
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v2',
        'CAPTCHA_SECRET_KEY': 'test_secret',
        'CAPTCHA_FAILURE_THRESHOLD': '3'
    })
    def test_progressive_login_captcha(self):
        """Test progressive CAPTCHA requirement for login."""
        # First few login attempts should not require CAPTCHA
        for i in range(2):
            response = self.client.post('/api/login/', {
                'username': 'testuser',
                'password': 'wrongpass'
            }, content_type='application/json')
            self.assertEqual(response.status_code, 400)
        
        # After threshold, CAPTCHA should be required
        response = self.client.post('/api/login/', {
            'username': 'testuser',
            'password': 'wrongpass'
        }, content_type='application/json')
        
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.content)
        self.assertIn('captcha', data.get('data', '').lower())
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v2',
        'CAPTCHA_SECRET_KEY': 'test_secret'
    })
    def test_password_reset_captcha_required(self):
        """Test that password reset requires CAPTCHA."""
        with patch('utils.captcha.captcha_validator.verify') as mock_verify:
            mock_verify.return_value = (True, None)
            
            response = self.client.post('/api/apply_reset_password/', {
                'email': 'test@example.com',
                'captcha_token': 'valid_token'
            }, content_type='application/json')
            
            # Should succeed with valid CAPTCHA
            self.assertEqual(response.status_code, 200)
            mock_verify.assert_called_once()
    
    def test_password_reset_without_captcha_fails(self):
        """Test that password reset fails without CAPTCHA token."""
        response = self.client.post('/api/apply_reset_password/', {
            'email': 'test@example.com'
        }, content_type='application/json')
        
        # Should fail without CAPTCHA token
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.content)
        self.assertIn('captcha', data.get('data', '').lower())


class CaptchaDecoratorTest(TestCase):
    """Test the require_captcha decorator."""
    
    def setUp(self):
        cache.clear()
    
    def tearDown(self):
        cache.clear()
    
    def test_decorator_with_valid_captcha(self):
        """Test decorator allows request with valid CAPTCHA."""
        @require_captcha('test', always_required=True)
        def test_view(request):
            from django.http import JsonResponse
            return JsonResponse({'success': True})
        
        # Mock request with CAPTCHA token
        request = Mock()
        request.method = 'POST'
        request.POST = {'captcha_token': 'valid_token'}
        request.META = {'REMOTE_ADDR': '127.0.0.1'}
        
        with patch('utils.captcha.captcha_validator.verify') as mock_verify:
            mock_verify.return_value = (True, None)
            
            response = test_view(request)
            self.assertEqual(response.status_code, 200)
    
    def test_decorator_without_captcha_fails(self):
        """Test decorator blocks request without CAPTCHA token."""
        @require_captcha('test', always_required=True)
        def test_view(request):
            from django.http import JsonResponse
            return JsonResponse({'success': True})
        
        # Mock request without CAPTCHA token
        request = Mock()
        request.method = 'POST'
        request.POST = {}
        request.META = {'REMOTE_ADDR': '127.0.0.1'}
        
        response = test_view(request)
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.content)
        self.assertEqual(data['error'], 'captcha_required')
    
    @patch.dict(os.environ, {'CAPTCHA_ENABLED': 'false'})
    def test_decorator_disabled_captcha(self):
        """Test decorator allows request when CAPTCHA is disabled."""
        @require_captcha('test', always_required=True)
        def test_view(request):
            from django.http import JsonResponse
            return JsonResponse({'success': True})
        
        request = Mock()
        request.method = 'POST'
        request.POST = {}
        request.META = {'REMOTE_ADDR': '127.0.0.1'}
        
        response = test_view(request)
        self.assertEqual(response.status_code, 200)


class CaptchaTimeoutTest(TestCase):
    """Test CAPTCHA API timeout handling."""
    
    @patch.dict(os.environ, {
        'CAPTCHA_ENABLED': 'true',
        'CAPTCHA_PROVIDER': 'recaptcha_v2',
        'CAPTCHA_SECRET_KEY': 'test_secret',
        'CAPTCHA_FAIL_OPEN': 'false'
    })
    def test_api_timeout(self):
        """Test that API calls timeout after 5 seconds."""
        import requests
        
        with patch('requests.post') as mock_post:
            # Simulate timeout
            mock_post.side_effect = requests.Timeout('Request timed out')
            
            validator = CaptchaValidator()
            
            with self.assertRaises(CaptchaError) as cm:
                validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertIn('service error', str(cm.exception))
            
            # Verify timeout parameter was passed
            mock_post.assert_called_once()
            args, kwargs = mock_post.call_args
            self.assertEqual(kwargs.get('timeout'), 5)


class CaptchaProviderSwitchingTest(TestCase):
    """Test switching between CAPTCHA providers."""
    
    def test_provider_switching(self):
        """Test that provider can be switched via environment variable."""
        # Test reCAPTCHA v2
        with patch.dict(os.environ, {'CAPTCHA_PROVIDER': 'recaptcha_v2'}):
            validator = CaptchaValidator()
            self.assertEqual(validator.provider, 'recaptcha_v2')
        
        # Test reCAPTCHA v3
        with patch.dict(os.environ, {'CAPTCHA_PROVIDER': 'recaptcha_v3'}):
            validator = CaptchaValidator()
            self.assertEqual(validator.provider, 'recaptcha_v3')
        
        # Test hCaptcha
        with patch.dict(os.environ, {'CAPTCHA_PROVIDER': 'hcaptcha'}):
            validator = CaptchaValidator()
            self.assertEqual(validator.provider, 'hcaptcha')
    
    def test_unknown_provider_error(self):
        """Test error handling for unknown provider."""
        with patch.dict(os.environ, {'CAPTCHA_PROVIDER': 'unknown_provider'}):
            validator = CaptchaValidator()
            
            with self.assertRaises(CaptchaError) as cm:
                validator.verify('test_token', '127.0.0.1', 'test')
            
            self.assertIn('Unknown CAPTCHA provider', str(cm.exception))