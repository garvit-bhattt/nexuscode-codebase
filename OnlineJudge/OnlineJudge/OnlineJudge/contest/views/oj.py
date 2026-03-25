import io
import xlsxwriter
from django.http import HttpResponse
from django.utils.timezone import now
from django.core.cache import cache
from problem.models import Problem
from submission.models import Submission
from utils.api import APIView, validate_serializer
from utils.constants import CacheKey, CONTEST_PASSWORD_SESSION_KEY
from utils.shortcuts import datetime2str, check_is_id
from account.models import AdminType
from account.decorators import login_required, check_contest_permission, check_contest_password
from utils.constants import ContestRuleType, ContestStatus
from django.db.models import Window, F
from django.db.models.functions import Rank
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from ..models import ContestAnnouncement, Contest, OIContestRank, ACMContestRank, ContestAttempt, ContestAttemptProblemStat
from ..serializers import (ContestSerializer, ContestAdminSerializer, 
                             ContestAnnouncementSerializer, ContestPasswordVerifySerializer,
                             OIContestRankSerializer, ACMContestRankSerializer,
                             ContestAttemptSerializer)
from ..utils import check_sovereign_status
class ContestAnnouncementListAPI(APIView):
    @check_contest_permission(check_type="announcements")
    def get(self, request):
        contest_id = request.GET.get("contest_id")
        if not contest_id:
            return self.error("Invalid parameter, contest_id is required")
        data = ContestAnnouncement.objects.select_related("created_by").filter(contest_id=contest_id, visible=True)
        max_id = request.GET.get("max_id")
        if max_id:
            data = data.filter(id__gt=max_id)
        return self.success(ContestAnnouncementSerializer(data, many=True).data)


class ContestAPI(APIView):
    def get(self, request):
        id = request.GET.get("id")
        if not id or not check_is_id(id):
            return self.error("Invalid parameter, id is required")
        try:
            contest = Contest.objects.get(id=id, visible=True)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")
        
        # Add proctoring state if attempt exists
        attempt = None
        if request.user.is_authenticated:
            attempt = ContestAttempt.objects.filter(user=request.user, contest=contest).order_by('-attempt_no').first()
            
        data = ContestSerializer(contest).data
        data["now"] = datetime2str(now())
        if attempt:
            data["attempt"] = ContestAttemptSerializer(attempt).data
            # Add sovereign status for the frontend HUD
            is_valid, error = check_sovereign_status(request.user, contest)
            data["sovereign_status"] = {
                "is_valid": is_valid,
                "error": error
            }
        return self.success(data)


class ContestListAPI(APIView):
    def get(self, request):
        contests = Contest.objects.select_related("created_by").filter(visible=True)
        keyword = request.GET.get("keyword")
        rule_type = request.GET.get("rule_type")
        status = request.GET.get("status")
        if keyword:
            contests = contests.filter(title__contains=keyword)
        if rule_type:
            contests = contests.filter(rule_type=rule_type)
        if status:
            cur = now()
            if status == ContestStatus.CONTEST_NOT_START:
                contests = contests.filter(start_time__gt=cur)
            elif status == ContestStatus.CONTEST_ENDED:
                contests = contests.filter(end_time__lt=cur)
            else:
                contests = contests.filter(start_time__lte=cur, end_time__gte=cur)
        return self.success(self.paginate_data(request, contests, ContestSerializer))


class ContestPasswordVerifyAPI(APIView):
    @validate_serializer(ContestPasswordVerifySerializer)
    @login_required
    def post(self, request):
        data = request.data
        try:
            contest = Contest.objects.get(id=data["contest_id"], visible=True, password__isnull=False)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")
        if not check_contest_password(data["password"], contest.password):
            return self.error("Wrong password or password expired")

        # password verify OK.
        if CONTEST_PASSWORD_SESSION_KEY not in request.session:
            request.session[CONTEST_PASSWORD_SESSION_KEY] = {}
        request.session[CONTEST_PASSWORD_SESSION_KEY][contest.id] = data["password"]
        # https://docs.djangoproject.com/en/dev/topics/http/sessions/#when-sessions-are-saved
        request.session.modified = True
        return self.success(True)


class ContestAccessAPI(APIView):
    @login_required
    def get(self, request):
        contest_id = request.GET.get("contest_id")
        if not contest_id:
            return self.error()
        try:
            contest = Contest.objects.get(id=contest_id, visible=True, password__isnull=False)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")
        session_pass = request.session.get(CONTEST_PASSWORD_SESSION_KEY, {}).get(contest.id)
        return self.success({"access": check_contest_password(session_pass, contest.password)})


class ContestRankAPI(APIView):
    def get_rank(self):
        if self.contest.rule_type == ContestRuleType.ACM:
            return ACMContestRank.objects.filter(contest=self.contest,
                                                 user__admin_type=AdminType.REGULAR_USER,
                                                 user__is_disabled=False).\
                select_related("user").annotate(
                    rank=Window(expression=Rank(), 
                               order_by=[F("accepted_number").desc(), F("total_time").asc()])
                ).order_by("-accepted_number", "total_time")
        else:
            return OIContestRank.objects.filter(contest=self.contest,
                                                user__admin_type=AdminType.REGULAR_USER,
                                                user__is_disabled=False). \
                select_related("user").annotate(
                    rank=Window(expression=Rank(), order_by=F("total_score").desc())
                ).order_by("-total_score")

    def column_string(self, n):
        string = ""
        while n > 0:
            n, remainder = divmod(n - 1, 26)
            string = chr(65 + remainder) + string
        return string

    @check_contest_permission(check_type="ranks")
    def get(self, request):
        download_csv = request.GET.get("download_csv")
        force_refresh = request.GET.get("force_refresh")
        is_contest_admin = request.user.is_authenticated and request.user.is_contest_admin(self.contest)
        if self.contest.rule_type == ContestRuleType.OI:
            serializer = OIContestRankSerializer
        else:
            serializer = ACMContestRankSerializer

        if force_refresh == "1" and is_contest_admin:
            qs = self.get_rank()
        else:
            cache_key = f"{CacheKey.contest_rank_cache}:{self.contest.id}"
            qs = cache.get(cache_key)
            if not qs:
                qs = list(self.get_rank())
                cache.set(cache_key, qs)

        if download_csv:
            data = serializer(qs, many=True, is_contest_admin=is_contest_admin).data
            contest_problems = Problem.objects.filter(contest=self.contest, visible=True).order_by("_id")
            problem_ids = [item.id for item in contest_problems]

            f = io.BytesIO()
            workbook = xlsxwriter.Workbook(f)
            worksheet = workbook.add_worksheet()
            worksheet.write("A1", "User ID")
            worksheet.write("B1", "Username")
            worksheet.write("C1", "Real Name")
            if self.contest.rule_type == ContestRuleType.OI:
                worksheet.write("D1", "Total Score")
                for item in range(contest_problems.count()):
                    worksheet.write(self.column_string(5 + item) + "1", f"{contest_problems[item].title}")
                for index, item in enumerate(data):
                    worksheet.write_string(index + 1, 0, str(item["user"]["id"]))
                    worksheet.write_string(index + 1, 1, item["user"]["username"])
                    worksheet.write_string(index + 1, 2, item["user"]["real_name"] or "")
                    worksheet.write_string(index + 1, 3, str(item["total_score"]))
                    for k, v in item["submission_info"].items():
                        worksheet.write_string(index + 1, 4 + problem_ids.index(int(k)), str(v))
            else:
                worksheet.write("D1", "AC")
                worksheet.write("E1", "Total Submission")
                worksheet.write("F1", "Total Time")
                for item in range(contest_problems.count()):
                    worksheet.write(self.column_string(7 + item) + "1", f"{contest_problems[item].title}")

                for index, item in enumerate(data):
                    worksheet.write_string(index + 1, 0, str(item["user"]["id"]))
                    worksheet.write_string(index + 1, 1, item["user"]["username"])
                    worksheet.write_string(index + 1, 2, item["user"]["real_name"] or "")
                    worksheet.write_string(index + 1, 3, str(item["accepted_number"]))
                    worksheet.write_string(index + 1, 4, str(item["submission_number"]))
                    worksheet.write_string(index + 1, 5, str(item["total_time"]))
                    for k, v in item["submission_info"].items():
                        worksheet.write_string(index + 1, 6 + problem_ids.index(int(k)), str(v["is_ac"]))

            workbook.close()
            f.seek(0)
            response = HttpResponse(f.read())
            response["Content-Disposition"] = f"attachment; filename=content-{self.contest.id}-rank.xlsx"
            response["Content-Type"] = "application/xlsx"
            return response

        search = request.GET.get("search")
        if search:
            if hasattr(qs, "filter"):
                qs = qs.filter(user__username__icontains=search)
            else:
                qs = [item for item in qs if search.lower() in item.user.username.lower()]

        page_qs = self.paginate_data(request, qs)
        page_qs["results"] = serializer(page_qs["results"], many=True, is_contest_admin=is_contest_admin).data
        return self.success(page_qs)


class ContestStartAPI(APIView):
    @login_required
    def post(self, request):
        contest_id = request.data.get('contest_id')
        if not contest_id:
            return self.error('contest_id required')
        try:
            contest = Contest.objects.get(id=contest_id, visible=True)
        except Contest.DoesNotExist:
            return self.error('Contest not found')
        existing = ContestAttempt.objects.filter(user=request.user, contest=contest).order_by('-attempt_no').first()
        
        if existing:
            # Block re-entry if user left without finishing (suspicious behavior)
            # ONLY apply this lock if the contest is still active
            if existing.started and not existing.finished_at and contest.status == ContestStatus.CONTEST_UNDERWAY:
                # They left without submitting - flag and block
                existing.flagged = True
                existing.flagged_reason = 'Attempted re-entry after leaving without submission'
                existing.finished_at = now()  # Auto-close their attempt
                violations = existing.violations if existing.violations else []
                violations.append({
                    'type': 'suspicious_reentry',
                    'timestamp': datetime2str(now()),
                    'details': 'User tried to re-enter contest after leaving without proper submission.'
                })
                existing.violations = violations
                existing.save(update_fields=['flagged', 'flagged_reason', 'finished_at', 'violations'])
                return self.error('Your previous attempt was not properly submitted. It has been flagged for review.')
            
            # If contest ended, silently close the previous open attempt to allow a new one
            if existing.started and not existing.finished_at and contest.status == ContestStatus.CONTEST_ENDED:
                existing.finished_at = now()
                existing.save(update_fields=['finished_at'])
            
            # Block if already finished (no re-entry allowed during active contest)
            if existing.finished_at and contest.status == ContestStatus.CONTEST_UNDERWAY:
                return self.error('You have already submitted this contest. Re-entry is not allowed.')
        
        attempt_no = 1
        if existing:
            # Only allow new attempt if contest ended (practice mode)
            if existing.finished_at and contest.status == ContestStatus.CONTEST_ENDED:
                attempt_no = existing.attempt_no + 1
            else:
                attempt_no = existing.attempt_no
        
        attempt, created = ContestAttempt.objects.get_or_create(user=request.user, contest=contest, attempt_no=attempt_no)
        if not attempt.started:
            # Enforcement: Block start if Sovereign is required but not valid
            is_valid, error_msg = check_sovereign_status(request.user, contest)
            if not is_valid:
                return self.error(error_msg)
                
            attempt.started = True
            attempt.started_at = now()
            attempt.save(update_fields=['started', 'started_at'])
        
        # Handle re-entry check for Sovereign (heartbeat must be active)
        is_valid, error_msg = check_sovereign_status(request.user, contest)
        if not is_valid:
             return self.error(error_msg)

        # preload problem stats rows - optimized with bulk_create (Fix N+1)
        problems = Problem.objects.filter(contest=contest, visible=True).order_by('_id')
        existing_stats = ContestAttemptProblemStat.objects.filter(attempt=attempt).values_list('problem_id', flat=True)
        new_stats = [
            ContestAttemptProblemStat(attempt=attempt, problem=p)
            for p in problems if p.id not in existing_stats
        ]
        if new_stats:
            ContestAttemptProblemStat.objects.bulk_create(new_stats)
        return self.success(ContestAttemptSerializer(attempt).data)


class ContestStopAPI(APIView):
    @login_required
    def post(self, request):
        attempt_id = request.data.get('attempt_id')
        if not attempt_id:
            return self.error('attempt_id required')
        try:
            attempt = ContestAttempt.objects.select_related('contest').get(id=attempt_id, user=request.user)
        except ContestAttempt.DoesNotExist:
            return self.error('Attempt not found')
        
        # Handle flagging
        flagged = request.data.get('flagged', False)
        flagged_reason = request.data.get('flagged_reason', None)
        
        update_fields = []
        if not attempt.finished_at:
            attempt.finished_at = now()
            update_fields.append('finished_at')
        
        if flagged:
            attempt.flagged = True
            attempt.flagged_reason = flagged_reason
            update_fields.extend(['flagged', 'flagged_reason'])
            # Also add to violations log
            violations = attempt.violations if attempt.violations else []
            violations.append({
                'type': 'navigation_exit_flag',
                'timestamp': datetime2str(now()),
                'reason': flagged_reason
            })
            attempt.violations = violations
            update_fields.append('violations')
        
        if update_fields:
            attempt.save(update_fields=update_fields)
        
        return self.success(ContestAttemptSerializer(attempt).data)


class ContestProctorAPI(APIView):
    @login_required
    def post(self, request):
        attempt_id = request.data.get('attempt_id')
        if not attempt_id:
            return self.error('attempt_id required')
        try:
            attempt = ContestAttempt.objects.get(id=attempt_id, user=request.user)
        except ContestAttempt.DoesNotExist:
            return self.error('Attempt not found')
        
        action = request.data.get('action')
        violation_count = request.data.get('violation_count', 0)
        timestamp = request.data.get('timestamp', datetime2str(now()))
        
        if action == 'fullscreen_exit':
            # Increment count
            attempt.fullscreen_exit_count += 1
            
            # Strict Mode: Flag immediately on first violation
            if attempt.fullscreen_exit_count >= 1:
                attempt.flagged = True
                attempt.flagged_reason = 'Proctoring violation detected (Strict Mode)'
                attempt.finished_at = now()  # Immediate Ban/End
                
                # Record detailed violation
                violations = attempt.violations if attempt.violations else []
                violations.append({
                    'type': 'fullscreen_exit',
                    'timestamp': timestamp,
                    'violation_number': attempt.fullscreen_exit_count,
                    'action': 'auto_flagged'
                })
                attempt.violations = violations
                attempt.save(update_fields=['fullscreen_exit_count', 'violations', 'flagged', 'flagged_reason', 'finished_at'])
                
                return self.success({
                    'fullscreen_exit_count': attempt.fullscreen_exit_count,
                    'violations': attempt.violations,
                    'status': 'flagged',
                    'message': 'You have been flagged for a proctoring violation. Contest ended.'
                })
            
            # (Fallback if we allowed warnings, but user requested strict)
            violations = attempt.violations if attempt.violations else []
            violations.append({
                'type': 'fullscreen_exit',
                'timestamp': timestamp,
                'violation_number': attempt.fullscreen_exit_count,
            })
            attempt.violations = violations
            attempt.save(update_fields=['fullscreen_exit_count', 'violations'])
        
        # Handle other violation types
        violation_type = request.data.get('violation_type')
        violation_details = request.data.get('violation_details')
        # Log violation if any
        if violation_type:
            violations = attempt.violations if attempt.violations else []
            violations.append({
                "type": violation_type,
                "details": violation_details,
                "timestamp": str(now()),
                'user_id': request.user.id,
                'username': request.user.username
            })
            attempt.violations = violations
            attempt.save(update_fields=['violations'])
        
        attempt.last_heartbeat = now()
        attempt.save(update_fields=['last_heartbeat'])
        
        return self.success({
            'fullscreen_exit_count': attempt.fullscreen_exit_count,
            'violations': attempt.violations,
            'message': f'Violation recorded. Count: {attempt.fullscreen_exit_count}/5'
        })


class ContestUserOverviewAPI(APIView):
    @login_required
    def get(self, request):
        contest_id = request.GET.get('contest_id')
        if not contest_id:
            return self.error('contest_id required')
        try:
            contest = Contest.objects.get(id=contest_id)
        except Contest.DoesNotExist:
            return self.error('Contest not found')
        attempt = ContestAttempt.objects.filter(user=request.user, contest=contest).order_by('-attempt_no').first()
        if not attempt:
            return self.success(None)

        # Performance Optimization: If already submitted, skip expensive re-calculation
        if attempt.finished_at:
            return self.success(ContestAttemptSerializer(attempt).data)

        # Self-healing: Ensure all visible problems have a stat row
        # This handles cases where problems were added after contest start
        problems = Problem.objects.filter(contest=contest, visible=True).order_by('_id')
        existing_stats = set(attempt.problem_stats.values_list('problem_id', flat=True))
        new_stats = []
        for p in problems:
            if p.id not in existing_stats:
                new_stats.append(ContestAttemptProblemStat(attempt=attempt, problem=p))
        if new_stats:
            ContestAttemptProblemStat.objects.bulk_create(new_stats)
            
        # Refresh stats map
        stats_map = {ps.problem_id: ps for ps in attempt.problem_stats.all()}
        
        # Reset stats in memory to avoid stale accumulation if re-calculating
        for ps in stats_map.values():
            ps.attempts = 0
            ps.best_result = -10 # Reset to NA/-10
            ps.passed_cases = 0
            ps.total_cases = 0
            ps.score = 0
            
        submissions = Submission.objects.filter(user_id=request.user.id, contest=contest).order_by('create_time')
        for sub in submissions:
            ps = stats_map.get(sub.problem_id)
            if not ps:
                continue
            ps.attempts += 1
            # derive passed cases/total cases
            testcase_list = []
            if sub.info and isinstance(sub.info.get('data'), list):
                testcase_list = sub.info['data']
            total_cases = len(testcase_list)
            passed_cases = sum(1 for tc in testcase_list if tc.get('result') == 0)
            # choose best result & score
            ps.total_cases = max(ps.total_cases, total_cases)
            ps.passed_cases = max(ps.passed_cases, passed_cases)
            # status result mapping: prefer AC (0), else PARTIALLY_ACCEPTED (8), else keep previous
            if sub.result == 0:
                ps.best_result = 0
            elif passed_cases > 0 and passed_cases < total_cases:
                if ps.best_result != 0:  # don't overwrite AC
                    ps.best_result = 8
            else:
                if ps.best_result not in (0, 8):
                    ps.best_result = sub.result
            # score compute
            score = 0
            if total_cases > 0:
                score = int(100 * passed_cases / total_cases)
            ps.score = max(ps.score, score)
        
        # Bulk update for performance
        ContestAttemptProblemStat.objects.bulk_update(
            stats_map.values(), 
            ['attempts', 'best_result', 'passed_cases', 'total_cases', 'score']
        )

        # Sync to UserProfile to ensure lobby ticks show up correctly
        profile = request.user.userprofile
        if contest.rule_type == ContestRuleType.ACM:
            problems_status = profile.acm_problems_status.get("contest_problems", {})
            for pid, ps in stats_map.items():
                problems_status[str(pid)] = {"status": ps.best_result, "_id": ps.problem._id}
            profile.acm_problems_status["contest_problems"] = problems_status
            profile.save(update_fields=["acm_problems_status"])
        else:
            problems_status = profile.oi_problems_status.get("contest_problems", {})
            for pid, ps in stats_map.items():
                problems_status[str(pid)] = {"status": ps.best_result, "_id": ps.problem._id, "score": ps.score}
            profile.oi_problems_status["contest_problems"] = problems_status
            profile.save(update_fields=["oi_problems_status"])
            
        return self.success(ContestAttemptSerializer(attempt).data)


class ContestUserAttemptsListAPI(APIView):
    @login_required
    def get(self, request):
        attempts = ContestAttempt.objects.filter(user=request.user).select_related('contest').order_by('-started_at')[:200]
        return self.success(ContestAttemptSerializer(attempts, many=True).data)


class ContestProctoringMonitorAPI(APIView):
    """
    Admin endpoint to monitor proctoring violations in real-time
    Returns all active contest attempts with violation details
    """
    @login_required
    def get(self, request):
        # Check if user is admin
        if not request.user.is_authenticated or request.user.admin_type not in ['Super Admin', 'Admin']:
            return self.error('Permission denied. Admin access required.')
        
        contest_id = request.GET.get('contest_id')
        
        # Get all active attempts (started but not finished)
        query = ContestAttempt.objects.select_related('user', 'contest').filter(started=True)
        
        if contest_id:
            query = query.filter(contest_id=contest_id)
        
        # Order by most recent violations first
        attempts = query.order_by('-fullscreen_exit_count', '-started_at')[:100]
        
        violation_data = []
        for attempt in attempts:
            violation_data.append({
                'attempt_id': attempt.id,
                'user_id': attempt.user.id,
                'username': attempt.user.username,
                'real_name': attempt.user.real_name if hasattr(attempt.user, 'real_name') else '',
                'contest_id': attempt.contest.id,
                'contest_title': attempt.contest.title,
                'flagged': attempt.flagged,
                'flagged_reason': attempt.flagged_reason,
                'started_at': attempt.started_at,
                'finished_at': attempt.finished_at,
                'is_active': attempt.started and not attempt.finished_at,
                'fullscreen_exit_count': attempt.fullscreen_exit_count,
                'violations': attempt.violations if attempt.violations else [],
                'total_violations': len(attempt.violations) if attempt.violations else 0,
                'severity': 'critical' if attempt.fullscreen_exit_count >= 5 else 'high' if attempt.fullscreen_exit_count >= 3 else 'medium' if attempt.fullscreen_exit_count > 0 else 'low',
                'status': 'auto_submitted' if attempt.fullscreen_exit_count >= 5 else 'active' if attempt.started and not attempt.finished_at else 'completed'
            })
        
        return self.success({
            'total_monitored': len(violation_data),
            'active_attempts': sum(1 for v in violation_data if v['is_active']),
            'high_risk_users': sum(1 for v in violation_data if v['fullscreen_exit_count'] >= 3),
            'violations': violation_data
        })


class SovereignHandshakeAPI(APIView):
    """
    Client-side handshake to verify the Nexus-Sovereign high-security environment.
    This is called by the Rust/Tauri client upon successful system-level lockdown.
    """
    @method_decorator(csrf_exempt, name="dispatch")
    @login_required
    def post(self, request):
        contest_id = request.data.get('contest_id')
        fingerprint = request.data.get('fingerprint')
        token = request.data.get('token') # Cryptographic proof from Sentinel
        
        if not all([contest_id, fingerprint]):
            return self.error('Invalid parameters. contest_id and fingerprint are required')
            
        try:
            contest = Contest.objects.get(id=contest_id, visible=True)
        except Contest.DoesNotExist:
            return self.error('Contest not found')
            
        # Try to find an existing open attempt
        attempt = ContestAttempt.objects.filter(
            user=request.user, 
            contest=contest, 
            finished_at__isnull=True
        ).order_by('-attempt_no').first()
        
        if not attempt:
            # Create a new one if no open attempt exists
            # We determine the next attempt number for this user/contest
            last = ContestAttempt.objects.filter(user=request.user, contest=contest).order_by('-attempt_no').first()
            attempt_no = (last.attempt_no + 1) if last else 1
            attempt = ContestAttempt.objects.create(
                user=request.user, 
                contest=contest, 
                attempt_no=attempt_no
            )
        
        # Real-world: Verify the cryptographic 'token' signed by the Sovereign Client binary
        # For MVP: We accept the handshake if the fingerprint is present
        attempt.sovereign_verified = True
        attempt.sovereign_fingerprint = fingerprint
        
        # Log the secure entry
        violations = attempt.violations if attempt.violations else []
        violations.append({
            'type': 'sovereign_handshake',
            'timestamp': datetime2str(now()),
            'details': f'Sovereign Client verified. Fingerprint: {fingerprint[:16]}...'
        })
        attempt.violations = violations
        attempt.save(update_fields=['sovereign_verified', 'sovereign_fingerprint', 'violations'])
        
        return self.success({
            'status': 'verified',
            'token': f"SOV_{fingerprint[:8]}_{int(now().timestamp())}",
            'message': 'Nexus-Sovereign environment established. Lockdown active.'
        })


class SovereignHeartbeatAPI(APIView):
    """
    Live heartbeat from the Sovereign client.
    Ensures the client is still active and the OS lockdown has not been breached.
    """
    @method_decorator(csrf_exempt, name="dispatch")
    @login_required
    def post(self, request):
        contest_id = request.data.get('contest_id')
        if not contest_id:
            return self.error('contest_id is required')
            
        try:
            attempt = ContestAttempt.objects.get(
                user=request.user, 
                contest_id=contest_id, 
                finished_at__isnull=True
            )
        except ContestAttempt.DoesNotExist:
            return self.error('Active contest attempt not found')
            
        # Update violations as a 'heartbeat' log
        # In production, this would go to a highly optimized Cache/Redis store
        violations = attempt.violations if attempt.violations else []
        
        # Keep only the last 50 heartbeats to prevent JSON bloat
        # Filter out old heartbeats if there are too many
        heartbeats = [v for v in violations if v.get('type') == 'sovereign_heartbeat']
        if len(heartbeats) > 50:
            violations = [v for v in violations if v.get('type') != 'sovereign_heartbeat']
            violations.extend(heartbeats[-49:])
            
        violations.append({
            'type': 'sovereign_heartbeat',
            'timestamp': datetime2str(now()),
            'status': request.data.get('status', 'active')
        })
        
        attempt.violations = violations
        attempt.save(update_fields=['violations'])
        
        return self.success('Heartbeat received')


class SovereignDownloadAPI(APIView):
    """
    Serves the binary installers for the Nexus-Sovereign (Sentinel) student client.
    """
    def get(self, request):
        os_ext = request.GET.get("os")
        arch = request.GET.get("arch", "x64")
        
        # Mapping OS to the correct filename and path
        # In production, these should be served from a CDN or a persistent volume
        base_path = "/app/data/sentinel/"
        
        if os_ext == "mac":
            # For Apple Silicon (aarch64) or Intel (x64)
            filename = f"nexus-sentinel_0.1.0_{'aarch64' if arch == 'arm64' else 'x64'}.dmg"
            file_path = f"{base_path}{filename}"
            
            import os as py_os
            from django.http import FileResponse
            
            if py_os.path.exists(file_path):
                return FileResponse(open(file_path, "rb"), as_attachment=True, filename=filename)
            else:
                return self.error("macOS Sentinel installer not found. Please contact support.")
        
        elif os_ext == "windows":
            return self.error("Windows version of Sentinel is currently under development.")
            
        return self.error("Operating system not supported.")
