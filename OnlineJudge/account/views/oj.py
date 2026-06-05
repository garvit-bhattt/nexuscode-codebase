import os
from datetime import timedelta
from importlib import import_module

import qrcode
from django.conf import settings
from django.core.cache import cache
from django.contrib import auth
from django.template.loader import render_to_string
from django.utils.decorators import method_decorator
from django.utils.timezone import now
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_exempt
from otpauth import OtpAuth

from problem.models import Problem
from utils.constants import ContestRuleType
from options.options import SysOptions
from utils.api import APIView, validate_serializer, CSRFExemptAPIView
from utils.captcha import Captcha
from utils.throttling import throttle, AuthThrottle, is_noid_request
from utils.shortcuts import rand_str, img2base64, datetime2str
from utils.rate_limiting import rate_limit
from utils.captcha import require_captcha as require_captcha_new, captcha_validator
from utils.security_logger import security_logger
from ..decorators import login_required
from ..models_activity import AdminActivityLog
from ..models import User, UserProfile, AdminType
from ..serializers import (ApplyResetPasswordSerializer, ResetPasswordSerializer,
                           UserChangePasswordSerializer, UserLoginSerializer,
                           UserRegisterSerializer, UsernameOrEmailCheckSerializer,
                           RankInfoSerializer, UserChangeEmailSerializer, SSOSerializer, EmailVerifySerializer)
from ..serializers import (TwoFactorAuthCodeSerializer, UserProfileSerializer,
                           EditUserProfileSerializer, ImageUploadForm)
from ..tasks import send_email_async


class UserProfileAPI(APIView):
    @method_decorator(ensure_csrf_cookie)
    def get(self, request, **kwargs):
        """
        判断是否登录， 若登录返回用户信息
        """
        user = request.user
        # print(f"[Debug] Profile API: user={user.username if user.is_authenticated else 'Anonymous'}, auth={user.is_authenticated}")
        if not user.is_authenticated:
            return self.success()
        show_real_name = False
        username = request.GET.get("username")
        try:
            if username:
                user = User.objects.get(username=username, is_disabled=False)
            else:
                user = request.user
                show_real_name = True
        except User.DoesNotExist:
            return self.error("User does not exist")

        try:
            profile = user.userprofile
        except UserProfile.DoesNotExist:
            profile = UserProfile.objects.create(user=user)
            
        # Check and update streak expiry on profile load
        from datetime import timedelta
        from django.utils.timezone import now as dj_now
        current_now = dj_now()
        today = current_now.date()
        yesterday = today - timedelta(days=1)
        if profile.last_activity_date and profile.last_activity_date < yesterday:
            profile.current_streak = 0
            profile.save(update_fields=['current_streak'])
            
        # Lazy Rank Snapshot for Delta
        from django.utils.timezone import now as dj_now
        current_now = dj_now()
        # Cache rank for 1 hour to prevent constant recalculation if user refreshes profile
        cache_key = f"user_rank_{user.id}"
        current_rank = cache.get(cache_key)
        
        if current_rank is None or not profile.rank_updated_at or profile.rank_updated_at.date() < current_now.date():
            from account.models import AdminType
            from django.db.models import Q
            current_rank = UserProfile.objects.filter(
                user__admin_type=AdminType.REGULAR_USER,
                user__is_disabled=False
            ).filter(
                Q(accepted_number__gt=profile.accepted_number) |
                Q(accepted_number=profile.accepted_number, submission_number__lt=profile.submission_number)
            ).count() + 1
            
            profile.previous_rank = current_rank
            profile.rank_updated_at = current_now
            profile.save(update_fields=['previous_rank', 'rank_updated_at'])
            cache.set(cache_key, current_rank, 3600)
            
        return self.success(UserProfileSerializer(profile, show_real_name=show_real_name).data)

    @validate_serializer(EditUserProfileSerializer)
    @login_required
    def put(self, request):
        data = request.data
        user_profile, _ = UserProfile.objects.get_or_create(user=request.user)
        for k, v in data.items():
            setattr(user_profile, k, v)
        user_profile.save()
        return self.success(UserProfileSerializer(user_profile, show_real_name=True).data)


class AvatarUploadAPI(APIView):
    request_parsers = ()

    @login_required
    def post(self, request):
        form = ImageUploadForm(request.POST, request.FILES)
        if form.is_valid():
            avatar = form.cleaned_data["image"]
        else:
            return self.error("Invalid file content")
        if avatar.size > 2 * 1024 * 1024:
            return self.error("Picture is too large")
        suffix = os.path.splitext(avatar.name)[-1].lower()
        if suffix not in [".gif", ".jpg", ".jpeg", ".bmp", ".png"]:
            return self.error("Unsupported file format")

        name = rand_str(10) + suffix
        with open(os.path.join(settings.AVATAR_UPLOAD_DIR, name), "wb") as img:
            for chunk in avatar:
                img.write(chunk)
        user_profile, _ = UserProfile.objects.get_or_create(user=request.user)

        user_profile.avatar = f"{settings.AVATAR_URI_PREFIX}/{name}"
        user_profile.save()
        return self.success("Succeeded")


class TwoFactorAuthAPI(APIView):
    @login_required
    def get(self, request):
        """
        Get QR code
        """
        user = request.user
        if user.two_factor_auth:
            return self.error("2FA is already turned on")
        token = rand_str()
        user.tfa_token = token
        user.save()

        label = f"{SysOptions.website_name_shortcut}:{user.username}"
        image = qrcode.make(OtpAuth(token).to_uri("totp", label, SysOptions.website_name.replace(" ", "")))
        return self.success(img2base64(image))

    @login_required
    @validate_serializer(TwoFactorAuthCodeSerializer)
    def post(self, request):
        """
        Open 2FA
        """
        code = request.data["code"]
        user = request.user
        if OtpAuth(user.tfa_token).valid_totp(code):
            user.two_factor_auth = True
            user.save()
            return self.success("Succeeded")
        else:
            return self.error("Invalid code")

    @login_required
    @validate_serializer(TwoFactorAuthCodeSerializer)
    def put(self, request):
        code = request.data["code"]
        user = request.user
        if not user.two_factor_auth:
            return self.error("2FA is already turned off")
        if OtpAuth(user.tfa_token).valid_totp(code):
            user.two_factor_auth = False
            user.save()
            return self.success("Succeeded")
        else:
            return self.error("Invalid code")


class CheckTFARequiredAPI(CSRFExemptAPIView):
    @validate_serializer(UsernameOrEmailCheckSerializer)
    def post(self, request):
        """
        Check TFA is required
        """
        data = request.data
        result = False
        if data.get("username"):
            try:
                user = User.objects.get(username=data["username"])
                result = user.two_factor_auth
            except User.DoesNotExist:
                pass
        return self.success({"result": result})


class UserLoginAPI(CSRFExemptAPIView):
    @rate_limit('login', key_types=['ip', 'user', 'ip_user'], methods=['POST'])
    @validate_serializer(UserLoginSerializer)
    def post(self, request):
        """
        User login api
        """
        data = request.data
        username = str(data.get("username", "")).strip().lower()
        candidate_user = User.objects.filter(username=username).first() if username else None

        auth_throttle = AuthThrottle(request, action="login", username=username, user=candidate_user)
        print(f"[AuthDebug] user={username}, is_noid={auth_throttle.noid}, token={request.META.get('HTTP_X_NOID_TOKEN', 'MISSING')[:10]}...")
        blocked = auth_throttle.enforce()
        if blocked:
            return self.error(msg=blocked["msg"], err=blocked["err"])

        # Progressive CAPTCHA check - required after 3 failed attempts
        if captcha_validator.enabled and captcha_validator.is_required(request, 'login'):
            captcha_token = data.get("captcha_token")
            if captcha_token:
                # Use new multi-provider CAPTCHA
                try:
                    ip = captcha_validator._get_client_ip(request)
                    is_valid, score = captcha_validator.verify(captcha_token, ip, 'login')
                    if not is_valid:
                        return self.error("Invalid CAPTCHA")
                except Exception as e:
                    return self.error(f"CAPTCHA verification failed: {str(e)}")
            else:
                # CAPTCHA is required but not provided
                return self.error("CAPTCHA verification required after multiple failed attempts")

        progressive = auth_throttle.check_progressive_controls(captcha_value=data.get("captcha"), user=candidate_user)
        if progressive:
            return self.error(msg=progressive["msg"], err=progressive["err"])

        user = auth.authenticate(username=data["username"], password=data["password"])
        # None is returned if username or password is wrong
        if user:
            if user.is_disabled:
                AdminActivityLog.log(request, 'LOGIN_FAILED', 'User', user.id, user.username, {'reason': 'Account disabled'})
                security_logger.log_auth_failure(request, 'account_disabled', username=user.username)
                auth_throttle.on_login_failed()
                # Record failure for progressive CAPTCHA
                ip = captcha_validator._get_client_ip(request)
                captcha_validator.record_failure(ip)
                return self.error("Your account has been disabled")
            if not user.two_factor_auth:
                auth.login(request, user)
                auth_throttle.on_login_success()
                # Clear failure count on successful login
                ip = captcha_validator._get_client_ip(request)
                captcha_validator.clear_failures(ip)
                AdminActivityLog.log(request, 'LOGIN', 'User', user.id, user.username)
                security_logger.log_login_success(request, user.username, tfa_used=False)
                return self.success("Succeeded")

            # `tfa_code` not in post data
            if user.two_factor_auth and "tfa_code" not in data:
                return self.error("tfa_required")

            if OtpAuth(user.tfa_token).valid_totp(data["tfa_code"]):
                auth.login(request, user)
                auth_throttle.on_login_success()
                # Clear failure count on successful login
                ip = captcha_validator._get_client_ip(request)
                captcha_validator.clear_failures(ip)
                AdminActivityLog.log(request, 'LOGIN', 'User', user.id, user.username, {'tfa': True})
                security_logger.log_login_success(request, user.username, tfa_used=True)
                return self.success("Succeeded")
            else:
                AdminActivityLog.log(request, 'LOGIN_FAILED', 'User', user.id, user.username, {'reason': 'Invalid TFA code'})
                security_logger.log_auth_failure(request, 'invalid_tfa_code', username=user.username)
                auth_throttle.on_login_failed()
                # Record failure for progressive CAPTCHA
                ip = captcha_validator._get_client_ip(request)
                captcha_validator.record_failure(ip)
                return self.error("Invalid two factor verification code")
        else:
            AdminActivityLog.log(request, 'LOGIN_FAILED', '', '', data.get('username', 'Unknown'), {'reason': 'Invalid credentials'})
            security_logger.log_auth_failure(request, 'invalid_credentials', username=data.get('username'))
            auth_throttle.on_login_failed()
            # Record failure for progressive CAPTCHA
            ip = captcha_validator._get_client_ip(request)
            captcha_validator.record_failure(ip)
            return self.error("Invalid username or password")


class TokenLoginAPI(CSRFExemptAPIView):
    def post(self, request):
        token = request.data.get("token")
        if not token:
            return self.error("Token required")
        
        cache_key = f"contest_launch_token:{token}"
        data = cache.get(cache_key)
        if not data:
            return self.error("Invalid or expired token")
        
        user_id = data.get("user_id")
        contest_id = data.get("contest_id")
        
        try:
            user = User.objects.get(id=user_id, is_disabled=False)
        except User.DoesNotExist:
            return self.error("User not found or disabled")
            
        # Authentication successful via token
        auth.login(request, user)
        # Clear token after use (one-time use)
        cache.delete(cache_key)
        
        AdminActivityLog.log(request, 'LOGIN_TOKEN', 'User', user.id, user.username, {'contest_id': contest_id})
        
        user_profile, _ = UserProfile.objects.get_or_create(user=user)
        return self.success(UserProfileSerializer(user_profile, show_real_name=True).data)


class SupabaseLoginAPI(CSRFExemptAPIView):
    def post(self, request):
        data = request.data
        supabase_id = data.get("supabase_id")
        email = data.get("email")

        if not supabase_id:
            return self.error("Supabase ID required")

        try:
            # Try to find the user by supabase_id
            user = User.objects.get(supabase_id=supabase_id)
        except User.DoesNotExist:
            # Fallback: link existing user by email if not linked yet
            user = User.objects.filter(email=email).first()
            if user:
                user.supabase_id = supabase_id
                user.save(update_fields=['supabase_id'])
            else:
                # Create new user if not found
                # Use email prefix as username, ensure uniqueness
                username_base = email.split("@")[0].lower()
                username = username_base
                counter = 1
                while User.objects.filter(username=username).exists():
                    username = f"{username_base}_{counter}"
                    counter += 1
                
                user = User.objects.create(
                    username=username,
                    email=email,
                    supabase_id=supabase_id
                )
                UserProfile.objects.get_or_create(user=user)

        if user.is_disabled:
            return self.error("Your account has been disabled")

        # Create session
        auth.login(request, user, backend='django.contrib.auth.backends.ModelBackend')
        AdminActivityLog.log(request, 'LOGIN_SUPABASE', 'User', user.id, user.username)
        return self.success("Succeeded")


class ProctorHeartbeatAPI(CSRFExemptAPIView):
    @login_required
    def post(self, request):
        data = request.data
        contest_id = data.get("contest_id")
        if not contest_id:
            return self.error("Contest ID required")
            
        # Update ContestAttempt for the dashboard
        from contest.models import ContestAttempt
        from django.utils.timezone import now as dj_now
        
        attempt = ContestAttempt.objects.filter(user=request.user, contest_id=contest_id).first()
        if attempt:
            attempt.last_heartbeat = dj_now()
            
            # Persist the latest switch count from the client (Strictly non-decreasing to prevent cheat resets)
            try:
                current_switches = int(data.get('switch_count')) if data.get('switch_count') is not None else None
            except (ValueError, TypeError):
                current_switches = None
                
            if current_switches is not None and current_switches > attempt.fullscreen_exit_count:
                attempt.fullscreen_exit_count = current_switches
            
            # If VM detected, ensure it's recorded in violations if not already present as metadata
            is_vm = data.get('is_vm', False)
            flagged_apps = data.get('flagged_apps', [])
            
            # Safe initialization for JSONField (could be None from db)
            if attempt.violations is None:
                attempt.violations = []
                
            # Simple way to persist VM/Flagged status without new fields: 
            # We can use a 'system_audit' entry in violations
            system_entry = next((v for v in attempt.violations if isinstance(v, dict) and v.get('type') == 'system_audit'), None)
            if not system_entry:
                system_entry = {'type': 'system_audit', 'first_seen': datetime2str(dj_now())}
                attempt.violations.append(system_entry)
            
            system_entry['is_vm'] = is_vm
            system_entry['flagged_apps'] = flagged_apps
            system_entry['last_updated'] = datetime2str(dj_now())
            attempt.save(update_fields=['last_heartbeat', 'violations', 'fullscreen_exit_count'])

        AdminActivityLog.log(request, 'PROCTOR_HEARTBEAT', 'Contest', contest_id, request.user.username, {
            'contest_id': contest_id,
            'user_id': request.user.id,
            'is_vm': data.get('is_vm'),
            'flagged_apps': data.get('flagged_apps'),
            'switch_count': data.get('switch_count'),
            'os': data.get('os')
        })
        
        return self.success("Heartbeat recorded")


class UserLogoutAPI(APIView):
    def get(self, request):
        if request.user.is_authenticated:
            AdminActivityLog.log(request, 'LOGOUT', 'User', request.user.id, request.user.username)
        # Explicitly flush the session before logout
        request.session.flush()
        auth.logout(request)
        response = self.success()
        response.delete_cookie('sessionid')
        response.delete_cookie('csrftoken')
        return response


class UsernameOrEmailCheck(APIView):
    @validate_serializer(UsernameOrEmailCheckSerializer)
    def post(self, request):
        """
        check username or email is duplicate
        """
        data = request.data
        # True means already exist.
        result = {
            "username": False,
            "email": False
        }
        if data.get("username"):
            result["username"] = User.objects.filter(username=data["username"].lower()).exists()
        if data.get("email"):
            result["email"] = User.objects.filter(email=data["email"].lower()).exists()
        return self.success(result)


class UserRegisterAPI(CSRFExemptAPIView):
    @rate_limit('register', key_types=['ip', 'global'], methods=['POST'])
    @throttle(capacity=5, fill_rate=0.1)
    @validate_serializer(UserRegisterSerializer)
    def post(self, request):
        """
        User register api
        """
        if not SysOptions.allow_register:
            return self.error("Register function has been disabled by admin")

        data = request.data
        data["username"] = data["username"].lower()
        data["email"] = data["email"].lower()

        auth_throttle = AuthThrottle(request, action="register", username=data["username"])
        blocked = auth_throttle.enforce()
        if blocked:
            return self.error(msg=blocked["msg"], err=blocked["err"])

        # CAPTCHA validation - support both old and new systems
        # Skip captcha for noid requests
        if not is_noid_request(request):
            # Try new CAPTCHA system first if enabled
            if captcha_validator.enabled and captcha_validator.is_required(request, 'register'):
                captcha_token = data.get("captcha_token")
                if captcha_token:
                    # Use new multi-provider CAPTCHA
                    try:
                        ip = captcha_validator._get_client_ip(request)
                        is_valid, score = captcha_validator.verify(captcha_token, ip, 'register')
                        if not is_valid:
                            return self.error("Invalid CAPTCHA")
                    except Exception as e:
                        return self.error(f"CAPTCHA verification failed: {str(e)}")
                else:
                    # Fall back to old image-based CAPTCHA
                    captcha = Captcha(request)
                    if not captcha.check(data.get("captcha")):
                        return self.error("Invalid captcha")
            else:
                # Use old image-based CAPTCHA
                captcha = Captcha(request)
                if not captcha.check(data.get("captcha")):
                    return self.error("Invalid captcha")
        
        if User.objects.filter(username=data["username"]).exists():
            security_logger.log_registration_failure(request, 'username_exists', username=data["username"])
            return self.error("Username already exists")
        if User.objects.filter(email=data["email"]).exists():
            security_logger.log_registration_failure(request, 'email_exists', email=data["email"])
            return self.error("Email already exists")
        user = User.objects.create(username=data["username"], email=data["email"])
        user.set_password(data["password"])
        user.save()
        user_profile, _ = UserProfile.objects.get_or_create(user=user)
        if data.get("real_name"):
            user_profile.real_name = data.get("real_name")
            user_profile.save(update_fields=["real_name"])
        # send email verification if smtp configured
        if user.email and SysOptions.smtp_config:
            user.email_verify_token = rand_str()
            from django.utils.timezone import now as dj_now
            from datetime import timedelta
            user.email_verify_token_expire_time = dj_now() + timedelta(hours=24)
            user.save(update_fields=["email_verify_token", "email_verify_token_expire_time"])
            verify_link = f"{SysOptions.website_base_url}/verify-email/{user.email_verify_token}"
            render_data = {"username": user.username, "website_name": SysOptions.website_name, "link": verify_link}
            try:
                from django.template.loader import render_to_string
                email_html = render_to_string("verify_email.html", render_data)
            except Exception:
                # fallback simple html
                email_html = f"<p>Hello {user.username}, click <a href='{verify_link}'>here</a> to verify your email.</p>"
            # Asynchronous send for performance and stability
            send_email_async.send(from_name=SysOptions.website_name_shortcut,
                                  to_email=user.email,
                                  to_name=user.username,
                                  subject="Verify your email",
                                  content=email_html)
        return self.success("Succeeded")

class UserChangeEmailAPI(APIView):
    @validate_serializer(UserChangeEmailSerializer)
    @login_required
    def post(self, request):
        data = request.data
        user = auth.authenticate(username=request.user.username, password=data["password"])
        if user:
            if user.two_factor_auth:
                if "tfa_code" not in data:
                    return self.error("tfa_required")
                if not OtpAuth(user.tfa_token).valid_totp(data["tfa_code"]):
                    return self.error("Invalid two factor verification code")
            data["new_email"] = data["new_email"].lower()
            if User.objects.filter(email=data["new_email"]).exists():
                return self.error("The email is owned by other account")
            user.email = data["new_email"]
            user.save()
            return self.success("Succeeded")
        else:
            return self.error("Wrong password")


class UserChangePasswordAPI(APIView):
    @validate_serializer(UserChangePasswordSerializer)
    @login_required
    def post(self, request):
        """
        User change password api
        """
        data = request.data
        username = request.user.username
        user = auth.authenticate(username=username, password=data["old_password"])
        if user:
            if user.two_factor_auth:
                if "tfa_code" not in data:
                    return self.error("tfa_required")
                if not OtpAuth(user.tfa_token).valid_totp(data["tfa_code"]):
                    return self.error("Invalid two factor verification code")
            user.set_password(data["new_password"])
            user.save()
            return self.success("Succeeded")
        else:
            return self.error("Invalid old password")


class ApplyResetPasswordAPI(APIView):
    @rate_limit('password_reset', key_types=['ip', 'email'], methods=['POST'])
    @validate_serializer(ApplyResetPasswordSerializer)
    def post(self, request):
        if request.user.is_authenticated:
            return self.error("You have already logged in, are you kidding me? ")
        data = request.data
        
        # CAPTCHA validation - support both old and new systems
        # Try new CAPTCHA system first if enabled
        if captcha_validator.enabled and captcha_validator.is_required(request, 'password_reset'):
            captcha_token = data.get("captcha_token")
            if captcha_token:
                # Use new multi-provider CAPTCHA
                try:
                    ip = captcha_validator._get_client_ip(request)
                    is_valid, score = captcha_validator.verify(captcha_token, ip, 'password_reset')
                    if not is_valid:
                        return self.error("Invalid CAPTCHA")
                except Exception as e:
                    return self.error(f"CAPTCHA verification failed: {str(e)}")
            else:
                # Fall back to old image-based CAPTCHA
                captcha = Captcha(request)
                if not captcha.check(data.get("captcha")):
                    return self.error("Invalid captcha")
        else:
            # Use old image-based CAPTCHA
            captcha = Captcha(request)
            if not captcha.check(data.get("captcha")):
                return self.error("Invalid captcha")
        
        try:
            user = User.objects.get(email__iexact=data["email"])
        except User.DoesNotExist:
            security_logger.log_password_reset_request(request, data["email"], success=False)
            return self.error("User does not exist")
        if user.reset_password_token_expire_time and 0 < int(
                (user.reset_password_token_expire_time - now()).total_seconds()) < 20 * 60:
            security_logger.log_password_reset_request(request, data["email"], success=False)
            return self.error("You can only reset password once per 20 minutes")
        user.reset_password_token = rand_str()
        user.reset_password_token_expire_time = now() + timedelta(minutes=20)
        user.save()
        render_data = {
            "username": user.username,
            "website_name": SysOptions.website_name,
            "link": f"{SysOptions.website_base_url}/reset-password/{user.reset_password_token}"
        }
        email_html = render_to_string("reset_password_email.html", render_data)
        send_email_async.send(from_name=SysOptions.website_name_shortcut,
                              to_email=user.email,
                              to_name=user.username,
                              subject="Reset your password",
                              content=email_html)
        security_logger.log_password_reset_request(request, data["email"], success=True)
        return self.success("Succeeded")


class VerifyEmailAPI(APIView):
    @validate_serializer(EmailVerifySerializer)
    def post(self, request):
        token = request.data["token"]
        try:
            user = User.objects.get(email_verify_token=token)
        except User.DoesNotExist:
            return self.error("Invalid token")
        from django.utils.timezone import now as dj_now
        if user.email_verify_token_expire_time and user.email_verify_token_expire_time < dj_now():
            return self.error("Token expired")
        user.email_verified = True
        user.email_verify_token = None
        user.email_verify_token_expire_time = None
        user.save(update_fields=["email_verified", "email_verify_token", "email_verify_token_expire_time"])
        return self.success("Email verified")


class ResetPasswordAPI(APIView):
    @validate_serializer(ResetPasswordSerializer)
    def post(self, request):
        data = request.data
        captcha = Captcha(request)
        if not captcha.check(data["captcha"]):
            return self.error("Invalid captcha")
        try:
            user = User.objects.get(reset_password_token=data["token"])
        except User.DoesNotExist:
            return self.error("Token does not exist")
        if user.reset_password_token_expire_time < now():
            return self.error("Token has expired")
        user.reset_password_token = None
        user.two_factor_auth = False
        user.set_password(data["password"])
        user.save()
        return self.success("Succeeded")


class SessionManagementAPI(APIView):
    @login_required
    def get(self, request):
        engine = import_module(settings.SESSION_ENGINE)
        session_store = engine.SessionStore
        current_session = request.session.session_key
        session_keys = request.user.session_keys
        result = []
        modified = False
        for key in session_keys[:]:
            session = session_store(key)
            # session does not exist or is expiry
            if not session._session:
                session_keys.remove(key)
                modified = True
                continue

            s = {}
            if current_session == key:
                s["current_session"] = True
            s["ip"] = session["ip"]
            s["user_agent"] = session["user_agent"]
            s["last_activity"] = datetime2str(session["last_activity"])
            s["session_key"] = key
            result.append(s)
        if modified:
            request.user.save()
        return self.success(result)

    @login_required
    def delete(self, request):
        session_key = request.GET.get("session_key")
        if not session_key:
            return self.error("Parameter Error")
        request.session.delete(session_key)
        if session_key in request.user.session_keys:
            request.user.session_keys.remove(session_key)
            request.user.save()
            return self.success("Succeeded")
        else:
            return self.error("Invalid session_key")


class UserRankAPI(APIView):
    @throttle(capacity=10, fill_rate=0.5)  # 10 requests burst, 1 request per 2s fill
    def get(self, request):
        rule_type = request.GET.get("rule")
        if rule_type not in ContestRuleType.choices():
            rule_type = ContestRuleType.ACM
        
        page = request.GET.get("page", "1")
        limit = request.GET.get("limit", "10")
        cache_key = f"user_rank_list:{rule_type}:{page}:{limit}"
        
        cached_data = cache.get(cache_key)
        if cached_data:
            return self.success(cached_data)
            
        profiles = UserProfile.objects.filter(user__admin_type=AdminType.REGULAR_USER, user__is_disabled=False) \
            .select_related("user")
        
        if rule_type == ContestRuleType.ACM:
            profiles = profiles.filter(submission_number__gt=0).order_by("-accepted_number", "submission_number")
        else:
            profiles = profiles.filter(total_score__gt=0).order_by("-total_score")
            
        data = self.paginate_data(request, profiles, RankInfoSerializer)
        
        # Cache the paginated result for 5 minutes
        cache.set(cache_key, data, 300)
        
        return self.success(data)


class ProfileProblemDisplayIDRefreshAPI(APIView):
    @login_required
    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        acm_problems = profile.acm_problems_status.get("problems", {})
        oi_problems = profile.oi_problems_status.get("problems", {})
        ids = list(acm_problems.keys()) + list(oi_problems.keys())
        if not ids:
            return self.success()
        display_ids = Problem.objects.filter(id__in=ids, visible=True).values_list("_id", flat=True)
        id_map = dict(zip(ids, display_ids))
        for k, v in acm_problems.items():
            v["_id"] = id_map[k]
        for k, v in oi_problems.items():
            v["_id"] = id_map[k]
        profile.save(update_fields=["acm_problems_status", "oi_problems_status"])
        return self.success()


class OpenAPIAppkeyAPI(APIView):
    @login_required
    def get(self, request):
        # We store the hash, so we can't return the original key.
        # Return a masked version to indicate one exists.
        return self.success(request.user.open_api_appkey and "******")
    def post(self, request):
        user = request.user
        if not user.open_api:
            return self.error("OpenAPI function is truned off for you")
        import hashlib
        raw_key = rand_str()
        hashed_key = hashlib.sha256(raw_key.encode("utf-8")).hexdigest()
        user.open_api_appkey = hashed_key
        user.save()
        return self.success({"appkey": raw_key})


class SSOAPI(CSRFExemptAPIView):
    @login_required
    def get(self, request):
        token = rand_str()
        request.user.auth_token = token
        request.user.save()
        return self.success({"token": token})

    @method_decorator(csrf_exempt)
    @validate_serializer(SSOSerializer)
    def post(self, request):
        try:
            user = User.objects.get(auth_token=request.data["token"])
        except User.DoesNotExist:
            return self.error("User does not exist")
        profile, _ = UserProfile.objects.get_or_create(user=user)
        return self.success({"username": user.username, "avatar": profile.avatar, "admin_type": user.admin_type})


class UserSubmissionHeatmapAPI(APIView):
    def get(self, request):
        username = request.GET.get("username")
        if not username:
            return self.error("Username is required")
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return self.error("User does not exist")
        
        # Get submissions for the last year
        end_date = now()
        start_date = end_date - timedelta(days=365)
        
        # We need to import Submission here to avoid circular imports if possible, 
        # or check if it's already imported. It is not imported in the file snippet I saw.
        from submission.models import Submission
        
        from django.db.models.functions import TruncDate
        from django.db.models import Count
        
        # Aggregate by date directly in the database (Fix scalability issue)
        heatmap_data = Submission.objects.filter(
            user_id=user.id, 
            create_time__gte=start_date
        ).annotate(date=TruncDate('create_time')).values('date').annotate(count=Count('id')).order_by('date')
        
        # Format for ECharts: [[date, count], ...]
        data = [[item['date'].strftime('%Y-%m-%d'), item['count']] for item in heatmap_data]
        return self.success(data)
