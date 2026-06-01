import os
from importlib import import_module
from django.conf import settings
from django.db import connection
from django.utils.timezone import now
from django.utils.deprecation import MiddlewareMixin

from utils.api import JSONResponse
from account.models import User


class NoidAuthMiddleware(MiddlewareMixin):
    def process_request(self, request):
        # Avoid circular import
        from utils.throttling import is_noid_request
        if is_noid_request(request):
            username = request.META.get("HTTP_X_NOID_USERNAME")
            # print(f"[NoidAuth] Detected noid request: user={username}, path={request.path}")
            if username:
                try:
                    # Auto-login the Noid user
                    request.user = User.objects.get(username=username, is_disabled=False)
                    # Bypass CSRF
                    request.csrf_processing_done = True
                except User.DoesNotExist:
                    pass
            else:
                # Even without username, if token is valid, bypass CSRF
                request.csrf_processing_done = True
        return None


class OAuthHostFixMiddleware(MiddlewareMixin):
    def process_request(self, request):
        host = request.META.get("HTTP_HOST")
        if host == "backend:8000":
            request.META["HTTP_HOST"] = "localhost:8000"
        return None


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
            session_engine = import_module(settings.SESSION_ENGINE)
            session_store = session_engine.SessionStore
            max_sessions = max(1, int(os.environ.get("MAX_ACTIVE_USER_SESSIONS", "2")))
            
            # Throttle last_activity updates to once per 60 seconds
            last_activity = session.get("last_activity")
            current_time = now()
            
            if not last_activity or (current_time - last_activity).total_seconds() > 60:
                session["user_agent"] = request.META.get("HTTP_USER_AGENT", "")[:500]
                session["ip"] = request.ip
                session["last_activity"] = current_time

                # Check if session key needs to be added to user's session list,
                # prune stale sessions, and enforce max active sessions.
                user_sessions = list(request.user.session_keys or [])
                active_sessions = []
                sessions_changed = False

                for key in user_sessions:
                    stored_session = session_store(key)
                    if stored_session._session:
                        active_sessions.append(key)
                    else:
                        sessions_changed = True

                if session.session_key:
                    if session.session_key in active_sessions:
                        active_sessions.remove(session.session_key)
                    active_sessions.append(session.session_key)

                if len(active_sessions) > max_sessions:
                    stale_keys = active_sessions[:-max_sessions]
                    active_sessions = active_sessions[-max_sessions:]
                    for key in stale_keys:
                        try:
                            session_store(key).delete()
                        except Exception:
                            pass
                    sessions_changed = True

                if active_sessions != user_sessions:
                    request.user.session_keys = active_sessions
                    request.user.save(update_fields=["session_keys"])
                elif sessions_changed:
                    request.user.session_keys = active_sessions
                    request.user.save(update_fields=["session_keys"])


class AdminRoleRequiredMiddleware(MiddlewareMixin):
    def process_request(self, request):
        path = request.path_info
        if path.startswith("/admin/") or path.startswith("/api/admin/"):
            # Allow noid engine token to bypass this middleware for noid-specific endpoints
            bot_token = request.META.get("HTTP_X_NOID_TOKEN")
            expected_token = os.environ.get("NOID_TOKEN", "nexuscode-noid-secret-123")
            
            if bot_token == expected_token and "/noid/" in path:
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
