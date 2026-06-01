import hashlib
import json
import os
import re
import shutil
import smtplib
import time
from datetime import datetime, timedelta

import pytz
import redis
import requests
from django.conf import settings
from django.utils import timezone
from django.core.cache import cache
from django.db.models import Count, Q, Avg, F, Max, ExpressionWrapper, FloatField
from django.db.models.functions import TruncDate, TruncMinute, TruncHour, Cast
from requests.exceptions import RequestException

from account.decorators import admin_role_required, super_admin_required
from account.models import User, AdminType, NoidUserOverride, UserProfile
from contest.models import Contest, ContestAttempt
from judge.dispatcher import process_pending_task
from judge.tasks import process_pending_task_task
from options.options import SysOptions
from problem.models import Problem
from submission.models import Submission, JudgeStatus
from utils.api import APIView, CSRFExemptAPIView, validate_serializer
from utils.shortcuts import send_email, get_env
from utils.xss_filter import XSSHtml
from .models import JudgeServer
from .serializers import (CreateEditWebsiteConfigSerializer,

                          CreateSMTPConfigSerializer, EditSMTPConfigSerializer,
                          JudgeServerHeartbeatSerializer,
                          JudgeServerSerializer, TestSMTPConfigSerializer, EditJudgeServerSerializer)


def normalize_static_cdn_host(value):
    host = str(value or "").strip()
    if not host or "__STATIC_CDN_HOST__" in host:
        return ""
    return host.strip("/")


class SMTPAPI(APIView):
    @admin_role_required
    def get(self, request):
        smtp = SysOptions.smtp_config
        if not smtp:
            return self.success(None)
        smtp.pop("password")
        return self.success(smtp)

    @super_admin_required
    @validate_serializer(CreateSMTPConfigSerializer)
    def post(self, request):
        SysOptions.smtp_config = request.data
        return self.success()

    @super_admin_required
    @validate_serializer(EditSMTPConfigSerializer)
    def put(self, request):
        smtp = SysOptions.smtp_config
        data = request.data
        for item in ["server", "port", "email", "tls"]:
            smtp[item] = data[item]
        if "password" in data:
            smtp["password"] = data["password"]
        SysOptions.smtp_config = smtp
        return self.success()


class SMTPTestAPI(APIView):
    @super_admin_required
    @validate_serializer(TestSMTPConfigSerializer)
    def post(self, request):
        if not SysOptions.smtp_config:
            return self.error("Please setup SMTP config at first")
        try:
            send_email(smtp_config=SysOptions.smtp_config,
                       from_name=SysOptions.website_name_shortcut,
                       to_name=request.user.username,
                       to_email=request.data["email"],
                       subject="You have successfully configured SMTP",
                       content="You have successfully configured SMTP")
        except smtplib.SMTPResponseException as e:
            # guess error message encoding
            msg = b"Failed to send email"
            try:
                msg = e.smtp_error
                # qq mail
                msg = msg.decode("gbk")
            except Exception:
                msg = msg.decode("utf-8", "ignore")
            return self.error(msg)
        except Exception as e:
            msg = str(e)
            return self.error(msg)
        return self.success()


class WebsiteConfigAPI(APIView):
    def get(self, request):
        ret = {key: getattr(SysOptions, key) for key in
               ["website_base_url", "website_name", "website_name_shortcut",
        "website_footer", "jitsi_domain", "allow_register", "submission_list_show_all"]}
        ret["jitsi_domain"] = ""
        return self.success(ret)

    @super_admin_required
    @validate_serializer(CreateEditWebsiteConfigSerializer)
    def post(self, request):
        for k, v in request.data.items():
            if k == "website_footer":
                with XSSHtml() as parser:
                    v = parser.clean(v)
            elif k == "jitsi_domain":
                v = ""
            setattr(SysOptions, k, v)
        return self.success()





class HealthCheckAPI(CSRFExemptAPIView):
    """
    DB-free health check for load balancers
    """
    def get(self, request):
        return self.success("pong")


class JudgeServerAPI(APIView):
    @admin_role_required
    def get(self, request):
        servers = JudgeServer.objects.all().order_by("-last_heartbeat")
        return self.success({"token": SysOptions.judge_server_token,
                             "servers": JudgeServerSerializer(servers, many=True).data})

    @admin_role_required
    def delete(self, request):
        hostname = request.GET.get("hostname")
        if hostname:
            JudgeServer.objects.filter(hostname=hostname).delete()
        return self.success()

    @validate_serializer(EditJudgeServerSerializer)
    @super_admin_required
    def put(self, request):
        is_disabled = request.data.get("is_disabled", False)
        JudgeServer.objects.filter(id=request.data["id"]).update(is_disabled=is_disabled)
        if not is_disabled:
            process_pending_task()
        return self.success()


class JudgeServerHeartbeatAPI(CSRFExemptAPIView):
    @validate_serializer(JudgeServerHeartbeatSerializer)
    def post(self, request):
        data = request.data
        client_token = request.META.get("HTTP_X_JUDGE_SERVER_TOKEN")
        if hashlib.sha256(SysOptions.judge_server_token.encode("utf-8")).hexdigest() != client_token:
            return self.error("Invalid token")

        try:
            server = JudgeServer.objects.get(hostname=data["hostname"])
            server.judger_version = data["judger_version"]
            server.cpu_core = data["cpu_core"]
            server.memory_usage = data["memory"]
            server.cpu_usage = data["cpu"]
            server.service_url = data["service_url"]
            server.ip = request.ip
            server.last_heartbeat = timezone.now()
            server.save(update_fields=["judger_version", "cpu_core", "memory_usage", "service_url", "ip", "last_heartbeat"])
        except JudgeServer.DoesNotExist:
            JudgeServer.objects.create(hostname=data["hostname"],
                                       judger_version=data["judger_version"],
                                       cpu_core=data["cpu_core"],
                                       memory_usage=data["memory"],
                                       cpu_usage=data["cpu"],
                                       ip=request.META["REMOTE_ADDR"],
                                       service_url=data["service_url"],
                                       last_heartbeat=timezone.now(),
                                       )
        # Decoupled: Send to background task to avoid heartbeat timeouts
        process_pending_task_task.send()

        return self.success()


class LanguagesAPI(APIView):
    def get(self, request):
        return self.success({"languages": SysOptions.languages, "spj_languages": SysOptions.spj_languages})


class TestCasePruneAPI(APIView):
    @admin_role_required
    def get(self, request):
        """
        return orphan test_case list
        """
        ret_data = []
        dir_to_be_removed = self.get_orphan_ids()

        # return an iterator
        for d in os.scandir(settings.TEST_CASE_DIR):
            if d.name in dir_to_be_removed:
                ret_data.append({"id": d.name, "create_time": d.stat().st_mtime})
        return self.success(ret_data)

    @admin_role_required
    def delete(self, request):
        test_case_id = request.GET.get("id")
        if test_case_id:
            self.delete_one(test_case_id)
            return self.success()
        for id in self.get_orphan_ids():
            self.delete_one(id)
        return self.success()

    @staticmethod
    def get_orphan_ids():
        db_ids = Problem.objects.all().values_list("test_case_id", flat=True)
        disk_ids = os.listdir(settings.TEST_CASE_DIR)
        test_case_re = re.compile(r"^[a-zA-Z0-9]{32}$")
        disk_ids = filter(lambda f: test_case_re.match(f), disk_ids)
        return list(set(disk_ids) - set(db_ids))

    @staticmethod
    def delete_one(id):
        test_case_dir = os.path.join(settings.TEST_CASE_DIR, id)
        if os.path.isdir(test_case_dir):
            shutil.rmtree(test_case_dir, ignore_errors=True)


class ReleaseNotesAPI(APIView):
    def get(self, request):
        try:
            resp = requests.get("https://raw.githubusercontent.com/QingdaoU/OnlineJudge/master/docs/data.json?_=" + str(time.time()),
                                timeout=3)
            releases = resp.json()
        except (RequestException, ValueError):
            return self.success()
        with open("docs/data.json", "r") as f:
            local_version = json.load(f)["update"][0]["version"]
        releases["local_version"] = local_version
        return self.success(releases)


class DashboardInfoAPI(APIView):
    @admin_role_required
    def get(self, request):
        user = request.user
        is_super_admin = user.is_super_admin()
        
        cache_key = f"admin_dashboard_info_{user.id}" if not is_super_admin else "admin_dashboard_info_global"
        data = cache.get(cache_key)
        if data:
            return self.success(data)

        today = datetime.today()
        # Initial querysets
        users_qs = User.objects.all()
        submissions_qs = Submission.objects.all()
        contests_qs = Contest.objects.all()

        if not is_super_admin:
            managed_batches = user.get_managed_batches()
            # Scope users to those in managed batches
            users_qs = users_qs.filter(userprofile__batches__in=managed_batches).distinct()
            # Scope submissions to those users
            user_ids = users_qs.values_list("id", flat=True)
            submissions_qs = submissions_qs.filter(user_id__in=user_ids)
            # Scope contests to those targeting managed batches
            contests_qs = contests_qs.filter(target_batches__in=managed_batches).distinct()

        # Use IST for "Today" metrics as requested by user (+05:30)
        tz_ist = pytz.timezone('Asia/Kolkata')
        now_ist = timezone.now().astimezone(tz_ist)
        start_of_today_ist = now_ist.replace(hour=0, minute=0, second=0, microsecond=0)
        
        today_submission_count = submissions_qs.filter(create_time__gte=start_of_today_ist).count()
        recent_contest_count = contests_qs.exclude(end_time__lt=timezone.now()).count()
        
        # Judge servers are system-wide, but we might hide them for regular admins later in the UI
        heartbeat_threshold = timezone.now() - timedelta(seconds=10)
        judge_server_count = JudgeServer.objects.filter(last_heartbeat__gte=heartbeat_threshold, is_disabled=False).count()

        # Last 14 days statistics
        start_date = timezone.now().date() - timedelta(days=13)
        
        def get_daily_stats(qs):
            stats = qs.filter(create_time__date__gte=start_date) \
                .annotate(date=TruncDate('create_time')) \
                .values('date') \
                .annotate(count=Count('id')) \
                .order_by('date')
            
            stats_dict = {s['date'].strftime('%Y-%m-%d'): s['count'] for s in stats}
            result = []
            for i in range(14):
                date_str = (start_date + timedelta(days=i)).strftime('%Y-%m-%d')
                result.append({'date': date_str, 'count': stats_dict.get(date_str, 0)})
            return result

        # Submission Outcomes
        outcome_stats = submissions_qs.values('result').annotate(count=Count('id'))
        # Language Distribution
        language_stats = submissions_qs.values('language').annotate(count=Count('id'))

        # Problems
        problem_count = Problem.objects.filter(visible=True).count()
        total_problem_count = Problem.objects.count()
        last_hour = timezone.now() - timedelta(hours=1)

        # --- System Intelligence ---
        # Peak Load Today (Max submissions in 1 minute)
        peak_load = submissions_qs.filter(create_time__gte=start_of_today_ist) \
            .annotate(minute=TruncMinute('create_time')) \
            .values('minute') \
            .annotate(count=Count('id')) \
            .aggregate(max_count=Max('count'))['max_count'] or 0

        # Success Rate
        total_finished = submissions_qs.filter(~Q(result=JudgeStatus.PENDING) & ~Q(result=JudgeStatus.JUDGING)).count()
        ac_count = submissions_qs.filter(result=JudgeStatus.ACCEPTED).count()
        success_rate = (ac_count / total_finished * 100) if total_finished > 0 else 0

        # --- Content & Problem Insights ---
        # High-Failure Problems (Top 3 with lowest AC rate, min 5 submissions)
        high_failure_problems = Problem.objects.annotate(
            total_subs=Count('submission'),
            ac_subs=Count('submission', filter=Q(submission__result=0))
        ).filter(total_subs__gte=5).annotate(
            failure_rate=ExpressionWrapper(1.0 - (Cast(F('ac_subs'), FloatField()) / Cast(F('total_subs'), FloatField())), output_field=FloatField())
        ).order_by('-failure_rate')[:3].values('title', 'failure_rate')

        # Submission-less Problems
        submission_less_count = Problem.objects.filter(submission_number=0).count()

        # --- Noid Swarm Telemetry ---
        noid_ids = NoidUserOverride.objects.values_list('user_id', flat=True)
        total_users = users_qs.count()
        noid_count = users_qs.filter(id__in=noid_ids).count()
        human_count = total_users - noid_count
        
        # Swarm Activity (Noids active in last hour)
        active_noids = submissions_qs.filter(create_time__gte=last_hour, user_id__in=noid_ids).values('user_id').distinct().count()
        
        # Intelligence Growth (Avg submissions per Noid)
        from account.models import UserProfile
        avg_noid_age = UserProfile.objects.filter(user_id__in=noid_ids).aggregate(avg=Avg('submission_number'))['avg'] or 0

        # --- Community & Growth ---
        # Most Active Batch Today
        active_user_ids = submissions_qs.filter(create_time__gte=start_of_today_ist).values_list('user_id', flat=True)
        from account.models import UserProfile
        most_active_batch = UserProfile.objects.filter(user_id__in=active_user_ids) \
            .values('batches__name') \
            .annotate(count=Count('user_id')) \
            .order_by('-count').first()
        active_batch_name = most_active_batch['batches__name'] if most_active_batch else "None"

        # Engagement Hotspots (Hourly Distribution Today)
        hotspots = submissions_qs.filter(create_time__gte=start_of_today_ist) \
            .annotate(hour=TruncHour('create_time')) \
            .values('hour') \
            .annotate(count=Count('id')) \
            .order_by('hour')
        
        hotspots_data = []
        for i in range(24):
            hour_time = start_of_today_ist + timedelta(hours=i)
            count = 0
            for h in hotspots:
                if h['hour'] and h['hour'].hour == hour_time.hour:
                    count = h['count']
                    break
            hotspots_data.append({"hour": hour_time.strftime("%H:00"), "count": count})

        data = {
            "user_count": total_users,
            "total_submission_count": submissions_qs.count(),
            "recent_contest_count": recent_contest_count,
            "today_submission_count": today_submission_count,
            "today_new_users": users_qs.filter(create_time__gte=start_of_today_ist).count(),
            "today_active_users": submissions_qs.filter(create_time__gte=start_of_today_ist).values('user_id').distinct().count(),
            "problem_count": problem_count,
            "total_problem_count": total_problem_count,
            "judge_server_count": judge_server_count if is_super_admin else 0,
            
            # New Metrics
            "avg_wait_time": 0,
            "peak_load": peak_load,
            "success_rate": round(success_rate, 1),
            "high_failure_problems": list(high_failure_problems),
            "submission_less_problems": submission_less_count,
            "noid_ratio": {"noid": noid_count, "human": human_count},
            "active_noids": active_noids,
            "avg_noid_age": round(avg_noid_age, 1),
            "active_batch": active_batch_name,
            "hotspots": hotspots_data,

            "submission_stats": get_daily_stats(submissions_qs),
            "user_stats": get_daily_stats(users_qs),
            "outcome_stats": list(outcome_stats),
            "language_stats": list(language_stats),
            "env": {
                "FORCE_HTTPS": get_env("FORCE_HTTPS", default=False),
                "STATIC_CDN_HOST": normalize_static_cdn_host(
                    get_env("STATIC_CDN_HOST", default="")
                )
            }
        }
        cache.set(cache_key, data, 30)  # Cache for 30 seconds
        return self.success(data)


class QueueHealthAPI(APIView):
    """Returns Dramatiq queue depths and submission pipeline health for the admin dashboard."""

    @admin_role_required
    def get(self, request):
        redis_url = getattr(settings, 'REDIS_URL', 'redis://redis:6379')
        r = None
        queue_data = {}
        try:
            r = redis.Redis.from_url(f"{redis_url}/4", decode_responses=True)
            for queue_name in ['default', 'judge', 'judge0_poll']:
                dramatiq_key = f"dramatiq:{queue_name}"
                queue_len = r.llen(dramatiq_key)
                queue_data[queue_name] = {
                    "pending": queue_len,
                }
        except Exception as e:
            queue_data["error"] = str(e)
        finally:
            if r:
                try:
                    r.close()
                except Exception:
                    pass

        # Submission pipeline stats
        pending_submissions = Submission.objects.filter(result=6).count()  # 6 = Judging/Pending
        waiting_submissions = Submission.objects.filter(result=7).count()  # 7 = Queued

        # Oldest pending submission age (ignoring those > 24h as they are likely stale/crashed)
        cutoff_time = timezone.now() - timedelta(hours=24)
        oldest_pending = Submission.objects.filter(
            Q(result=6) | Q(result=7),
            create_time__gte=cutoff_time
        ).order_by('create_time').values_list('create_time', flat=True).first()

        oldest_age_seconds = None
        if oldest_pending:
            oldest_age_seconds = int((timezone.now() - oldest_pending).total_seconds())

        # SLO assessment
        slo_status = "healthy"
        slo_warnings = []
        total_queue_depth = sum(q.get("pending", 0) for q in queue_data.values() if isinstance(q, dict))
        if total_queue_depth > 50:
            slo_status = "critical"
            slo_warnings.append(f"Total queue depth is {total_queue_depth} (threshold: 50)")
        elif total_queue_depth > 20:
            slo_status = "warning"
            slo_warnings.append(f"Total queue depth is {total_queue_depth} (threshold: 20)")

        if oldest_age_seconds and oldest_age_seconds > 300:
            slo_status = "critical"
            slo_warnings.append(f"Oldest pending submission is {oldest_age_seconds}s old (threshold: 300s)")
        elif oldest_age_seconds and oldest_age_seconds > 120:
            if slo_status != "critical":
                slo_status = "warning"
            slo_warnings.append(f"Oldest pending submission is {oldest_age_seconds}s old (threshold: 120s)")

        return self.success({
            "queues": queue_data,
            "submissions": {
                "pending": pending_submissions,
                "waiting": waiting_submissions,
                "oldest_age_seconds": oldest_age_seconds,
            },
            "slo": {
                "status": slo_status,
                "warnings": slo_warnings,
            }
        })
