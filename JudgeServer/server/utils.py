import _judger
import hashlib
import logging
import os
import socket

import psutil

from config import SERVER_LOG_PATH
from exception import JudgeClientError

import sys
logger = logging.getLogger(__name__)
handler = logging.StreamHandler(sys.stderr)
formatter = logging.Formatter('%(asctime)s %(levelname)s %(message)s')
handler.setFormatter(formatter)
logger.addHandler(handler)
logger.setLevel(logging.INFO)


def server_info():
    ver = _judger.VERSION
    return {"hostname": socket.gethostname(),
            "cpu": psutil.cpu_percent(),
            "cpu_core": psutil.cpu_count(),
            "memory": psutil.virtual_memory().percent,
            "judger_version": ".".join([str((ver >> 16) & 0xff), str((ver >> 8) & 0xff), str(ver & 0xff)])}


def get_token():
    """
    Get the judge server authentication token from environment.
    
    Returns:
        str: The authentication token
        
    Raises:
        JudgeClientError: If token is not set or invalid
    """
    token = os.environ.get("TOKEN") or os.environ.get("JUDGE_SERVER_TOKEN")
    if not token:
        raise JudgeClientError(
            "Environment variable 'TOKEN' or 'JUDGE_SERVER_TOKEN' not found. "
            "Please set JUDGE_SERVER_TOKEN in your .env file."
        )
    
    # Validate token length (minimum 32 characters for security)
    if len(token) < 32:
        raise JudgeClientError(
            f"JUDGE_SERVER_TOKEN is too short ({len(token)} characters). "
            f"Minimum 32 characters required for security. "
            f"Generate a secure token with: python -c \"import secrets; print(secrets.token_urlsafe(48))\""
        )
    
    return token


def get_hmac_key():
    """
    Get the HMAC key for request signing from environment.
    
    Returns:
        str: The HMAC key, or None if not configured
        
    Raises:
        JudgeClientError: If HMAC key is set but invalid
    """
    hmac_key = os.environ.get("JUDGE_SERVER_HMAC_KEY")
    
    if hmac_key:
        # Validate HMAC key length (minimum 32 characters for security)
        if len(hmac_key) < 32:
            raise JudgeClientError(
                f"JUDGE_SERVER_HMAC_KEY is too short ({len(hmac_key)} characters). "
                f"Minimum 32 characters required for security. "
                f"Generate a secure key with: python -c \"import secrets; print(secrets.token_urlsafe(48))\""
            )
    
    return hmac_key


def validate_environment():
    """
    Validate all required environment variables at startup.
    
    Raises:
        JudgeClientError: If any required variables are missing or invalid
    """
    errors = []
    
    # Validate token
    try:
        get_token()
    except JudgeClientError as e:
        errors.append(str(e))
    
    # Validate HMAC key if present
    try:
        get_hmac_key()
    except JudgeClientError as e:
        errors.append(str(e))
    
    # Validate TLS configuration if HTTPS is enabled
    https_enabled = os.getenv('JUDGE_SERVER_HTTPS_ENABLED', 'false').lower() == 'true'
    if https_enabled:
        cert_path = os.getenv('TLS_CERT_PATH')
        key_path = os.getenv('TLS_KEY_PATH')
        
        if not cert_path:
            errors.append(
                "HTTPS is enabled but TLS_CERT_PATH is not set. "
                "Please set TLS_CERT_PATH to the path of your TLS certificate file."
            )
        elif not os.path.exists(cert_path):
            errors.append(
                f"TLS certificate file not found: {cert_path}. "
                f"Please ensure the certificate file exists and is readable."
            )
        
        if not key_path:
            errors.append(
                "HTTPS is enabled but TLS_KEY_PATH is not set. "
                "Please set TLS_KEY_PATH to the path of your TLS private key file."
            )
        elif not os.path.exists(key_path):
            errors.append(
                f"TLS private key file not found: {key_path}. "
                f"Please ensure the private key file exists and is readable."
            )
        
        # Validate TLS minimum version
        tls_min_version = os.getenv('TLS_MIN_VERSION', '1.2')
        if tls_min_version not in ['1.2', '1.3']:
            errors.append(
                f"Invalid TLS_MIN_VERSION: {tls_min_version}. "
                f"Must be '1.2' or '1.3'."
            )
    
    # Validate backend URL
    backend_url = os.environ.get("BACKEND_URL")
    if not backend_url:
        errors.append(
            "Environment variable 'BACKEND_URL' not found. "
            "Please set it in your .env file."
        )
    
    # Validate service URL
    service_url = os.environ.get("SERVICE_URL")
    if not service_url:
        errors.append(
            "Environment variable 'SERVICE_URL' not found. "
            "Please set it in your .env file."
        )
    
    if errors:
        error_message = "Judge Server environment configuration validation failed:\n\n"
        for i, error in enumerate(errors, 1):
            error_message += f"{i}. {error}\n"
        error_message += "\nPlease fix these issues before starting the judge server."
        raise JudgeClientError(error_message)


class ProblemIOMode:
    standard = "Standard IO"
    file = "File IO"


token = hashlib.sha256(get_token().encode("utf-8")).hexdigest()
