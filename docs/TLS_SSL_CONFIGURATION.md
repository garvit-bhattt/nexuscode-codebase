# TLS/SSL Configuration Guide

This guide explains how to configure HTTPS for secure communication between the backend and judge server.

## Overview

The TLS/SSL configuration provides:
- HTTPS-only communication between backend and judge server
- TLS 1.2+ requirement with strong cipher suites
- Certificate validation with support for custom CA certificates
- Development mode support for self-signed certificates
- Environment-based configuration

## Environment Variables

Add these variables to your `.env` file:

### Required for HTTPS

```bash
# Enable HTTPS for judge server (MUST be true in production)
JUDGE_SERVER_HTTPS_ENABLED=true

# TLS certificate file path
TLS_CERT_PATH=/app/certs/server.crt

# TLS private key file path
TLS_KEY_PATH=/app/certs/server.key
```

### Optional TLS Settings

```bash
# Custom CA certificate path (for custom certificate authorities)
TLS_CA_CERT_PATH=/app/certs/ca.crt

# TLS minimum version (1.2 or 1.3, default: 1.2)
TLS_MIN_VERSION=1.2

# Allow self-signed certificates (ONLY for development, default: false)
TLS_ALLOW_SELF_SIGNED=true

# Judge server HTTPS port (default: 8443)
JUDGE_SERVER_HTTPS_PORT=8443

# Judge server HTTP port for development (default: 12358)
JUDGE_SERVER_HTTP_PORT=12358
```

## Certificate Setup

### Production Certificates

1. **Obtain certificates from a trusted CA:**
   ```bash
   # Example paths
   TLS_CERT_PATH=/etc/ssl/certs/judge-server.crt
   TLS_KEY_PATH=/etc/ssl/private/judge-server.key
   ```

2. **Set proper permissions:**
   ```bash
   chmod 644 /etc/ssl/certs/judge-server.crt
   chmod 600 /etc/ssl/private/judge-server.key
   chown root:root /etc/ssl/certs/judge-server.crt
   chown root:root /etc/ssl/private/judge-server.key
   ```

### Development Certificates (Self-Signed)

1. **Generate self-signed certificate:**
   ```bash
   # Create certificate directory
   mkdir -p certs
   
   # Generate private key
   openssl genrsa -out certs/server.key 2048
   
   # Generate certificate
   openssl req -new -x509 -key certs/server.key -out certs/server.crt -days 365 \
     -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
   ```

2. **Configure for development:**
   ```bash
   TLS_CERT_PATH=./certs/server.crt
   TLS_KEY_PATH=./certs/server.key
   TLS_ALLOW_SELF_SIGNED=true
   OJ_ENV=dev
   ```

### Custom CA Certificates

If using certificates from a custom CA:

```bash
# Path to custom CA certificate
TLS_CA_CERT_PATH=/app/certs/custom-ca.crt
```

## Judge Server Configuration

### HTTPS Mode

When `JUDGE_SERVER_HTTPS_ENABLED=true`:

- Judge server listens on HTTPS port (default: 8443)
- TLS 1.2+ is enforced
- Strong cipher suites are configured
- Certificate and key files must exist and be readable

### HTTP Mode (Development Only)

When `JUDGE_SERVER_HTTPS_ENABLED=false`:

- Judge server listens on HTTP port (default: 12358)
- No TLS encryption (not recommended for production)
- Suitable for local development only

## Backend Client Configuration

The backend automatically configures HTTPS client settings:

### Certificate Validation

- **Production:** Certificate validation is always enabled
- **Development:** Can be disabled with `TLS_ALLOW_SELF_SIGNED=true`
- **Custom CA:** Supported via `TLS_CA_CERT_PATH`

### TLS Version

- Minimum TLS version enforced (1.2 or 1.3)
- Strong cipher suites preferred
- Weak protocols and ciphers rejected

## Security Considerations

### Production Requirements

- ✅ `JUDGE_SERVER_HTTPS_ENABLED=true`
- ✅ Valid certificates from trusted CA
- ✅ `TLS_ALLOW_SELF_SIGNED=false`
- ✅ `OJ_ENV=production`
- ✅ Proper file permissions on certificates

### Development Flexibility

- ⚠️ Self-signed certificates allowed
- ⚠️ Certificate validation can be disabled
- ⚠️ HTTP mode available for local testing

### Strong Cipher Suites

The judge server is configured with strong cipher suites:
```
ECDHE+AESGCM:ECDHE+CHACHA20:DHE+AESGCM:DHE+CHACHA20:!aNULL:!MD5:!DSS
```

This configuration:
- Prefers ECDHE (forward secrecy)
- Supports modern AEAD ciphers (AES-GCM, ChaCha20-Poly1305)
- Excludes weak algorithms (NULL, MD5, DSS)

## Testing

Use the provided test script to verify TLS configuration:

```bash
python3 scripts/test_judge_server_security.py
```

The script tests:
- HMAC request signing
- HMAC response verification
- Timestamp validation
- HTTPS enforcement
- Judge server connection

## Troubleshooting

### Common Issues

1. **Certificate file not found:**
   ```
   TLS certificate file not found: /path/to/cert.crt
   ```
   - Verify the file path is correct
   - Check file permissions are readable

2. **SSL connection failed:**
   ```
   SSL/TLS connection error: [SSL: CERTIFICATE_VERIFY_FAILED]
   ```
   - For development: Set `TLS_ALLOW_SELF_SIGNED=true`
   - For production: Use valid certificates from trusted CA

3. **TLS version mismatch:**
   ```
   SSL/TLS connection error: [SSL: UNSUPPORTED_PROTOCOL]
   ```
   - Ensure both client and server support TLS 1.2+
   - Check `TLS_MIN_VERSION` setting

### Debug Mode

Enable debug logging to troubleshoot TLS issues:

```bash
# In judge server
DEBUG=true

# Check logs for TLS-related messages
tail -f /log/judge_server.log
```

## Migration from HTTP to HTTPS

1. **Generate or obtain certificates**
2. **Update environment variables:**
   ```bash
   JUDGE_SERVER_HTTPS_ENABLED=true
   TLS_CERT_PATH=/path/to/cert.crt
   TLS_KEY_PATH=/path/to/key.key
   JUDGE_SERVER_URL=https://judge-server:8443
   ```
3. **Restart services**
4. **Test connectivity**

## Docker Configuration

When using Docker, mount certificate files:

```yaml
services:
  judge-server:
    volumes:
      - ./certs:/app/certs:ro
    environment:
      - JUDGE_SERVER_HTTPS_ENABLED=true
      - TLS_CERT_PATH=/app/certs/server.crt
      - TLS_KEY_PATH=/app/certs/server.key
```

## Performance Considerations

- TLS adds computational overhead
- Use hardware acceleration when available
- Consider TLS session resumption for high-traffic scenarios
- Monitor CPU usage on judge server

## Compliance

This TLS configuration helps meet security compliance requirements:

- **PCI DSS:** TLS 1.2+ requirement
- **HIPAA:** Encryption in transit
- **SOC 2:** Secure communication controls
- **GDPR:** Data protection in transit