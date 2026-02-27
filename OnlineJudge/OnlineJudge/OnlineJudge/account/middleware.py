import os
from django.conf import settings
from django.db import connection
from django.utils.timezone import now
from django.utils.deprecation import MiddlewareMixin

from utils.api import JSONResponse
from account.models import User


class APITokenAuthMiddleware(MiddlewareMixin):
    def process_request(self, request):
        appkey = request.META.get("HTTP_APPKEY")
        if appkey:
            try:
                import hashlib
                hashed_key = hashlib.sha256(appkey.encode("utf-8")).hexdigest()
                request.user = User.objects.get(open_api_appkey=hashed_key, open_api=True, is_disabled=False)
                request.csrf_processing_done = True
                request.auth_method = "api_key"
            except User.DoesNotExist:
                pass


class SessionRecordMiddleware(MiddlewareMixin):
    def process_request(self, request):
        request.ip = request.META.get(settings.IP_HEADER, request.META.get("REMOTE_ADDR"))
        if request.user.is_authenticated:
            session = request.session
            
            # Throttle last_activity updates to once per 60 seconds
            last_activity = session.get("last_activity")
            current_time = now()
            
            if not last_activity or (current_time - last_activity).total_seconds() > 60:
                session["user_agent"] = request.META.get("HTTP_USER_AGENT", "")[:500]
                session["ip"] = request.ip
                session["last_activity"] = current_time
                
                # Check if session key needs to be added to user's session list
                user_sessions = request.user.session_keys
                if session.session_key and session.session_key not in user_sessions:
                    user_sessions.append(session.session_key)
                    request.user.save(update_fields=["session_keys"])


class AdminRoleRequiredMiddleware(MiddlewareMixin):
    def process_request(self, request):
        path = request.path_info
        if path.startswith("/admin/") or path.startswith("/api/admin/"):
            # Allow bot engine token to bypass this middleware for bot-specific endpoints
            bot_token = request.META.get("HTTP_X_BOT_TOKEN")
            expected_token = os.environ.get("BOT_ENGINE_TOKEN", "nexuscode-bot-secret-123")
            
            if bot_token == expected_token and "/bot/" in path:
                return None

            if not (request.user.is_authenticated and request.user.is_admin_role()):
                return JSONResponse.response({"error": "login-required", "data": "Please login in first"})


class LogSqlMiddleware(MiddlewareMixin):
    def process_response(self, request, response):
        print("\033[94m", "#" * 30, "\033[0m")
        time_threshold = 0.03
        for query in connection.queries:
            if float(query["time"]) > time_threshold:
                print("\033[93m", query, "\n", "-" * 30, "\033[0m")
            else:
                print(query, "\n", "-" * 30)
        return response
