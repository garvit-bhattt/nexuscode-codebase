"""
Security Logging System

Provides structured logging for security events with sanitization and correlation IDs.
"""

import logging
import json
import uuid
from datetime import datetime
from typing import Optional, Dict, Any

# Configure security logger
security_log_handler = logging.StreamHandler()
security_log_formatter = logging.Formatter(
    '%(asctime)s [%(levelname)s] [%(correlation_id)s] %(message)s'
)
security_log_handler.setFormatter(security_log_formatter)

security_logger_instance = logging.getLogger('security')
security_logger_instance.addHandler(security_log_handler)
security_logger_instance.setLevel(logging.INFO)


class SecurityLogger:
    """
    Structured security event logger with sanitization.
    
    Provides comprehensive logging for all security events including:
    - Authentication failures
    - Rate limit violations
    - CAPTCHA failures
    - Judge server communication failures
    - Configuration validation failures
    - Admin actions
    """
    
    def __init__(self):
        self.logger = security_logger_instance
    
    def _get_correlation_id(self, request=None) -> str:
        """Get or generate correlation ID for request tracing."""
        if request and hasattr(request, 'correlation_id'):
            return request.correlation_id
        return str(uuid.uuid4())
    
    def _get_client_ip(self, request) -> str:
        """Get client IP address from request."""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', 'unknown')
    
    def _sanitize(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Remove sensitive data from log entries."""
        sensitive_keys = ['password', 'token', 'secret', 'api_key', 'captcha', 'code']
        sanitized = {}
        for key, value in data.items():
            if any(sensitive in key.lower() for sensitive in sensitive_keys):
                sanitized[key] = '***REDACTED***'
            elif isinstance(value, dict):
                sanitized[key] = self._sanitize(value)
            else:
                sanitized[key] = value
        return sanitized
    
    def _log_event(self, level: str, event: Dict[str, Any]):
        """Log a security event with proper formatting."""
        # Ensure timestamp is present
        if 'timestamp' not in event:
            event['timestamp'] = datetime.utcnow().isoformat()
        
        # Sanitize the event
        sanitized_event = self._sanitize(event)
        
        # Log with appropriate level
        log_method = getattr(self.logger, level.lower(), self.logger.info)
        log_method(json.dumps(sanitized_event), extra={'correlation_id': event.get('correlation_id', 'N/A')})
    
    # =============================================================================
    # Authentication Logging
    # =============================================================================
    
    def log_auth_failure(self, request, reason: str, username: Optional[str] = None, 
                        additional_data: Optional[Dict] = None):
        """
        Log authentication failure.
        
        Args:
            request: Django request object
            reason: Failure reason (e.g., 'invalid_credentials', 'account_disabled')
            username: Username that failed authentication
            additional_data: Additional context data
        """
        event = {
            'event_type': 'auth_failure',
            'correlation_id': self._get_correlation_id(request),
            'reason': reason,
            'username': username,
            'ip': self._get_client_ip(request),
            'user_agent': request.META.get('HTTP_USER_AGENT', 'unknown'),
            'timestamp': datetime.utcnow().isoformat()
        }
        
        if additional_data:
            event['additional_data'] = additional_data
        
        self._log_event('warning', event)
    
    def log_login_success(self, request, username: str, tfa_used: bool = False):
        """
        Log successful login.
        
        Args:
            request: Django request object
            username: Username that logged in
            tfa_used: Whether two-factor authentication was used
        """
        event = {
            'event_type': 'login_success',
            'correlation_id': self._get_correlation_id(request),
            'username': username,
            'tfa_used': tfa_used,
            'ip': self._get_client_ip(request),
            'user_agent': request.META.get('HTTP_USER_AGENT', 'unknown'),
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('info', event)
    
    def log_registration_failure(self, request, reason: str, username: Optional[str] = None,
                                 email: Optional[str] = None):
        """
        Log registration failure.
        
        Args:
            request: Django request object
            reason: Failure reason
            username: Attempted username
            email: Attempted email
        """
        event = {
            'event_type': 'registration_failure',
            'correlation_id': self._get_correlation_id(request),
            'reason': reason,
            'username': username,
            'email': email,
            'ip': self._get_client_ip(request),
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('warning', event)
    
    def log_password_reset_request(self, request, email: str, success: bool):
        """
        Log password reset request.
        
        Args:
            request: Django request object
            email: Email address for password reset
            success: Whether the request was successful
        """
        event = {
            'event_type': 'password_reset_request',
            'correlation_id': self._get_correlation_id(request),
            'email': email,
            'success': success,
            'ip': self._get_client_ip(request),
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('info', event)
    
    # =============================================================================
    # Rate Limiting Logging
    # =============================================================================
    
    def log_rate_limit_violation(self, request, endpoint: str, key_type: str, 
                                 limit: int, window: int, violation_count: int = 1):
        """
        Log rate limit violation.
        
        Args:
            request: Django request object
            endpoint: Endpoint that was rate limited
            key_type: Type of rate limit key (ip, user, ip_user, etc.)
            limit: Rate limit value
            window: Rate limit window in seconds
            violation_count: Number of violations (for exponential backoff tracking)
        """
        event = {
            'event_type': 'rate_limit_violation',
            'correlation_id': self._get_correlation_id(request),
            'endpoint': endpoint,
            'key_type': key_type,
            'limit': limit,
            'window': window,
            'violation_count': violation_count,
            'ip': self._get_client_ip(request),
            'user_id': request.user.id if request.user.is_authenticated else None,
            'username': request.user.username if request.user.is_authenticated else None,
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('warning', event)
    
    def log_rate_limit_backoff(self, request, key: str, backoff_duration: int):
        """
        Log exponential backoff activation.
        
        Args:
            request: Django request object
            key: Rate limit key
            backoff_duration: Backoff duration in seconds
        """
        event = {
            'event_type': 'rate_limit_backoff',
            'correlation_id': self._get_correlation_id(request),
            'key': key,
            'backoff_duration': backoff_duration,
            'ip': self._get_client_ip(request),
            'user_id': request.user.id if request.user.is_authenticated else None,
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('warning', event)
    
    # =============================================================================
    # CAPTCHA Logging
    # =============================================================================
    
    def log_captcha_failure(self, request, endpoint: str, reason: str, provider: str = 'unknown'):
        """
        Log CAPTCHA validation failure.
        
        Args:
            request: Django request object
            endpoint: Endpoint where CAPTCHA failed
            reason: Failure reason (invalid_token, replay, timeout, etc.)
            provider: CAPTCHA provider (recaptcha_v2, recaptcha_v3, hcaptcha)
        """
        event = {
            'event_type': 'captcha_failure',
            'correlation_id': self._get_correlation_id(request),
            'endpoint': endpoint,
            'reason': reason,
            'provider': provider,
            'ip': self._get_client_ip(request),
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('warning', event)
    
    def log_captcha_success(self, request, endpoint: str, provider: str, score: Optional[float] = None):
        """
        Log successful CAPTCHA validation.
        
        Args:
            request: Django request object
            endpoint: Endpoint where CAPTCHA succeeded
            provider: CAPTCHA provider
            score: reCAPTCHA v3 score (if applicable)
        """
        event = {
            'event_type': 'captcha_success',
            'correlation_id': self._get_correlation_id(request),
            'endpoint': endpoint,
            'provider': provider,
            'score': score,
            'ip': self._get_client_ip(request),
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('info', event)
    
    # =============================================================================
    # Judge Server Communication Logging
    # =============================================================================
    
    def log_judge_auth_failure(self, reason: str, ip: Optional[str] = None, 
                               additional_data: Optional[Dict] = None):
        """
        Log judge server authentication failure.
        
        Args:
            reason: Failure reason (signature_mismatch, timestamp_expired, etc.)
            ip: Client IP address
            additional_data: Additional context data
        """
        event = {
            'event_type': 'judge_auth_failure',
            'correlation_id': str(uuid.uuid4()),
            'reason': reason,
            'ip': ip or 'unknown',
            'timestamp': datetime.utcnow().isoformat()
        }
        
        if additional_data:
            event['additional_data'] = additional_data
        
        self._log_event('error', event)
    
    def log_judge_communication_error(self, error_type: str, error_message: str, 
                                     submission_id: Optional[int] = None):
        """
        Log judge server communication error.
        
        Args:
            error_type: Type of error (network_error, timeout, invalid_response, etc.)
            error_message: Error message
            submission_id: Submission ID (if applicable)
        """
        event = {
            'event_type': 'judge_communication_error',
            'correlation_id': str(uuid.uuid4()),
            'error_type': error_type,
            'error_message': error_message,
            'submission_id': submission_id,
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('error', event)
    
    # =============================================================================
    # Configuration Validation Logging
    # =============================================================================
    
    def log_config_validation_failure(self, validation_type: str, errors: list):
        """
        Log configuration validation failure.
        
        Args:
            validation_type: Type of validation (secrets, security_settings, production_settings)
            errors: List of validation error messages
        """
        event = {
            'event_type': 'config_validation_failure',
            'correlation_id': str(uuid.uuid4()),
            'validation_type': validation_type,
            'errors': errors,
            'timestamp': datetime.utcnow().isoformat()
        }
        
        self._log_event('critical', event)
    
    def log_startup_validation(self, success: bool, errors: Optional[list] = None):
        """
        Log application startup validation.
        
        Args:
            success: Whether validation passed
            errors: List of validation errors (if failed)
        """
        event = {
            'event_type': 'startup_validation',
            'correlation_id': str(uuid.uuid4()),
            'success': success,
            'errors': errors or [],
            'timestamp': datetime.utcnow().isoformat()
        }
        
        level = 'info' if success else 'critical'
        self._log_event(level, event)
    
    # =============================================================================
    # Admin Action Logging
    # =============================================================================
    
    def log_admin_action(self, request, action: str, target_type: str, 
                        target_id: Optional[int] = None, additional_data: Optional[Dict] = None):
        """
        Log administrative action.
        
        Args:
            request: Django request object
            action: Action performed (rate_limit_reset, ip_whitelist_add, etc.)
            target_type: Type of target (user, ip, rate_limit, etc.)
            target_id: ID of target (if applicable)
            additional_data: Additional context data
        """
        event = {
            'event_type': 'admin_action',
            'correlation_id': self._get_correlation_id(request),
            'action': action,
            'target_type': target_type,
            'target_id': target_id,
            'admin_user_id': request.user.id if request.user.is_authenticated else None,
            'admin_username': request.user.username if request.user.is_authenticated else None,
            'ip': self._get_client_ip(request),
            'timestamp': datetime.utcnow().isoformat()
        }
        
        if additional_data:
            event['additional_data'] = additional_data
        
        self._log_event('info', event)
    
    # =============================================================================
    # General Security Event Logging
    # =============================================================================
    
    def log_security_event(self, event_type: str, level: str = 'info', 
                          request=None, **kwargs):
        """
        Log a general security event.
        
        Args:
            event_type: Type of security event
            level: Log level (info, warning, error, critical)
            request: Django request object (optional)
            **kwargs: Additional event data
        """
        event = {
            'event_type': event_type,
            'correlation_id': self._get_correlation_id(request) if request else str(uuid.uuid4()),
            'timestamp': datetime.utcnow().isoformat()
        }
        
        if request:
            event['ip'] = self._get_client_ip(request)
            if request.user.is_authenticated:
                event['user_id'] = request.user.id
                event['username'] = request.user.username
        
        event.update(kwargs)
        
        self._log_event(level, event)


# Global instance
security_logger = SecurityLogger()
