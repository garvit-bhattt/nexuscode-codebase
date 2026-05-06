# CAPTCHA Provider Setup Guide

This guide provides detailed instructions for setting up CAPTCHA protection with supported providers: Google reCAPTCHA v2, Google reCAPTCHA v3, and hCaptcha.

## Overview

CAPTCHA (Completely Automated Public Turing test to tell Computers and Humans Apart) protection helps prevent automated attacks on your online judge platform. The system supports multiple providers with different approaches:

- **reCAPTCHA v2**: Traditional "I'm not a robot" checkbox
- **reCAPTCHA v3**: Invisible, score-based verification
- **hCaptcha**: Privacy-focused alternative to reCAPTCHA

## Provider Comparison

| Feature | reCAPTCHA v2 | reCAPTCHA v3 | hCaptcha |
|---------|--------------|--------------|----------|
| User Interaction | Checkbox + challenges | Invisible | Checkbox + challenges |
| Privacy | Google tracking | Google tracking | Privacy-focused |
| Accuracy | High | Very High | High |
| User Experience | Moderate friction | No friction | Moderate friction |
| Cost | Free (with limits) | Free (with limits) | Free tier available |
| GDPR Compliance | Requires consent | Requires consent | Better compliance |

## Google reCAPTCHA v2 Setup

### 1. Create reCAPTCHA Account

1. **Visit Google reCAPTCHA Admin Console**:
   - Go to [https://www.google.com/recaptcha/admin](https://www.google.com/recaptcha/admin)
   - Sign in with your Google account

2. **Create New Site**:
   - Click "+" to add a new site
   - Enter a label (e.g., "NexusCode Online Judge")
   - Select "reCAPTCHA v2"
   - Choose "I'm not a robot" Checkbox

3. **Configure Domains**:
   - Add your production domain (e.g., `yourdomain.com`)
   - Add your development domains (e.g., `localhost`, `127.0.0.1`)
   - Add any staging domains

4. **Accept Terms and Submit**:
   - Accept reCAPTCHA Terms of Service
   - Click "Submit"

### 2. Obtain API Keys

After creating the site, you'll receive:
- **Site Key**: Used in frontend forms (public)
- **Secret Key**: Used for server-side verification (private)

### 3. Configure Environment Variables

Add to your `.env` file:
```bash
# CAPTCHA Configuration
CAPTCHA_PROVIDER=recaptcha_v2
RECAPTCHA_SITE_KEY=your_site_key_here
RECAPTCHA_SECRET_KEY=your_secret_key_here
```

### 4. Frontend Integration

The system automatically handles frontend integration. The CAPTCHA will appear on:
- Registration forms
- Password reset forms
- Login forms (after failed attempts)

### 5. Testing reCAPTCHA v2

1. **Test Registration**:
   ```bash
   # Should fail without CAPTCHA token
   curl -X POST https://yourdomain.com/api/register \
     -H "Content-Type: application/json" \
     -d '{"username":"test","email":"test@example.com","password":"password123"}'
   ```

2. **Test with Valid Token**:
   - Use browser to get valid CAPTCHA token
   - Include token in request

3. **Admin Testing API**:
   ```bash
   curl -X POST https://yourdomain.com/api/admin/captcha/test \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer admin_token" \
     -d '{"test_token":"valid_captcha_token","provider":"recaptcha_v2"}'
   ```

## Google reCAPTCHA v3 Setup

### 1. Create reCAPTCHA v3 Site

1. **Visit reCAPTCHA Admin Console**:
   - Go to [https://www.google.com/recaptcha/admin](https://www.google.com/recaptcha/admin)

2. **Create New Site**:
   - Click "+" to add a new site
   - Enter a label (e.g., "NexusCode Online Judge v3")
   - Select "reCAPTCHA v3"

3. **Configure Domains** (same as v2)

### 2. Configure Environment Variables

Add to your `.env` file:
```bash
# CAPTCHA Configuration
CAPTCHA_PROVIDER=recaptcha_v3
RECAPTCHA_SITE_KEY=your_v3_site_key_here
RECAPTCHA_SECRET_KEY=your_v3_secret_key_here
RECAPTCHA_V3_SCORE_THRESHOLD=0.5
```

### 3. Score Threshold Configuration

reCAPTCHA v3 returns a score from 0.0 (bot) to 1.0 (human):
- **0.9+**: Very likely human
- **0.7-0.9**: Likely human
- **0.5-0.7**: Neutral
- **0.3-0.5**: Likely bot
- **0.0-0.3**: Very likely bot

Recommended thresholds:
- **Strict**: 0.7 (fewer bots, may block some humans)
- **Balanced**: 0.5 (good balance)
- **Lenient**: 0.3 (fewer false positives)

### 4. Testing reCAPTCHA v3

1. **Monitor Score Distribution**:
   ```bash
   # Check CAPTCHA metrics
   curl -X GET https://yourdomain.com/api/admin/captcha/metrics \
     -H "Authorization: Bearer admin_token"
   ```

2. **Adjust Threshold Based on Data**:
   - Monitor false positive rates
   - Adjust `RECAPTCHA_V3_SCORE_THRESHOLD` as needed

## hCaptcha Setup

### 1. Create hCaptcha Account

1. **Visit hCaptcha Dashboard**:
   - Go to [https://dashboard.hcaptcha.com/](https://dashboard.hcaptcha.com/)
   - Sign up for a new account

2. **Create New Site**:
   - Click "New Site"
   - Enter site name (e.g., "NexusCode Online Judge")
   - Add your domains

3. **Configure Settings**:
   - Choose difficulty level
   - Set accessibility options
   - Configure appearance

### 2. Obtain API Keys

From the hCaptcha dashboard:
- **Site Key**: Found in site settings (public)
- **Secret Key**: Found in site settings (private)

### 3. Configure Environment Variables

Add to your `.env` file:
```bash
# CAPTCHA Configuration
CAPTCHA_PROVIDER=hcaptcha
HCAPTCHA_SITE_KEY=your_hcaptcha_site_key_here
HCAPTCHA_SECRET_KEY=your_hcaptcha_secret_key_here
```

### 4. Testing hCaptcha

Similar to reCAPTCHA v2 testing, but use `hcaptcha` as the provider in test requests.

## Advanced Configuration

### 1. Multiple Provider Support

You can configure multiple providers and switch between them:

```bash
# Primary provider
CAPTCHA_PROVIDER=recaptcha_v2
RECAPTCHA_SITE_KEY=primary_site_key
RECAPTCHA_SECRET_KEY=primary_secret_key

# Fallback provider
CAPTCHA_FALLBACK_PROVIDER=hcaptcha
HCAPTCHA_SITE_KEY=fallback_site_key
HCAPTCHA_SECRET_KEY=fallback_secret_key
```

### 2. Environment-Specific Configuration

```bash
# Development
CAPTCHA_PROVIDER=recaptcha_v2
CAPTCHA_ENABLED=false  # Disable in development

# Staging
CAPTCHA_PROVIDER=recaptcha_v2
CAPTCHA_ENABLED=true
RECAPTCHA_SITE_KEY=staging_site_key

# Production
CAPTCHA_PROVIDER=recaptcha_v3
CAPTCHA_ENABLED=true
RECAPTCHA_SITE_KEY=production_site_key
```

### 3. Custom Thresholds

Configure different thresholds for different endpoints:

```bash
# Registration (strict)
CAPTCHA_REGISTRATION_THRESHOLD=0.7

# Login (lenient, only after failures)
CAPTCHA_LOGIN_THRESHOLD=0.3

# Password reset (balanced)
CAPTCHA_PASSWORD_RESET_THRESHOLD=0.5
```

## Frontend Integration

### 1. Automatic Integration

The system automatically includes CAPTCHA widgets in forms when enabled. No manual frontend changes required.

### 2. Custom Integration

For custom forms, use the provided JavaScript API:

```javascript
// Initialize CAPTCHA
window.captchaManager.init({
    provider: 'recaptcha_v2',
    siteKey: 'your_site_key',
    containerId: 'captcha-container'
});

// Get CAPTCHA token
window.captchaManager.getToken().then(token => {
    // Include token in form submission
    formData.captcha_token = token;
});
```

### 3. Styling Customization

Customize CAPTCHA appearance:

```css
/* reCAPTCHA styling */
.g-recaptcha {
    margin: 10px 0;
}

/* hCaptcha styling */
.h-captcha {
    margin: 10px 0;
}
```

## Monitoring and Analytics

### 1. CAPTCHA Metrics API

Monitor CAPTCHA performance:

```bash
# Get overall metrics
curl -X GET https://yourdomain.com/api/admin/captcha/metrics \
  -H "Authorization: Bearer admin_token"

# Response includes:
# - Success/failure rates per provider
# - Average response times
# - Score distributions (reCAPTCHA v3)
# - Failure reasons
```

### 2. Key Metrics to Monitor

- **Success Rate**: Should be >95% for legitimate users
- **Response Time**: Should be <2 seconds average
- **False Positive Rate**: Legitimate users blocked
- **False Negative Rate**: Bots getting through

### 3. Alerting Setup

Set up alerts for:
- CAPTCHA success rate drops below 90%
- Response time exceeds 5 seconds
- Provider API errors increase
- Unusual failure patterns

## Troubleshooting

### Common Issues

#### 1. CAPTCHA Not Appearing
**Symptoms**: No CAPTCHA widget on forms
**Solutions**:
- Check `CAPTCHA_ENABLED=true` in `.env`
- Verify site key is correct
- Check browser console for JavaScript errors
- Ensure domain is registered with provider

#### 2. CAPTCHA Always Fails
**Symptoms**: Valid CAPTCHA tokens rejected
**Solutions**:
- Verify secret key is correct
- Check server system time (must be accurate)
- Ensure HTTPS is enabled
- Check provider API status

#### 3. High False Positive Rate
**Symptoms**: Legitimate users frequently blocked
**Solutions**:
- Lower score threshold (reCAPTCHA v3)
- Switch to more lenient provider
- Check for bot-like user behavior patterns
- Review provider analytics

#### 4. Provider API Errors
**Symptoms**: CAPTCHA verification timeouts/errors
**Solutions**:
- Check network connectivity
- Verify API endpoints are accessible
- Monitor provider status pages
- Implement fallback provider

### Debug Mode

Enable CAPTCHA debugging:

```bash
# Add to .env
CAPTCHA_DEBUG=true
CAPTCHA_LOG_LEVEL=DEBUG
```

This will log detailed CAPTCHA verification information.

### Testing Tools

#### 1. CAPTCHA Test Endpoint

```bash
# Test specific provider
curl -X POST https://yourdomain.com/api/admin/captcha/test \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer admin_token" \
  -d '{
    "provider": "recaptcha_v2",
    "test_token": "test_token_here"
  }'
```

#### 2. Load Testing

Test CAPTCHA under load:

```bash
# Simulate multiple CAPTCHA verifications
for i in {1..100}; do
  curl -X POST https://yourdomain.com/api/register \
    -H "Content-Type: application/json" \
    -d '{"username":"test'$i'","captcha_token":"valid_token"}' &
done
```

## Security Considerations

### 1. Token Replay Prevention

The system automatically prevents token reuse:
- Tokens are cached for 5 minutes after use
- Duplicate tokens are rejected
- Failed attempts are logged

### 2. Rate Limiting Integration

CAPTCHA works with rate limiting:
- Failed CAPTCHA attempts count toward rate limits
- Progressive CAPTCHA requirement after rate limit violations
- IP-based and user-based tracking

### 3. Logging and Monitoring

All CAPTCHA events are logged:
- Successful verifications
- Failed verifications with reasons
- Provider API errors
- Suspicious patterns

### 4. Privacy Considerations

#### reCAPTCHA Privacy
- Google collects user data
- Requires privacy policy updates
- May need user consent (GDPR)

#### hCaptcha Privacy
- More privacy-focused
- Less data collection
- Better GDPR compliance

## Provider-Specific Limits

### Google reCAPTCHA Limits
- **Free Tier**: 1 million verifications/month
- **Rate Limit**: 1000 requests/second
- **Paid Plans**: Available for higher volumes

### hCaptcha Limits
- **Free Tier**: 1 million requests/month
- **Rate Limit**: Varies by plan
- **Enterprise**: Custom limits available

## Migration Between Providers

### 1. Preparation
- Set up new provider account
- Test in staging environment
- Plan maintenance window

### 2. Migration Steps
```bash
# Update .env file
CAPTCHA_PROVIDER=new_provider
NEW_PROVIDER_SITE_KEY=new_site_key
NEW_PROVIDER_SECRET_KEY=new_secret_key

# Restart services
docker-compose restart backend
```

### 3. Rollback Plan
Keep old provider configuration as backup:
```bash
# Backup configuration
CAPTCHA_PROVIDER_BACKUP=old_provider
OLD_PROVIDER_SITE_KEY_BACKUP=old_site_key
OLD_PROVIDER_SECRET_KEY_BACKUP=old_secret_key
```

## Best Practices

### 1. Provider Selection
- **High Security**: reCAPTCHA v3
- **Privacy Focused**: hCaptcha
- **User Experience**: reCAPTCHA v3 (invisible)
- **Compliance**: hCaptcha (GDPR)

### 2. Configuration
- Use environment-specific keys
- Monitor metrics regularly
- Adjust thresholds based on data
- Implement fallback providers

### 3. User Experience
- Clear error messages
- Accessibility support
- Mobile-friendly implementation
- Minimal friction for legitimate users

### 4. Security
- Regular key rotation
- Monitor for bypass attempts
- Integrate with rate limiting
- Log all security events

## Support and Resources

### Provider Documentation
- **reCAPTCHA**: [https://developers.google.com/recaptcha](https://developers.google.com/recaptcha)
- **hCaptcha**: [https://docs.hcaptcha.com/](https://docs.hcaptcha.com/)

### Status Pages
- **reCAPTCHA**: [https://status.cloud.google.com/](https://status.cloud.google.com/)
- **hCaptcha**: [https://status.hcaptcha.com/](https://status.hcaptcha.com/)

### Community Support
- Stack Overflow tags: `recaptcha`, `hcaptcha`
- Provider community forums
- GitHub issues for integration problems

Remember: CAPTCHA is just one layer of security. Combine it with rate limiting, input validation, and other security measures for comprehensive protection.