"""
HMAC Authentication for Judge Server Communication

Provides request signing and signature verification using HMAC-SHA256
to secure communication between backend and judge server.
"""

import hmac
import hashlib
import time
import json
from typing import Dict, Optional, Tuple
from django.conf import settings
from utils.env_config import EnvConfigManager


class HMACAuthError(Exception):
    """Raised when HMAC authentication fails"""
    pass


class HMACAuth:
    """
    HMAC-based request/response authentication.
    
    Provides signing and verification of HTTP requests/responses using
    HMAC-SHA256 with timestamp validation to prevent replay attacks.
    """
    
    def __init__(self):
        """Initialize HMAC authenticator with keys from environment."""
        self.current_key = EnvConfigManager.load_secret('JUDGE_SERVER_HMAC_KEY', min_length=32)
        
        # Support for key rotation - old key is optional
        try:
            self.old_key = EnvConfigManager.load_secret('JUDGE_SERVER_HMAC_KEY_OLD', min_length=32)
        except Exception:
            # Old key is optional for key rotation
            self.old_key = None
        
        # Timestamp window tolerance (default 5 minutes)
        self.timestamp_window = EnvConfigManager.load_int('HMAC_TIMESTAMP_WINDOW', default=300)
    
    def sign_request(self, method: str, path: str, body: str, timestamp: Optional[int] = None) -> Tuple[str, int]:
        """
        Sign an HTTP request.
        
        Args:
            method: HTTP method (GET, POST, etc.)
            path: Request path
            body: Request body (empty string for GET)
            timestamp: Unix timestamp (uses current time if None)
            
        Returns:
            Tuple of (signature, timestamp)
        """
        if timestamp is None:
            timestamp = int(time.time())
        
        # Create message to sign: METHOD|PATH|TIMESTAMP|BODY
        message = f"{method}|{path}|{timestamp}|{body}"
        
        # Generate HMAC signature
        signature = hmac.new(
            self.current_key.encode('utf-8'),
            message.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        
        return signature, timestamp
    
    def verify_signature(self, method: str, path: str, body: str, 
                        signature: str, timestamp: int, 
                        allow_old_key: bool = True) -> bool:
        """
        Verify an HTTP request signature.
        
        Args:
            method: HTTP method
            path: Request path
            body: Request body
            signature: HMAC signature to verify
            timestamp: Request timestamp
            allow_old_key: Whether to try old key if current key fails
            
        Returns:
            True if signature is valid
            
        Raises:
            HMACAuthError: If signature is invalid or timestamp is expired
        """
        # Validate timestamp first
        self._validate_timestamp(timestamp)
        
        # Create message to verify
        message = f"{method}|{path}|{timestamp}|{body}"
        
        # Try current key
        expected_signature = hmac.new(
            self.current_key.encode('utf-8'),
            message.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        
        if hmac.compare_digest(signature, expected_signature):
            return True
        
        # Try old key if available and allowed
        if allow_old_key and self.old_key:
            expected_signature_old = hmac.new(
                self.old_key.encode('utf-8'),
                message.encode('utf-8'),
                hashlib.sha256
            ).hexdigest()
            
            if hmac.compare_digest(signature, expected_signature_old):
                # Log warning about old key usage
                from utils.security_logger import security_logger
                security_logger.log_security_event(
                    'hmac_old_key_used',
                    level='warning',
                    method=method,
                    path=path,
                    message='Request authenticated with old HMAC key - consider completing key rotation'
                )
                return True
        
        raise HMACAuthError("Invalid HMAC signature")
    
    def _validate_timestamp(self, timestamp: int):
        """
        Validate request timestamp is within acceptable window.
        
        Args:
            timestamp: Unix timestamp to validate
            
        Raises:
            HMACAuthError: If timestamp is outside acceptable window
        """
        now = int(time.time())
        age = abs(now - timestamp)
        
        if age > self.timestamp_window:
            raise HMACAuthError(
                f"Request timestamp outside acceptable window "
                f"(age: {age}s, max: {self.timestamp_window}s)"
            )
    
    def sign_response(self, body: str, timestamp: Optional[int] = None) -> Tuple[str, int]:
        """
        Sign an HTTP response.
        
        Args:
            body: Response body
            timestamp: Unix timestamp (uses current time if None)
            
        Returns:
            Tuple of (signature, timestamp)
        """
        if timestamp is None:
            timestamp = int(time.time())
        
        # Create message to sign: TIMESTAMP|BODY
        message = f"{timestamp}|{body}"
        
        # Generate HMAC signature
        signature = hmac.new(
            self.current_key.encode('utf-8'),
            message.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        
        return signature, timestamp
    
    def verify_response_signature(self, body: str, signature: str, timestamp: int) -> bool:
        """
        Verify an HTTP response signature.
        
        Args:
            body: Response body
            signature: HMAC signature to verify
            timestamp: Response timestamp
            
        Returns:
            True if signature is valid
            
        Raises:
            HMACAuthError: If signature is invalid or timestamp is expired
        """
        # Validate timestamp
        self._validate_timestamp(timestamp)
        
        # Create message to verify
        message = f"{timestamp}|{body}"
        
        # Verify signature
        expected_signature = hmac.new(
            self.current_key.encode('utf-8'),
            message.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        
        if not hmac.compare_digest(signature, expected_signature):
            raise HMACAuthError("Invalid response HMAC signature")
        
        return True


# Global instance
hmac_auth = HMACAuth()


def sign_judge_request(method: str, path: str, body: Dict) -> Dict[str, str]:
    """
    Sign a request to the judge server.
    
    Args:
        method: HTTP method
        path: Request path
        body: Request body dictionary
        
    Returns:
        Dictionary of headers to add to request
    """
    body_str = json.dumps(body, sort_keys=True) if body else ""
    signature, timestamp = hmac_auth.sign_request(method, path, body_str)
    
    return {
        'X-Signature': signature,
        'X-Timestamp': str(timestamp)
    }


def verify_judge_response(body: str, signature: str, timestamp: str) -> bool:
    """
    Verify a response from the judge server.
    
    Args:
        body: Response body string
        signature: X-Signature header value
        timestamp: X-Timestamp header value
        
    Returns:
        True if signature is valid
        
    Raises:
        HMACAuthError: If verification fails
    """
    try:
        timestamp_int = int(timestamp)
    except (ValueError, TypeError):
        raise HMACAuthError("Invalid timestamp format")
    
    return hmac_auth.verify_response_signature(body, signature, timestamp_int)
