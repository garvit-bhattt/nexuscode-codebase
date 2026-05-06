"""
HMAC Authentication Middleware for Judge Server

Validates HMAC signatures on all incoming requests to ensure they come
from authorized backend servers.
"""

import hmac
import hashlib
import time
import os
import json
from flask import request, jsonify


class HMACAuthError(Exception):
    """Raised when HMAC authentication fails"""
    pass


class HMACAuthMiddleware:
    """
    Flask middleware for HMAC authentication.
    
    Validates HMAC signatures and timestamps on all incoming requests
    except health check endpoints.
    """
    
    def __init__(self, app=None):
        """
        Initialize middleware.
        
        Args:
            app: Flask application instance
        """
        self.app = app
        if app:
            self.init_app(app)
    
    def init_app(self, app):
        """
        Initialize middleware with Flask app.
        
        Args:
            app: Flask application instance
        """
        # Load HMAC key from environment
        self.current_key = os.getenv('JUDGE_SERVER_HMAC_KEY')
        if not self.current_key:
            raise ValueError("JUDGE_SERVER_HMAC_KEY environment variable not set")
        
        # Support for key rotation
        self.old_key = os.getenv('JUDGE_SERVER_HMAC_KEY_OLD')
        
        # Timestamp window (default 5 minutes)
        self.timestamp_window = int(os.getenv('HMAC_TIMESTAMP_WINDOW', '300'))
        
        # Excluded paths (no authentication required)
        self.excluded_paths = ['/health', '/ping', '/status']
        
        # Register before_request handler
        app.before_request(self.authenticate_request)
    
    def authenticate_request(self):
        """
        Authenticate incoming request.
        
        Returns:
            None if authentication succeeds, error response otherwise
        """
        # Skip authentication for excluded paths
        if request.path in self.excluded_paths:
            return None
        
        # Get signature and timestamp from headers
        signature = request.headers.get('X-Signature')
        timestamp_str = request.headers.get('X-Timestamp')
        
        if not signature or not timestamp_str:
            return self._auth_error('Missing authentication headers')
        
        try:
            timestamp = int(timestamp_str)
        except (ValueError, TypeError):
            return self._auth_error('Invalid timestamp format')
        
        # Validate timestamp
        try:
            self._validate_timestamp(timestamp)
        except HMACAuthError as e:
            return self._auth_error(str(e))
        
        # Get request body
        try:
            if request.is_json:
                body = json.dumps(request.get_json(), sort_keys=True)
            else:
                body = request.get_data(as_text=True)
        except Exception:
            body = ""
        
        # Verify signature
        try:
            self._verify_signature(
                request.method,
                request.path,
                body,
                signature,
                timestamp
            )
        except HMACAuthError as e:
            return self._auth_error(str(e))
        
        # Authentication successful
        return None
    
    def _verify_signature(self, method: str, path: str, body: str,
                         signature: str, timestamp: int):
        """
        Verify HMAC signature.
        
        Args:
            method: HTTP method
            path: Request path
            body: Request body
            signature: HMAC signature
            timestamp: Request timestamp
            
        Raises:
            HMACAuthError: If signature is invalid
        """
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
        
        # Try old key if available
        if self.old_key:
            expected_signature_old = hmac.new(
                self.old_key.encode('utf-8'),
                message.encode('utf-8'),
                hashlib.sha256
            ).hexdigest()
            
            if hmac.compare_digest(signature, expected_signature_old):
                # Log warning about old key usage
                print(f"WARNING: Request authenticated with old HMAC key - path: {path}")
                return True
        
        raise HMACAuthError("Invalid HMAC signature")
    
    def _validate_timestamp(self, timestamp: int):
        """
        Validate timestamp is within acceptable window.
        
        Args:
            timestamp: Unix timestamp
            
        Raises:
            HMACAuthError: If timestamp is outside window
        """
        now = int(time.time())
        age = abs(now - timestamp)
        
        if age > self.timestamp_window:
            raise HMACAuthError(
                f"Request timestamp outside acceptable window "
                f"(age: {age}s, max: {self.timestamp_window}s)"
            )
    
    def _auth_error(self, message: str):
        """
        Return authentication error response.
        
        Args:
            message: Error message
            
        Returns:
            Flask JSON response with 401 status
        """
        # Enhanced security logging with structured format
        from utils import logger
        
        security_event = {
            'event_type': 'authentication_failure',
            'timestamp': int(time.time()),
            'source_ip': request.remote_addr,
            'path': request.path,
            'method': request.method,
            'user_agent': request.headers.get('User-Agent', 'unknown'),
            'failure_reason': message,
            'headers': {
                'x_signature_present': bool(request.headers.get('X-Signature')),
                'x_timestamp_present': bool(request.headers.get('X-Timestamp')),
                'content_type': request.headers.get('Content-Type', 'unknown')
            }
        }
        
        # Log as structured JSON for security monitoring
        logger.warning(f"SECURITY_EVENT: {json.dumps(security_event)}")
        
        return jsonify({
            'error': 'authentication_failed',
            'message': message
        }), 401


def sign_response(body: str) -> dict:
    """
    Sign a response with HMAC.
    
    Args:
        body: Response body string
        
    Returns:
        Dictionary of headers to add to response
    """
    hmac_key = os.getenv('JUDGE_SERVER_HMAC_KEY')
    if not hmac_key:
        return {}
    
    timestamp = int(time.time())
    message = f"{timestamp}|{body}"
    
    signature = hmac.new(
        hmac_key.encode('utf-8'),
        message.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    
    return {
        'X-Signature': signature,
        'X-Timestamp': str(timestamp)
    }
