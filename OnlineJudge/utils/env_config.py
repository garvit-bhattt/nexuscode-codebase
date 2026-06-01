"""
Environment Configuration Manager

This module provides secure environment variable loading with validation.
All secrets and configuration should be loaded through this manager to ensure
proper validation and type safety.
"""

import os
import re
from typing import Optional, Any
from urllib.parse import urlparse


class EnvConfigError(Exception):
    """Raised when environment configuration is invalid"""
    pass


class EnvConfigManager:
    """
    Manages loading and validation of environment variables.
    
    Provides type-safe loading methods with validation for secrets, URLs,
    booleans, and integers. Ensures all required configuration is present
    and meets security requirements before application startup.
    """
    
    @staticmethod
    def load_required(key: str, default: Optional[str] = None) -> str:
        """
        Load a required environment variable.
        
        Args:
            key: Environment variable name
            default: Default value if variable not set (optional)
            
        Returns:
            The environment variable value
            
        Raises:
            EnvConfigError: If variable is not set and no default provided
        """
        value = os.getenv(key, default)
        if value is None:
            raise EnvConfigError(
                f"Required environment variable '{key}' is not set. "
                f"Please set it in your .env file or environment."
            )
        return value
    
    @staticmethod
    def load_secret(key: str, min_length: int = 32, default: Optional[str] = None) -> str:
        """
        Load a secret environment variable with validation.
        
        Args:
            key: Environment variable name
            min_length: Minimum required length for the secret
            default: Default value (only for development)
            
        Returns:
            The secret value
            
        Raises:
            EnvConfigError: If secret is missing, too short, or uses example values
        """
        value = os.getenv(key, default)
        
        if value is None:
            raise EnvConfigError(
                f"Secret '{key}' is not set. "
                f"Please generate a secure random value and set it in your .env file."
            )
        
        # Check minimum length
        if len(value) < min_length:
            raise EnvConfigError(
                f"Secret '{key}' is too short (minimum {min_length} characters required, got {len(value)}). "
                f"Please generate a longer secret."
            )
        
        # Check for common example/default values
        example_patterns = [
            'changeme', 'change_me', 'change-me',
            'example', 'test', 'demo', 'default',
            'password', 'secret', 'token',
            '123456', 'abc123', 'qwerty'
        ]
        value_lower = value.lower()
        for pattern in example_patterns:
            if pattern in value_lower:
                raise EnvConfigError(
                    f"Secret '{key}' appears to be an example/default value. "
                    f"Please generate a secure random secret."
                )
        
        return value
    
    @staticmethod
    def load_url(key: str, require_https: bool = False, default: Optional[str] = None) -> str:
        """
        Load a URL environment variable with validation.
        
        Args:
            key: Environment variable name
            require_https: Whether to require HTTPS protocol
            default: Default value if variable not set
            
        Returns:
            The validated URL
            
        Raises:
            EnvConfigError: If URL is invalid or doesn't meet requirements
        """
        value = EnvConfigManager.load_required(key, default)
        
        try:
            parsed = urlparse(value)
        except Exception as e:
            raise EnvConfigError(
                f"Invalid URL for '{key}': {value}. Error: {str(e)}"
            )
        
        # Check for valid scheme
        if not parsed.scheme:
            raise EnvConfigError(
                f"URL for '{key}' must include a protocol (http:// or https://): {value}"
            )
        
        # Check HTTPS requirement
        if require_https and parsed.scheme != 'https':
            raise EnvConfigError(
                f"URL for '{key}' must use HTTPS in production: {value}"
            )
        
        # Check for valid netloc (domain/host)
        if not parsed.netloc:
            raise EnvConfigError(
                f"URL for '{key}' must include a valid host: {value}"
            )
        
        return value
    
    @staticmethod
    def load_bool(key: str, default: bool = False) -> bool:
        """
        Load a boolean environment variable.
        
        Accepts: true/false, yes/no, 1/0, on/off (case-insensitive)
        
        Args:
            key: Environment variable name
            default: Default value if variable not set
            
        Returns:
            The boolean value
            
        Raises:
            EnvConfigError: If value cannot be parsed as boolean
        """
        value = os.getenv(key)
        
        if value is None:
            return default
        
        value_lower = value.lower().strip()
        
        true_values = {'true', 'yes', '1', 'on', 'enabled'}
        false_values = {'false', 'no', '0', 'off', 'disabled'}
        
        if value_lower in true_values:
            return True
        elif value_lower in false_values:
            return False
        else:
            raise EnvConfigError(
                f"Invalid boolean value for '{key}': {value}. "
                f"Use: true/false, yes/no, 1/0, on/off, enabled/disabled"
            )
    
    @staticmethod
    def load_int(key: str, default: Optional[int] = None, 
                 min_value: Optional[int] = None, 
                 max_value: Optional[int] = None) -> int:
        """
        Load an integer environment variable with validation.
        
        Args:
            key: Environment variable name
            default: Default value if variable not set
            min_value: Minimum allowed value (inclusive)
            max_value: Maximum allowed value (inclusive)
            
        Returns:
            The integer value
            
        Raises:
            EnvConfigError: If value cannot be parsed or is out of range
        """
        value = os.getenv(key)
        
        if value is None:
            if default is None:
                raise EnvConfigError(
                    f"Required integer variable '{key}' is not set."
                )
            return default
        
        try:
            int_value = int(value)
        except ValueError:
            raise EnvConfigError(
                f"Invalid integer value for '{key}': {value}"
            )
        
        # Validate range
        if min_value is not None and int_value < min_value:
            raise EnvConfigError(
                f"Value for '{key}' is too small: {int_value} (minimum: {min_value})"
            )
        
        if max_value is not None and int_value > max_value:
            raise EnvConfigError(
                f"Value for '{key}' is too large: {int_value} (maximum: {max_value})"
            )
        
        return int_value
    
    @staticmethod
    def get_environment() -> str:
        """
        Get the current environment (dev/staging/production).
        
        Returns:
            Environment name: 'dev', 'staging', or 'production'
        """
        return os.getenv('OJ_ENV', 'dev').lower()
    
    @staticmethod
    def is_production() -> bool:
        """Check if running in production environment."""
        return EnvConfigManager.get_environment() == 'production'
    
    @staticmethod
    def is_development() -> bool:
        """Check if running in development environment."""
        return EnvConfigManager.get_environment() == 'dev'
    
    @staticmethod
    def validate_secrets() -> list:
        """
        Validate all secret environment variables.
        
        Returns:
            List of error messages (empty if all valid)
        """
        errors = []
        is_prod = EnvConfigManager.is_production()
        
        # Required secrets with minimum lengths
        required_secrets = [
            ('SECRET_KEY', 50),
            ('POSTGRES_PASSWORD', 16),
            ('JUDGE_SERVER_TOKEN', 32),
        ]
        
        for key, min_length in required_secrets:
            try:
                EnvConfigManager.load_secret(key, min_length=min_length)
            except EnvConfigError as e:
                errors.append(str(e))
        
        # Redis password (optional in dev, required in production)
        redis_password = os.getenv('REDIS_PASSWORD')
        if redis_password:
            try:
                EnvConfigManager.load_secret('REDIS_PASSWORD', min_length=16)
            except EnvConfigError as e:
                errors.append(str(e))
        elif is_prod:
            errors.append(
                "REDIS_PASSWORD is required in production. "
                "Please set a secure password (minimum 16 characters)."
            )
        
        # HMAC key for judge server (optional but recommended)
        hmac_key = os.getenv('JUDGE_SERVER_HMAC_KEY')
        if hmac_key:
            try:
                EnvConfigManager.load_secret('JUDGE_SERVER_HMAC_KEY', min_length=32)
            except EnvConfigError as e:
                errors.append(str(e))
        
        # CAPTCHA secrets (optional but recommended for production)
        if is_prod:
            captcha_secret = os.getenv('CAPTCHA_SECRET_KEY')
            if captcha_secret and len(captcha_secret) < 32:
                errors.append(
                    "CAPTCHA_SECRET_KEY is too short (minimum 32 characters required)."
                )
        
        return errors
    
    @staticmethod
    def validate_security_settings() -> list:
        """
        Validate security-related settings.
        
        Returns:
            List of error messages (empty if all valid)
        """
        errors = []
        is_prod = EnvConfigManager.is_production()
        
        if is_prod:
            # DEBUG must be False in production
            debug = EnvConfigManager.load_bool('DEBUG', default=False)
            if debug:
                errors.append(
                    "CRITICAL: DEBUG must be False in production. "
                    "Set DEBUG=false in your .env file."
                )
            
            # HTTPS enforcement
            secure_ssl = EnvConfigManager.load_bool('SECURE_SSL_REDIRECT', default=False)
            if not secure_ssl:
                errors.append(
                    "SECURE_SSL_REDIRECT must be True in production. "
                    "Set SECURE_SSL_REDIRECT=true in your .env file."
                )
            
            # Secure cookies
            session_cookie_secure = EnvConfigManager.load_bool('SESSION_COOKIE_SECURE', default=False)
            if not session_cookie_secure:
                errors.append(
                    "SESSION_COOKIE_SECURE must be True in production. "
                    "Set SESSION_COOKIE_SECURE=true in your .env file."
                )
            
            csrf_cookie_secure = EnvConfigManager.load_bool('CSRF_COOKIE_SECURE', default=False)
            if not csrf_cookie_secure:
                errors.append(
                    "CSRF_COOKIE_SECURE must be True in production. "
                    "Set CSRF_COOKIE_SECURE=true in your .env file."
                )
            
            # CORS settings
            cors_allow_all = EnvConfigManager.load_bool('CORS_ALLOW_ALL_ORIGINS', default=False)
            if cors_allow_all:
                errors.append(
                    "CORS_ALLOW_ALL_ORIGINS must be False in production. "
                    "Set CORS_ALLOW_ALL_ORIGINS=false and configure specific allowed origins."
                )
        
        # Cookie security (all environments)
        session_httponly = EnvConfigManager.load_bool('SESSION_COOKIE_HTTPONLY', default=True)
        if not session_httponly:
            errors.append(
                "SESSION_COOKIE_HTTPONLY should be True for security. "
                "Set SESSION_COOKIE_HTTPONLY=true in your .env file."
            )
        
        csrf_httponly = EnvConfigManager.load_bool('CSRF_COOKIE_HTTPONLY', default=True)
        if not csrf_httponly:
            errors.append(
                "CSRF_COOKIE_HTTPONLY should be True for security. "
                "Set CSRF_COOKIE_HTTPONLY=true in your .env file."
            )
        
        return errors
    
    @staticmethod
    def validate_production_settings() -> list:
        """
        Validate production-specific settings.
        
        Returns:
            List of error messages (empty if all valid)
        """
        errors = []
        
        if not EnvConfigManager.is_production():
            return errors  # Skip if not production
        
        # Allowed hosts must be configured
        allowed_hosts = os.getenv('ALLOWED_HOSTS', '')
        if not allowed_hosts or allowed_hosts == '*':
            errors.append(
                "ALLOWED_HOSTS must be configured with specific domains in production. "
                "Do not use '*' in production."
            )
        
        # CSRF trusted origins
        csrf_origins = os.getenv('CSRF_TRUSTED_ORIGINS', '')
        if not csrf_origins:
            errors.append(
                "CSRF_TRUSTED_ORIGINS must be configured in production."
            )
        
        # Database SSL (recommended)
        db_ssl = EnvConfigManager.load_bool('DATABASE_SSL_REQUIRED', default=False)
        if not db_ssl:
            # This is a warning, not a critical error
            pass  # Could log a warning here
        
        # Rate limiting should be enabled
        rate_limiting = EnvConfigManager.load_bool('RATE_LIMITING_ENABLED', default=True)
        if not rate_limiting:
            errors.append(
                "RATE_LIMITING_ENABLED should be True in production for security."
            )
        
        # CAPTCHA should be enabled
        captcha_enabled = EnvConfigManager.load_bool('CAPTCHA_ENABLED', default=False)
        if not captcha_enabled:
            errors.append(
                "CAPTCHA_ENABLED should be True in production to prevent abuse."
            )
        
        return errors
    
    @staticmethod
    def validate_all() -> None:
        """
        Validate all required environment variables at startup.
        
        This should be called during Django initialization to ensure
        all required configuration is present and valid before the
        application starts accepting requests.
        
        Raises:
            EnvConfigError: If any required variables are missing or invalid
        """
        all_errors = []
        
        # Collect all validation errors
        all_errors.extend(EnvConfigManager.validate_secrets())
        all_errors.extend(EnvConfigManager.validate_security_settings())
        all_errors.extend(EnvConfigManager.validate_production_settings())
        
        # If there are errors, raise with all messages
        if all_errors:
            env = EnvConfigManager.get_environment()
            error_message = f"Environment configuration validation failed (environment: {env}):\n\n"
            for i, error in enumerate(all_errors, 1):
                error_message += f"{i}. {error}\n"
            error_message += "\nPlease fix these issues before starting the application."
            error_message += "\nSee .env.example for required configuration."
            raise EnvConfigError(error_message)


# Convenience function for common use case
def get_env(key: str, default: Optional[str] = None) -> Optional[str]:
    """
    Get an environment variable with optional default.
    
    This is a simple wrapper around os.getenv for backwards compatibility.
    For new code, prefer using EnvConfigManager methods for better validation.
    
    Args:
        key: Environment variable name
        default: Default value if not set
        
    Returns:
        The environment variable value or default
    """
    return os.getenv(key, default)
