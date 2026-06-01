"""
CAPTCHA Validation System

Supports multiple CAPTCHA providers (reCAPTCHA v2, v3, hCaptcha) with
progressive requirement logic and token replay prevention.

This module provides both the new multi-provider CAPTCHA system and
maintains backward compatibility with the existing image-based CAPTCHA.
"""

import requests
import time
import os
import random
from typing import Optional, Tuple, Dict, Any
from django.core.cache import cache
from django.conf import settings
from PIL import Image, ImageDraw, ImageFont

class CaptchaError(Exception):
    """Raised when CAPTCHA validation fails"""
    pass

class CaptchaManager:
    """
    Manager for CAPTCHA verification and metrics.
    """
    def __init__(self):
        self.enabled = self._get_bool('CAPTCHA_ENABLED', default=True)
        self.provider = os.getenv('CAPTCHA_PROVIDER', 'recaptcha_v2')
        self.secret_key = os.getenv('CAPTCHA_SECRET_KEY', '')
        self.score_threshold = float(os.getenv('CAPTCHA_SCORE_THRESHOLD', '0.5'))
        self.fail_open = self._get_bool('CAPTCHA_FAIL_OPEN', default=False)

    def _get_bool(self, key: str, default: bool = False) -> bool:
        value = os.getenv(key)
        if value is None: return default
        return value.lower() in ('true', 'yes', '1', 'on', 'enabled')

    def verify_recaptcha_v2(self, token: str, ip: Optional[str] = None) -> Dict[str, Any]:
        url = 'https://www.google.com/recaptcha/api/siteverify'
        data = {'secret': self.secret_key, 'response': token}
        if ip: data['remoteip'] = ip
        
        try:
            start_time = time.time()
            response = requests.post(url, data=data, timeout=5)
            result = response.json()
            success = result.get('success', False)
            self._update_metrics('recaptcha_v2', success, time.time() - start_time, result.get('error-codes'))
            return result
        except Exception as e:
            if self.fail_open: return {'success': True, 'error': str(e)}
            raise CaptchaError(f"reCAPTCHA v2 error: {str(e)}")

    def verify_recaptcha_v3(self, token: str, ip: Optional[str] = None) -> Dict[str, Any]:
        url = 'https://www.google.com/recaptcha/api/siteverify'
        data = {'secret': self.secret_key, 'response': token}
        if ip: data['remoteip'] = ip
        
        try:
            start_time = time.time()
            response = requests.post(url, data=data, timeout=5)
            result = response.json()
            score = result.get('score', 0.0)
            success = result.get('success', False) and score >= self.score_threshold
            self._update_metrics('recaptcha_v3', success, time.time() - start_time, result.get('error-codes'))
            return result
        except Exception as e:
            if self.fail_open: return {'success': True, 'score': 1.0}
            raise CaptchaError(f"reCAPTCHA v3 error: {str(e)}")

    def verify_hcaptcha(self, token: str, ip: Optional[str] = None) -> Dict[str, Any]:
        url = 'https://hcaptcha.com/siteverify'
        data = {'secret': self.secret_key, 'response': token}
        if ip: data['remoteip'] = ip
        
        try:
            start_time = time.time()
            response = requests.post(url, data=data, timeout=5)
            result = response.json()
            success = result.get('success', False)
            self._update_metrics('hcaptcha', success, time.time() - start_time, result.get('error-codes'))
            return result
        except Exception as e:
            if self.fail_open: return {'success': True, 'error': str(e)}
            raise CaptchaError(f"hCaptcha error: {str(e)}")

    def _update_metrics(self, provider: str, success: bool, response_time: float, error_codes: Any = None):
        try:
            from utils.views.captcha_admin import update_captcha_metrics
            reason = str(error_codes[0]) if error_codes and isinstance(error_codes, list) else None
            update_captcha_metrics(provider, success, response_time, reason)
        except: pass

class CaptchaValidator(CaptchaManager):
    """
    Backward compatible validator class.
    """
    def verify(self, token: str, ip: Optional[str] = None, endpoint: str = 'unknown') -> Tuple[bool, Optional[float]]:
        if self._is_token_used(token):
            raise CaptchaError("CAPTCHA token already used")
        
        if self.provider == 'recaptcha_v2':
            res = self.verify_recaptcha_v2(token, ip)
            valid = res.get('success', False)
            score = None
        elif self.provider == 'recaptcha_v3':
            res = self.verify_recaptcha_v3(token, ip)
            valid = res.get('success', False) and res.get('score', 0.0) >= self.score_threshold
            score = res.get('score')
        elif self.provider == 'hcaptcha':
            res = self.verify_hcaptcha(token, ip)
            valid = res.get('success', False)
            score = None
        else:
            raise CaptchaError(f"Unknown provider: {self.provider}")
            
        if valid: self._mark_token_used(token)
        return valid, score

    def _is_token_used(self, token: str) -> bool:
        return cache.get(f"captcha:used:{token}") is not None

    def _mark_token_used(self, token: str):
        cache.set(f"captcha:used:{token}", True, timeout=300)

    def is_required(self, request, endpoint: str) -> bool:
        if not self.enabled: return False
        
        # Bypass CAPTCHA for Noid requests
        from utils.throttling import is_noid_request
        if is_noid_request(request):
            return False
            
        if endpoint in ['register', 'password_reset']: return True
        if endpoint == 'login':
            ip = self._get_client_ip(request)
            return cache.get(f"captcha:failures:{ip}", 0) >= int(os.getenv('CAPTCHA_FAILURE_THRESHOLD', '3'))
        return False

    def record_failure(self, ip: str):
        key = f"captcha:failures:{ip}"
        failures = cache.get(key, 0)
        cache.set(key, failures + 1, timeout=86400)  # 24 hours

    def clear_failures(self, ip: str):
        cache.delete(f"captcha:failures:{ip}")

    def _get_client_ip(self, request) -> str:
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for: return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', 'unknown')

# Global instances
captcha_validator = CaptchaValidator()

def require_captcha(endpoint: str, always_required: bool = False):
    from functools import wraps
    from django.http import JsonResponse
    def decorator(view_func):
        @wraps(view_func)
        def wrapped_view(request, *args, **kwargs):
            if not captcha_validator.enabled: return view_func(request, *args, **kwargs)
            if not always_required and not captcha_validator.is_required(request, endpoint):
                return view_func(request, *args, **kwargs)
            token = request.POST.get('captcha_token') or (request.data.get('captcha_token') if hasattr(request, 'data') else None)
            if not token: token = request.GET.get('captcha_token')
            if not token: return JsonResponse({'error': 'captcha_required', 'data': 'CAPTCHA required'}, status=400)
            try:
                ip = captcha_validator._get_client_ip(request)
                valid, score = captcha_validator.verify(token, ip, endpoint)
                if not valid: return JsonResponse({'error': 'captcha_invalid', 'data': 'CAPTCHA failed'}, status=400)
                return view_func(request, *args, **kwargs)
            except CaptchaError as e:
                return JsonResponse({'error': 'captcha_error', 'data': str(e)}, status=400)
        return wrapped_view
    return decorator

# Legacy Image CAPTCHA class for backward compatibility
class Captcha(object):
    def __init__(self, request):
        self.django_request = request
        self.session_key = "_django_captcha_key"
        self.captcha_expires_time = "_django_captcha_expires_time"
        self.img_width = 90
        self.img_height = 30

    def _get_font_size(self, code):
        s1 = int(self.img_height * 0.8)
        s2 = int(self.img_width / len(code))
        return int(min((s1, s2)) + max((s1, s2)) * 0.05)

    def _set_answer(self, answer):
        self.django_request.session[self.session_key] = str(answer)
        self.django_request.session[self.captcha_expires_time] = time.time() + 60

    def _make_code(self):
        string = random.sample("abcdefghkmnpqrstuvwxyzABCDEFGHGKMNOPQRSTUVWXYZ23456789", 4)
        self._set_answer("".join(string))
        return string

    def get(self):
        background = (random.randrange(200, 255), random.randrange(200, 255), random.randrange(200, 255))
        code_color = (random.randrange(0, 50), random.randrange(0, 50), random.randrange(0, 50), 255)
        font_path = os.path.join(os.path.normpath(os.path.dirname(__file__)), "timesbi.ttf")
        image = Image.new("RGB", (self.img_width, self.img_height), background)
        code = self._make_code()
        font_size = self._get_font_size(code)
        draw = ImageDraw.Draw(image)
        x = random.randrange(int(font_size * 0.3), int(font_size * 0.5))
        for i in code:
            y = random.randrange(1, 7)
            font = ImageFont.truetype(font_path.replace("\\", "/"), font_size + random.randrange(-3, 7))
            draw.text((x, y), i, font=font, fill=code_color)
            x += font_size * random.randrange(6, 8) / 10
        self.django_request.session[self.session_key] = "".join(code)
        return image

    def check(self, code):
        _code = self.django_request.session.get(self.session_key) or ""
        if not _code: return False
        expires_time = self.django_request.session.get(self.captcha_expires_time) or 0
        del self.django_request.session[self.session_key]
        del self.django_request.session[self.captcha_expires_time]
        return _code.lower() == str(code).lower() and time.time() < expires_time
