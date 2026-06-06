import io
import time
import xlsxwriter
from django.http import HttpResponse
from django.utils.timezone import now
from django.core.cache import cache
from problem.models import Problem
from submission.models import Submission
from utils.api import APIView, validate_serializer, CSRFExemptAPIView
from utils.constants import CacheKey, CONTEST_PASSWORD_SESSION_KEY
from utils.shortcuts import datetime2str, check_is_id, rand_str
from account.models import AdminType
from account.decorators import login_required, check_contest_permission, check_contest_password
from utils.constants import ContestRuleType, ContestStatus
from django.db.models import Window, F
from django.db.models.functions import Rank
from account.models_activity import AdminActivityLog
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from ..models import ContestAnnouncement, Contest, OIContestRank, ACMContestRank, ContestAttempt, ContestAttemptProblemStat
from ..serializers import (ContestSerializer, ContestAdminSerializer, 
                             ContestAnnouncementSerializer, ContestPasswordVerifySerializer,
                             OIContestRankSerializer, ACMContestRankSerializer,
                             ContestAttemptSerializer)
        # Initialization complete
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
        
        # Calculate dynamic metrics for the contest lobby card
        from contest.models import ContestRegistration
        from problem.models import Problem
        from submission.models import Submission, JudgeStatus
        
        participants_count = ContestRegistration.objects.filter(contest=contest).count()
        attempts_count = ContestAttempt.objects.filter(contest=contest).values('user_id').distinct().count()
        data["total_participants"] = max(participants_count, attempts_count)
        
        total_problems = Problem.objects.filter(contest=contest, visible=True).count()
        user_solved_tasks = 0
        if request.user.is_authenticated:
            user_solved_tasks = Submission.objects.filter(
                contest=contest,
                user_id=request.user.id,
                result=JudgeStatus.ACCEPTED
            ).values('problem_id').distinct().count()
        
        data["solved_ratio"] = f"{user_solved_tasks} / {total_problems}" if total_problems > 0 else "0 / 0"

        if attempt:
            data["attempt"] = ContestAttemptSerializer(attempt).data
        return self.success(data)


class ContestListAPI(APIView):
    def get(self, request):
        from django.db.models import Q
        contests = Contest.objects.select_related("created_by").filter(visible=True)

        # Multi-tenant filtering: hide batch-restricted contests from students not in those batches
        if request.user.is_authenticated and not request.user.is_admin_role():
            user_batch_ids = list(request.user.userprofile.batches.values_list("id", flat=True))
            # Show: global contests (no target_batches) OR contests targeting the student's batches
            contests = contests.filter(
                Q(target_batches__isnull=True) | Q(target_batches__id__in=user_batch_ids)
            ).distinct()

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
        # SELF-HEALING: Ensure all participants with an active attempt have a rank record.
        # This prevents fragmented leaderboards where users only see themselves.
        base_qs = {
            ContestRuleType.ACM: ACMContestRank.objects,
            ContestRuleType.OI: OIContestRank.objects
        }[self.contest.rule_type]

        participant_ids = ContestAttempt.objects.filter(contest=self.contest).values_list("user_id", flat=True)
        existing_rank_user_ids = set(base_qs.filter(contest=self.contest).values_list("user_id", flat=True))
        
        missing_user_ids = [uid for uid in participant_ids if uid not in existing_rank_user_ids]
        if missing_user_ids:
            new_ranks = [base_qs.model(user_id=uid, contest=self.contest) for uid in missing_user_ids]
            base_qs.bulk_create(new_ranks, ignore_conflicts=True)

        qs = base_qs.filter(contest=self.contest, user__is_disabled=False).select_related("user")

        if self.contest.rule_type == ContestRuleType.ACM:
            return qs.annotate(
                rank=Window(expression=Rank(), 
                           order_by=[F("accepted_number").desc(), F("total_time").asc()])
            ).order_by("-accepted_number", "total_time")
        else:
            return qs.annotate(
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


class ContestStartAPI(CSRFExemptAPIView):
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
            # Active attempt (started but not finished) during live contest → RESUME it
            # This handles WebView reloads, app crashes, reconnections gracefully
            if existing.started and not existing.finished_at and contest.status == ContestStatus.CONTEST_UNDERWAY:
                # Log the re-entry for admin monitoring (not a block, just a record)
                violations = existing.violations if existing.violations else []
                violations.append({
                    'type': 'session_resume',
                    'timestamp': datetime2str(now()),
                    'details': 'User reconnected to active session (reload/crash/reconnect).'
                })
                existing.violations = violations
                existing.save(update_fields=['violations'])
                # Return the existing attempt so the dashboard resumes
                return self.success(ContestAttemptSerializer(existing).data)
            
            # If contest ended, silently close the previous open attempt to allow a new one
            if existing.started and not existing.finished_at and contest.status == ContestStatus.CONTEST_ENDED:
                existing.finished_at = now()
                existing.save(update_fields=['finished_at'])
            
            # Block if already finished (submitted) — no re-entry allowed during active contest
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
            attempt.started = True
            attempt.started_at = now()
            attempt.save(update_fields=['started', 'started_at'])
        
        # PROPER SOLID ALGORITHM: Initialize Rank records immediately so user appears in leaderboard
        if contest.rule_type == ContestRuleType.ACM:
            ACMContestRank.objects.get_or_create(user=request.user, contest=contest)
        else:
            OIContestRank.objects.get_or_create(user=request.user, contest=contest)

        # preload problem stats rows - optimized with bulk_create (Fix N+1)
        problems = Problem.objects.filter(contest=contest, visible=True).order_by('_id')
        existing_stats = set(ContestAttemptProblemStat.objects.filter(attempt=attempt).values_list('problem_id', flat=True))
        new_stats = [
            ContestAttemptProblemStat(attempt=attempt, problem=p)
            for p in problems if p.id not in existing_stats
        ]
        if new_stats:
            ContestAttemptProblemStat.objects.bulk_create(new_stats)
        
        # Invalidate rank cache to show new participant immediately
        cache.delete(f"{CacheKey.contest_rank_cache}:{contest_id}")
            
        return self.success(ContestAttemptSerializer(attempt).data)


class ContestStopAPI(CSRFExemptAPIView):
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
            # Invalidate rank cache for Final Standings
            cache.delete(f"{CacheKey.contest_rank_cache}:{attempt.contest_id}")
        
        return self.success(ContestAttemptSerializer(attempt).data)


class ContestProctorAPI(CSRFExemptAPIView):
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
        breach_history = request.data.get('breach_history')
        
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
                    'action': 'auto_flagged',
                    'breach_history': breach_history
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
                'breach_history': breach_history
            })
            attempt.violations = violations
            attempt.save(update_fields=['fullscreen_exit_count', 'violations'])

            # Log to Admin Activity Log for Proctoring Dashboard
            AdminActivityLog.log(request, 'PROCTOR_BREACH', 'Contest', attempt.contest_id, request.user.username, {
                'type': 'fullscreen_exit',
                'violation_number': attempt.fullscreen_exit_count,
                'user_id': request.user.id,
                'breach_history': breach_history
            })
        
        # Handle other violation types (or general sync from frontend)
        violation_type = request.data.get('violation_type', 'breach_sync')
        violation_details = request.data.get('violation_details') or request.data.get('last_breach_details')
        switch_count = request.data.get('switch_count')
        
        if switch_count is not None and int(switch_count) > attempt.fullscreen_exit_count:
            attempt.fullscreen_exit_count = int(switch_count)
            
        # Log violation if any
        if violation_type or breach_history or switch_count is not None:
            violations = attempt.violations if attempt.violations else []
            sync_entry = {
                "type": violation_type,
                "details": violation_details,
                "timestamp": str(now()),
                'user_id': request.user.id,
                'username': request.user.username,
            }
            if breach_history:
                sync_entry['breach_history'] = breach_history
            violations.append(sync_entry)
            
            attempt.violations = violations
            attempt.save(update_fields=['violations', 'fullscreen_exit_count'])

            # Log to Admin Activity Log for Proctoring Dashboard
            AdminActivityLog.log(request, 'PROCTOR_BREACH', 'Contest', attempt.contest_id, request.user.username, {
                'type': violation_type,
                'details': violation_details,
                'switch_count': switch_count,
                'user_id': request.user.id,
                'breach_history': breach_history
            })
        
        attempt.last_heartbeat = now()
        attempt.save(update_fields=['last_heartbeat'])

        # Periodically invalidate cache during proctoring to keep live standings updated
        if int(time.time()) % 2 == 0: 
            cache.delete(f"{CacheKey.contest_rank_cache}:{attempt.contest_id}")
        
        return self.success({
            'fullscreen_exit_count': attempt.fullscreen_exit_count,
            'violations': attempt.violations,
            'message': f'Violation recorded.'
        })


class ContestUserOverviewAPI(CSRFExemptAPIView):
    @login_required
    @login_required
    def get(self, request):
        contest_id = request.GET.get('contest_id')
        if not contest_id:
            return self.error('contest_id required')
        
        try:
            from contest.models import Contest, ContestAttempt, ContestAttemptProblemStat
            from problem.models import Problem
            from submission.models import Submission, JudgeStatus
            from contest.serializers import ContestAttemptSerializer
            from utils.constants import ContestRuleType
            import logging
            logger = logging.getLogger(__name__)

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

            # 1. ENSURE ALL STAT ROWS EXIST (Self-healing)
            problems = Problem.objects.filter(contest=contest, visible=True).order_by('_id')
            existing_stats = set(attempt.problem_stats.values_list('problem_id', flat=True))
            new_stats = [ContestAttemptProblemStat(attempt=attempt, problem=p) for p in problems if p.id not in existing_stats]
            if new_stats:
                ContestAttemptProblemStat.objects.bulk_create(new_stats)
                
            stats_map = {ps.problem_id: ps for ps in attempt.problem_stats.all()}
            
            # Reset memory stats
            for ps in stats_map.values():
                ps.attempts = 0
                ps.best_result = -10
                ps.passed_cases = 0
                ps.total_cases = 0
                ps.score = 0
                
            # 2. AGGREGATE SUBMISSIONS
            submissions = Submission.objects.filter(user_id=request.user.id, contest=contest).order_by('create_time')
            for sub in submissions:
                ps = stats_map.get(sub.problem_id)
                if not ps: continue
                
                ps.attempts += 1
                
                # Robust testcase extraction
                testcase_list = []
                if sub.info and isinstance(sub.info, dict) and isinstance(sub.info.get('data'), list):
                    testcase_list = sub.info['data']
                
                total_cases = len(testcase_list)
                passed_cases = sum(1 for tc in testcase_list if isinstance(tc, dict) and tc.get('result') == 0)
                
                ps.total_cases = max(ps.total_cases, total_cases)
                ps.passed_cases = max(ps.passed_cases, passed_cases)
                
                # Status mapping
                if sub.result == 0:
                    ps.best_result = 0
                elif passed_cases > 0 and (total_cases == 0 or passed_cases < total_cases):
                    if ps.best_result != 0: ps.best_result = 8 # Partially Accepted
                else:
                    if ps.best_result not in (0, 8): ps.best_result = sub.result
                
                # Score compute
                score = int(100 * passed_cases / total_cases) if total_cases > 0 else 0
                ps.score = max(ps.score, score)
            
            # 3. SAVE AND SYNC
            ContestAttemptProblemStat.objects.bulk_update(stats_map.values(), ['attempts', 'best_result', 'passed_cases', 'total_cases', 'score'])

            # Sync to profile for lobby UI
            profile = request.user.userprofile
            is_acm = contest.rule_type == ContestRuleType.ACM
            field_name = "acm_problems_status" if is_acm else "oi_problems_status"
            
            current_status = getattr(profile, field_name)
            if not isinstance(current_status, dict): current_status = {}
            
            problems_status = current_status.get("contest_problems", {})
            for ps in attempt.problem_stats.all().select_related("problem"):
                problems_status[str(ps.problem_id)] = {"status": ps.best_result, "_id": ps.problem._id, "score": ps.score}
            
            current_status["contest_problems"] = problems_status
            setattr(profile, field_name, current_status)
            profile.save(update_fields=[field_name])
                
            return self.success(ContestAttemptSerializer(attempt).data)

        except Exception as e:
            import traceback
            logging.getLogger(__name__).error(f"Error in ContestAttemptDetailAPI: {str(e)}\n{traceback.format_exc()}")
            # Return current state even if re-calculation fails partially
            try:
                attempt = ContestAttempt.objects.filter(user=request.user, contest_id=contest_id).order_by('-attempt_no').first()
                if attempt: return self.success(ContestAttemptSerializer(attempt).data)
            except: pass
            return self.error("Failed to synchronize contest statistics.")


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



class ContestLaunchTokenAPI(APIView):
    @login_required
    def post(self, request):
        contest_id = request.data.get("contest_id")
        if not contest_id:
            return self.error("contest_id required")
        
        try:
            contest = Contest.objects.get(id=contest_id, visible=True)
        except Contest.DoesNotExist:
            return self.error("Contest not found")
            
        # Short-lived token (5 minutes)
        token = rand_str(32)
        cache_key = f"contest_launch_token:{token}"
        # Store user_id and contest_id for the handshake
        cache.set(cache_key, {"user_id": request.user.id, "contest_id": contest.id}, timeout=300)
        
        return self.success({"token": token})


class ContestRegisterAPI(APIView):
    def get(self, request):
        if request.user.is_authenticated:
            from ..models import ContestRegistration
            registrations = ContestRegistration.objects.filter(user=request.user)
            contest_ids = list(registrations.values_list("contest_id", flat=True))
            return self.success(contest_ids)
        return self.success([])

    def post(self, request):
        data = request.data
        contest_id = data.get("contest_id")
        email = data.get("email")

        if not contest_id:
            return self.error("contest_id is required")
        if not email:
            return self.error("email is required")

        try:
            contest = Contest.objects.get(id=contest_id, visible=True)
        except Contest.DoesNotExist:
            return self.error("Contest does not exist")

        if contest.status != ContestStatus.CONTEST_NOT_START:
            return self.error("Can only register for upcoming contests")

        # Basic email validation
        from django.core.validators import validate_email
        from django.core.exceptions import ValidationError
        try:
            validate_email(email)
        except ValidationError:
            return self.error("Invalid email address")

        user = request.user if request.user.is_authenticated else None
        
        # Save registration
        from ..models import ContestRegistration
        registration, created = ContestRegistration.objects.get_or_create(
            contest=contest,
            email=email,
            defaults={"user": user}
        )

        return self.success({"registered": True, "created": created})

