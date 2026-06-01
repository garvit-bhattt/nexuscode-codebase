from django.urls import re_path

from .views import SimditorImageUploadAPIView, SimditorFileUploadAPIView
from .views.rate_limit_admin import (
    RateLimitStatsAPI, RateLimitConfigAPI, RateLimitResetAPI, IPWhitelistAPI
)
from .views.captcha_admin import CaptchaTestAPI, CaptchaMetricsAPI

urlpatterns = [
    re_path(r"^upload_image/?$", SimditorImageUploadAPIView.as_view(), name="upload_image"),
    re_path(r"^upload_file/?$", SimditorFileUploadAPIView.as_view(), name="upload_file"),
    
    # Rate limiting management APIs
    re_path(r"^rate_limit/stats/?$", RateLimitStatsAPI.as_view(), name="rate_limit_stats"),
    re_path(r"^rate_limit/config/?$", RateLimitConfigAPI.as_view(), name="rate_limit_config"),
    re_path(r"^rate_limit/reset/?$", RateLimitResetAPI.as_view(), name="rate_limit_reset"),
    re_path(r"^ip_whitelist/?$", IPWhitelistAPI.as_view(), name="ip_whitelist"),
    
    # CAPTCHA management APIs
    re_path(r"^captcha/test/?$", CaptchaTestAPI.as_view(), name="captcha_test"),
    re_path(r"^captcha/metrics/?$", CaptchaMetricsAPI.as_view(), name="captcha_metrics"),
]
