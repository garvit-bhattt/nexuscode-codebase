"""
Security Configuration Validation

Validates all security-critical settings before application startup.
Prevents deployment with insecure configurations.
"""

import os
from typing import List, Dict, Tuple
from django.conf import settings


class ValidationError:
    """Represents a validation error with severity level."""
    
    CRITICAL = 'CRITICAL'
    WARNING = 'WARNING'
    
    def __init__(self, level: str, setting: str, message: str, recommendation: str = None):
        """
        Initialize validation error.
        
        Args:
            level: Error severity (CRITICAL or WARNING)
            setting: Setting name that failed validation
            message: Error message
            recommendation: Recommended fix
        """
        self.level = level
        self.setting = setting
        self.message = message
        self.recommendation = recommendation
    
    def __str__(self):
        result = f"[{self.level}] {self.setting}: {self.message}"
        if self.recommendation:
            result += f"\n  → Recommendation: {self.recommendation}"
        return result


class SecurityValidator:
    """
    Validates security configuration settings.
    
    Checks all security-critical settings and collects errors before
    reporting. Supports both critical errors (prevent startup) and
    warnings (log but allow startup).
    """
    
    def __init__(self):
        """Initialize validator."""
        self.errors: List[ValidationError] = []
        self.warnings: List[ValidationError] = []
        self.is_production = self._detect_environment()
    
    def _detect_environment(self) -> bool:
        """
        Detect if running in production environment.
        
        Returns:
            True if production, False otherwise
        """
        env = os.getenv('OJ_ENV', 'dev').lower()
        return env in ['production', 'prod']
    
    def _add_error(self, setting: str, message: str, recommendation: str = None):
        """Add critical error."""
        error = ValidationError(ValidationError.CRITICAL, setting, message, recommendation)
        self.errors.append(error)
    
    def _add_warning(self, setting: str, message: str, recommendation: str = None):
        """Add warning."""
        warning = ValidationError(ValidationError.WARNING, setting, message, recommendation)
        self.warnings.append(warning)
    
    # =========================================================================
    # Validation Methods
    # =========================================================================
    
    def validate_debug_mode(self):
        """
        Validate DEBUG mode setting.
        
        In production, DEBUG must be False to prevent information disclosure.
        """
        if self.is_production:
            if getattr(settings, 'DEBUG', False):
                self._add_error(
                    'DEBUG',
                    'DEBUG mode is enabled in production environment',
                    'Set DEBUG=False in production settings'
                )
        else:
            if getattr(settings, 'DEBUG', False):
                self._add_warning(
                    'DEBUG',
                    'DEBUG mode is enabled in development',
                    'Ensure DEBUG=False before deploying to production'
                )
    
    def validate_secret_key(self):
        """
        Validate SECRET_KEY setting.
        
        SECRET_KEY must be set and sufficiently long.
        """
        secret_key = getattr(settings, 'SECRET_KEY', '')
        
        if not secret_key:
            self._add_error(
                'SECRET_KEY',
                'SECRET_KEY is not set',
                'Generate a secure SECRET_KEY using scripts/generate_secrets.py'
            )
        elif len(secret_key) < 32:
            self._add_error(
                'SECRET_KEY',
                f'SECRET_KEY is too short ({len(secret_key)} chars, minimum 50)',
                'Generate a longer SECRET_KEY using scripts/generate_secrets.py'
            )
        elif secret_key == 'django-insecure-' or 'insecure' in secret_key.lower():
            self._add_error(
                'SECRET_KEY',
                'SECRET_KEY appears to be a default/insecure value',
                'Generate a secure SECRET_KEY using scripts/generate_secrets.py'
            )
    
    def validate_https_enforcement(self):
        """
        Validate HTTPS enforcement settings.
        
        In production, HTTPS must be enforced for all connections.
        """
        if self.is_production:
            # Check SECURE_SSL_REDIRECT
            # When SECURE_PROXY_SSL_HEADER is set, a reverse proxy (nginx/cloudflare)
            # handles SSL termination, so SECURE_SSL_REDIRECT=False is correct.
            has_proxy_ssl = getattr(settings, 'SECURE_PROXY_SSL_HEADER', None) is not None
            if not getattr(settings, 'SECURE_SSL_REDIRECT', False) and not has_proxy_ssl:
                self._add_error(
                    'SECURE_SSL_REDIRECT',
                    'HTTPS redirect is not enabled and no SSL proxy header is configured',
                    'Set SECURE_SSL_REDIRECT=True or configure SECURE_PROXY_SSL_HEADER for reverse proxy'
                )
            
            # Check SESSION_COOKIE_SECURE
            if not getattr(settings, 'SESSION_COOKIE_SECURE', False):
                self._add_error(
                    'SESSION_COOKIE_SECURE',
                    'Session cookies are not marked as secure in production',
                    'Set SESSION_COOKIE_SECURE=True in production settings'
                )
            
            # Check CSRF_COOKIE_SECURE
            if not getattr(settings, 'CSRF_COOKIE_SECURE', False):
                self._add_error(
                    'CSRF_COOKIE_SECURE',
                    'CSRF cookies are not marked as secure in production',
                    'Set CSRF_COOKIE_SECURE=True in production settings'
                )
    
    def validate_cookie_security(self):
        """
        Validate cookie security settings.
        
        Cookies must be properly secured to prevent XSS and session hijacking.
        """
        # Check SESSION_COOKIE_HTTPONLY
        if not getattr(settings, 'SESSION_COOKIE_HTTPONLY', True):
            self._add_error(
                'SESSION_COOKIE_HTTPONLY',
                'Session cookies are accessible via JavaScript',
                'Set SESSION_COOKIE_HTTPONLY=True to prevent XSS attacks'
            )
        
        # Check CSRF_COOKIE_HTTPONLY
        csrf_httponly = getattr(settings, 'CSRF_COOKIE_HTTPONLY', False)
        if not csrf_httponly:
            self._add_warning(
                'CSRF_COOKIE_HTTPONLY',
                'CSRF cookies are accessible via JavaScript',
                'Consider setting CSRF_COOKIE_HTTPONLY=True for additional security'
            )
        
        # Check SESSION_COOKIE_SAMESITE
        samesite = getattr(settings, 'SESSION_COOKIE_SAMESITE', None)
        if samesite not in ['Lax', 'Strict']:
            self._add_warning(
                'SESSION_COOKIE_SAMESITE',
                f'SESSION_COOKIE_SAMESITE is set to {samesite}',
                'Set SESSION_COOKIE_SAMESITE to "Lax" or "Strict" for CSRF protection'
            )
    
    def validate_cors_settings(self):
        """
        Validate CORS settings.
        
        In production, CORS must not allow all origins.
        """
        if self.is_production:
            # Check CORS_ALLOW_ALL_ORIGINS
            if getattr(settings, 'CORS_ALLOW_ALL_ORIGINS', False):
                self._add_error(
                    'CORS_ALLOW_ALL_ORIGINS',
                    'CORS is configured to allow all origins in production',
                    'Set CORS_ALLOW_ALL_ORIGINS=False and whitelist specific origins'
                )
            
            # Check CORS_ORIGIN_ALLOW_ALL (deprecated but still used)
            if getattr(settings, 'CORS_ORIGIN_ALLOW_ALL', False):
                self._add_error(
                    'CORS_ORIGIN_ALLOW_ALL',
                    'CORS is configured to allow all origins in production',
                    'Set CORS_ORIGIN_ALLOW_ALL=False and whitelist specific origins'
                )
            
            # Check if specific origins are whitelisted
            allowed_origins = getattr(settings, 'CORS_ALLOWED_ORIGINS', [])
            if not allowed_origins:
                self._add_warning(
                    'CORS_ALLOWED_ORIGINS',
                    'No specific CORS origins are whitelisted',
                    'Configure CORS_ALLOWED_ORIGINS with your frontend domains'
                )
    
    def validate_csrf_protection(self):
        """
        Validate CSRF protection settings.
        
        CSRF middleware must be enabled and properly configured.
        """
        middleware = getattr(settings, 'MIDDLEWARE', [])
        
        # Check if CSRF middleware is enabled
        csrf_middleware = 'django.middleware.csrf.CsrfViewMiddleware'
        if csrf_middleware not in middleware:
            self._add_error(
                'MIDDLEWARE',
                'CSRF middleware is not enabled',
                f'Add {csrf_middleware} to MIDDLEWARE setting'
            )
        
        # Check CSRF_COOKIE_SECURE in production
        if self.is_production:
            if not getattr(settings, 'CSRF_COOKIE_SECURE', False):
                self._add_error(
                    'CSRF_COOKIE_SECURE',
                    'CSRF cookies are not marked as secure in production',
                    'Set CSRF_COOKIE_SECURE=True in production settings'
                )
    
    def validate_allowed_hosts(self):
        """
        Validate ALLOWED_HOSTS setting.
        
        In production, ALLOWED_HOSTS must be properly configured.
        """
        allowed_hosts = getattr(settings, 'ALLOWED_HOSTS', [])
        
        if self.is_production:
            if not allowed_hosts or allowed_hosts == ['*']:
                self._add_error(
                    'ALLOWED_HOSTS',
                    'ALLOWED_HOSTS is not properly configured in production',
                    'Set ALLOWED_HOSTS to your specific domain names'
                )
            elif '*' in allowed_hosts:
                self._add_warning(
                    'ALLOWED_HOSTS',
                    'ALLOWED_HOSTS contains wildcard (*) in production',
                    'Remove wildcard and specify exact domain names'
                )
    
    def validate_security_headers(self):
        """
        Validate security header settings.
        
        Security headers help prevent common attacks.
        """
        # Check X-Frame-Options
        if not getattr(settings, 'X_FRAME_OPTIONS', None):
            self._add_warning(
                'X_FRAME_OPTIONS',
                'X-Frame-Options header is not configured',
                'Set X_FRAME_OPTIONS="DENY" or "SAMEORIGIN" to prevent clickjacking'
            )
        
        # Check SECURE_BROWSER_XSS_FILTER
        if not getattr(settings, 'SECURE_BROWSER_XSS_FILTER', False):
            self._add_warning(
                'SECURE_BROWSER_XSS_FILTER',
                'XSS filter is not enabled',
                'Set SECURE_BROWSER_XSS_FILTER=True'
            )
        
        # Check SECURE_CONTENT_TYPE_NOSNIFF
        if not getattr(settings, 'SECURE_CONTENT_TYPE_NOSNIFF', False):
            self._add_warning(
                'SECURE_CONTENT_TYPE_NOSNIFF',
                'Content type sniffing protection is not enabled',
                'Set SECURE_CONTENT_TYPE_NOSNIFF=True'
            )
    
    def validate_database_security(self):
        """
        Validate database security settings.
        
        Database credentials must not be hardcoded.
        """
        databases = getattr(settings, 'DATABASES', {})
        default_db = databases.get('default', {})
        
        # Check if password is set
        password = default_db.get('PASSWORD', '')
        if not password:
            self._add_warning(
                'DATABASES.default.PASSWORD',
                'Database password is not set',
                'Set database password via environment variable'
            )
        elif password in ['password', '123456', 'admin', 'root']:
            self._add_error(
                'DATABASES.default.PASSWORD',
                'Database password appears to be a weak/default value',
                'Use a strong password generated by scripts/generate_secrets.py'
            )
    
    def validate_rate_limiting(self):
        """
        Validate rate limiting configuration.
        
        Rate limiting must be properly configured.
        """
        middleware = getattr(settings, 'MIDDLEWARE', [])
        
        # Check if rate limiting middleware is enabled
        rate_limit_middleware = 'utils.rate_limiting.RateLimitMiddleware'
        if rate_limit_middleware not in middleware:
            self._add_warning(
                'MIDDLEWARE',
                'Rate limiting middleware is not enabled',
                f'Add {rate_limit_middleware} to MIDDLEWARE setting'
            )
    
    # =========================================================================
    # Main Validation Method
    # =========================================================================
    
    def validate_all(self) -> Tuple[bool, List[ValidationError], List[ValidationError]]:
        """
        Run all validation checks.
        
        Returns:
            Tuple of (is_valid, errors, warnings)
        """
        # Clear previous results
        self.errors = []
        self.warnings = []
        
        # Run all validations
        self.validate_debug_mode()
        self.validate_secret_key()
        self.validate_https_enforcement()
        self.validate_cookie_security()
        self.validate_cors_settings()
        self.validate_csrf_protection()
        self.validate_allowed_hosts()
        self.validate_security_headers()
        self.validate_database_security()
        self.validate_rate_limiting()
        
        # Determine if validation passed
        is_valid = len(self.errors) == 0
        
        return is_valid, self.errors, self.warnings
    
    def get_report(self) -> str:
        """
        Generate human-readable validation report.
        
        Returns:
            Formatted validation report
        """
        lines = []
        lines.append("=" * 80)
        lines.append("SECURITY CONFIGURATION VALIDATION REPORT")
        lines.append("=" * 80)
        lines.append(f"Environment: {'PRODUCTION' if self.is_production else 'DEVELOPMENT'}")
        lines.append("")
        
        if self.errors:
            lines.append(f"CRITICAL ERRORS ({len(self.errors)}):")
            lines.append("-" * 80)
            for error in self.errors:
                lines.append(str(error))
                lines.append("")
        
        if self.warnings:
            lines.append(f"WARNINGS ({len(self.warnings)}):")
            lines.append("-" * 80)
            for warning in self.warnings:
                lines.append(str(warning))
                lines.append("")
        
        if not self.errors and not self.warnings:
            lines.append("✓ All security checks passed!")
            lines.append("")
        
        lines.append("=" * 80)
        
        if self.errors:
            lines.append("VALIDATION FAILED - Critical errors must be fixed before deployment")
        elif self.warnings:
            lines.append("VALIDATION PASSED - Review warnings for additional security improvements")
        else:
            lines.append("VALIDATION PASSED - Configuration is secure")
        
        lines.append("=" * 80)
        
        return "\n".join(lines)


# Global instance
security_validator = SecurityValidator()


def validate_security_settings() -> bool:
    """
    Validate all security settings.
    
    Returns:
        True if validation passed, False otherwise
    """
    is_valid, errors, warnings = security_validator.validate_all()
    
    # Log results
    from utils.security_logger import security_logger
    security_logger.log_startup_validation(
        success=is_valid,
        errors=[str(e) for e in errors]
    )
    
    return is_valid
