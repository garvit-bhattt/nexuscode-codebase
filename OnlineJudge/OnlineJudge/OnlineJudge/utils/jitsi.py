import re

from django.conf import settings

from options.options import SysOptions

LEGACY_JITSI_DOMAIN = "meet.jit.si"
JITSI_FEATURE_DISABLED = True


def sanitize_jitsi_domain(value):
    if value is None:
        return ""

    domain = str(value).strip()
    if not domain:
        return ""

    domain = re.sub(r"^https?://", "", domain, flags=re.IGNORECASE)
    domain = domain.split("/", 1)[0]
    return domain.rstrip(".").strip()


def resolve_jitsi_domain(preferred_domain=None):
    if JITSI_FEATURE_DISABLED:
        return ""

    preferred_domain = sanitize_jitsi_domain(preferred_domain)
    configured_domain = sanitize_jitsi_domain(getattr(SysOptions, "jitsi_domain", ""))
    settings_domain = sanitize_jitsi_domain(getattr(settings, "JITSI_DOMAIN", ""))

    if preferred_domain and preferred_domain != LEGACY_JITSI_DOMAIN:
        return preferred_domain

    for domain in (configured_domain, settings_domain):
        if domain and domain != LEGACY_JITSI_DOMAIN:
            return domain

    if preferred_domain:
        return preferred_domain

    for domain in (configured_domain, settings_domain):
        if domain:
            return domain

    return LEGACY_JITSI_DOMAIN