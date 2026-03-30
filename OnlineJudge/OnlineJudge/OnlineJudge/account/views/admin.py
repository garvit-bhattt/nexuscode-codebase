import os
import re
import xlsxwriter

from django.db import transaction, IntegrityError, models
from django.db.models import Q, Count, Case, When, FloatField, F, ExpressionWrapper, Sum, Avg
from django.http import HttpResponse
from django.contrib.auth.hashers import make_password

from submission.models import Submission, JudgeStatus
from problem.models import Problem, ProblemTag, ProblemDifficulty
from utils.api import APIView, validate_serializer
from utils.shortcuts import rand_str, datetime2str

from ..decorators import admin_role_required
from ..models import AdminType, ProblemPermission, User, UserProfile, NoidGlobalConfig, NoidUserOverride
from ..models_activity import AdminActivityLog
from ..serializers import EditUserSerializer, UserAdminSerializer, GenerateUserSerializer
from ..serializers import ImportUserSeralizer


class UserAdminAPI(APIView):
    NOID_EMAIL_SUFFIXES = ("@nexuscode.in", "@nexuscode.bot", "@nexuscode.noid", "@example.com")

    def _build_noid_user_filter(self):
        noid_filter = Q()
        for suffix in self.NOID_EMAIL_SUFFIXES:
            noid_filter |= Q(email__iendswith=suffix)
        return noid_filter

    @validate_serializer(ImportUserSeralizer)
    @admin_role_required
    def post(self, request):
        """
        Import User
        """
        data = request.data["users"]

        user_list = []
        for user_data in data:
            if len(user_data) != 4 or len(user_data[0]) > 32:
                return self.error(f"Error occurred while processing data '{user_data}'")
            user_list.append(User(username=user_data[0], password=make_password(user_data[1]), email=user_data[2]))

        try:
            with transaction.atomic():
                ret = User.objects.bulk_create(user_list)
                UserProfile.objects.bulk_create([UserProfile(user=ret[i], real_name=data[i][3]) for i in range(len(ret))])
            
            # Log bulk user import
            AdminActivityLog.log(
                request=request,
                action='IMPORT',
                resource_type='User',
                details={'count': len(ret), 'usernames': [u.username for u in ret]}
            )
            return self.success()
        except IntegrityError as e:
            # Extract detail from exception message
            #    duplicate key value violates unique constraint "user_username_key"
            #    DETAIL:  Key (username)=(root11) already exists.
            return self.error(str(e).split("\n")[1])

    @validate_serializer(EditUserSerializer)
    @admin_role_required
    def put(self, request):
        """
        Edit user api
        """
        data = request.data
        try:
            user = User.objects.get(id=data["id"])
        except User.DoesNotExist:
            return self.error("User does not exist")
        if User.objects.filter(username=data["username"].lower()).exclude(id=user.id).exists():
            return self.error("Username already exists")
        if User.objects.filter(email=data["email"].lower()).exclude(id=user.id).exists():
            return self.error("Email already exists")

        pre_username = user.username
        user.username = data["username"].lower()
        user.email = data["email"].lower()
        user.admin_type = data["admin_type"]
        user.is_disabled = data["is_disabled"]

        if data["admin_type"] == AdminType.ADMIN:
            # Default to OWN if not specified or set to NONE during promotion
            if data.get("problem_permission") and data["problem_permission"] != ProblemPermission.NONE:
                user.problem_permission = data["problem_permission"]
            else:
                user.problem_permission = ProblemPermission.OWN
        elif data["admin_type"] == AdminType.SUPER_ADMIN:
            user.problem_permission = ProblemPermission.ALL
        else:
            user.problem_permission = ProblemPermission.NONE

        if data["password"]:
            user.set_password(data["password"])

        if data["open_api"]:
            # Avoid reset user appkey after saving changes
            if not user.open_api:
                user.open_api_appkey = rand_str()
        else:
            user.open_api_appkey = None
        user.open_api = data["open_api"]

        if data["two_factor_auth"]:
            # Avoid reset user tfa_token after saving changes
            if not user.two_factor_auth:
                user.tfa_token = rand_str()
        else:
            user.tfa_token = None

        user.two_factor_auth = data["two_factor_auth"]

        user.save()
        if pre_username != user.username:
            Submission.objects.filter(username=pre_username).update(username=user.username)

        UserProfile.objects.filter(user=user).update(real_name=data["real_name"])
        
        # Log user update
        modified_fields = []
        if pre_username != user.username:
            modified_fields.append('username')
        if data["password"]:
            modified_fields.append('password')
        if 'admin_type' in data:
            modified_fields.append('admin_type')
        if 'is_disabled' in data:
            modified_fields.append('is_disabled')
        
        AdminActivityLog.log(
            request=request,
            action='UPDATE',
            resource_type='User',
            resource_id=user.id,
            resource_name=user.username,
            details={'modified_fields': modified_fields, 'admin_type': user.admin_type}
        )
        
        return self.success(UserAdminSerializer(user).data)

    @admin_role_required
    def get(self, request):
        """
        User list api / Get user by id
        """
        user_id = request.GET.get("id")
        if user_id:
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return self.error("User does not exist")
            return self.success(UserAdminSerializer(user).data)

        user = User.objects.all()

        keyword = request.GET.get("keyword", None)
        if keyword:
            user = user.filter(Q(username__icontains=keyword) |
                               Q(userprofile__real_name__icontains=keyword) |
                               Q(email__icontains=keyword))

        user_category = request.GET.get("user_category", "all")
        noid_filter = self._build_noid_user_filter()
        if user_category == "noid":
            user = user.filter(noid_filter)
        elif user_category == "real":
            user = user.exclude(noid_filter)

        sort_order = request.GET.get("sort_order", "desc")
        if sort_order == "asc":
            user = user.order_by("id")
        else:
            user = user.order_by("-id")

        return self.success(self.paginate_data(request, user, UserAdminSerializer))

    @admin_role_required
    def delete(self, request):
        id = request.GET.get("id")
        if not id:
            return self.error("Invalid Parameter, id is required")
        ids = id.split(",")
        if str(request.user.id) in ids:
            return self.error("Current user can not be deleted")
        
        # Get usernames before deletion for logging
        users_to_delete = User.objects.filter(id__in=ids)
        deleted_usernames = list(users_to_delete.values_list('username', flat=True))
        
        users_to_delete.delete()
        
        # Log user deletion
        AdminActivityLog.log(
            request=request,
            action='DELETE',
            resource_type='User',
            details={'count': len(deleted_usernames), 'usernames': deleted_usernames}
        )
        
        return self.success()


class GenerateUserAPI(APIView):
    @admin_role_required
    def get(self, request):
        """
        download users excel
        """
        file_id = request.GET.get("file_id")
        if not file_id:
            return self.error("Invalid Parameter, file_id is required")
        if not re.match(r"^[a-zA-Z0-9]+$", file_id):
            return self.error("Illegal file_id")
        file_path = f"/tmp/{file_id}.xlsx"
        if not os.path.isfile(file_path):
            return self.error("File does not exist")
        with open(file_path, "rb") as f:
            raw_data = f.read()
        os.remove(file_path)
        response = HttpResponse(raw_data)
        response["Content-Disposition"] = "attachment; filename=users.xlsx"
        response["Content-Type"] = "application/xlsx"
        return response

    @validate_serializer(GenerateUserSerializer)
    @admin_role_required
    def post(self, request):
        """
        Generate User
        """
        data = request.data
        number_max_length = max(len(str(data["number_from"])), len(str(data["number_to"])))
        if number_max_length + len(data["prefix"]) + len(data["suffix"]) > 32:
            return self.error("Username should not more than 32 characters")
        if data["number_from"] > data["number_to"]:
            return self.error("Start number must be lower than end number")

        file_id = rand_str(8)
        filename = f"/tmp/{file_id}.xlsx"
        workbook = xlsxwriter.Workbook(filename)
        worksheet = workbook.add_worksheet()
        worksheet.set_column("A:B", 20)
        worksheet.write("A1", "Username")
        worksheet.write("B1", "Password")
        i = 1

        user_list = []
        for number in range(data["number_from"], data["number_to"] + 1):
            raw_password = rand_str(data["password_length"])
            user = User(username=f"{data['prefix']}{number}{data['suffix']}", password=make_password(raw_password))
            user.raw_password = raw_password
            user_list.append(user)

        try:
            with transaction.atomic():

                ret = User.objects.bulk_create(user_list)
                UserProfile.objects.bulk_create([UserProfile(user=user) for user in ret])
                for item in user_list:
                    worksheet.write_string(i, 0, item.username)
                    worksheet.write_string(i, 1, item.raw_password)
                    i += 1
                workbook.close()
                return self.success({"file_id": file_id})
        except IntegrityError as e:
            # Extract detail from exception message
            #    duplicate key value violates unique constraint "user_username_key"
            #    DETAIL:  Key (username)=(root11) already exists.
            return self.error(str(e).split("\n")[1])

class UserMasteryStatsAPI(APIView):
    @admin_role_required
    def get(self, request):
        user_id = request.GET.get("id")
        if not user_id:
            return self.error("Parameter id is required")

        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return self.error("User does not exist")

        SKILL_MAP = {
            "strings": "Strings",
            "io": "Implementation",
            "basic": "Implementation",
            "math": "Math",
            "big-integer": "Math",
            "data-structures": "Data Structures",
            "algorithms": "Algorithms",
            "logic": "Logic"
        }

        categories = ["Logic", "Math", "Implementation", "Data Structures", "Algorithms", "Strings"]
        stats_count = {cat: 0 for cat in categories}

        submissions = Submission.objects.filter(user_id=user.id, result=JudgeStatus.ACCEPTED).select_related("problem")
        # Track unique solved problems to avoid multiple counts for same problem
        solved_problems = set()
        for sub in submissions:
            if sub.problem_id not in solved_problems:
                solved_problems.add(sub.problem_id)
                tags = sub.problem.tags.all()
                for tag in tags:
                    skill = SKILL_MAP.get(tag.name.lower())
                    if skill in stats_count:
                        stats_count[skill] += 1

        # Scale to 0-100. 10 ACs = 100% mastery for now.
        scaled_data = [min(100, stats_count[cat] * 10) for cat in categories]

        return self.success({
            "categories": categories,
            "data": scaled_data
        })

class ClassHealthAPI(APIView):
    @admin_role_required
    def get(self, request):
        from django.utils.timezone import now
        import datetime
        
        # Active problems: Visible bank problems OR problems in visible underway contests
        current_time = now()
        active_problem_filter = Q(problem__visible=True) & (
            Q(problem__contest__isnull=True) | 
            (Q(problem__contest__visible=True) & 
             Q(problem__contest__start_time__lte=current_time) & 
             Q(problem__contest__end_time__gte=current_time))
        )

        # Overall Success Rate (Only for active problems)
        total_submissions = Submission.objects.filter(active_problem_filter).count()
        if total_submissions == 0:
            return self.success({
                "overall_success_rate": 0,
                "active_students": 0,
                "at_risk_count": 0,
                "bottlenecks": [],
                "at_risk_students": []
            })

        ac_submissions = Submission.objects.filter(active_problem_filter, result=JudgeStatus.ACCEPTED).count()
        overall_success_rate = round((ac_submissions / total_submissions) * 100, 2)

        # Active Students (submitted in last 7 days to active problems)
        seven_days_ago = current_time - datetime.timedelta(days=7)
        active_students = Submission.objects.filter(
            active_problem_filter, 
            create_time__gte=seven_days_ago
        ).values("user_id").distinct().count()

        # At-Risk Students: AC rate < 30% and have at least 5 submissions (Only for active problems)
        at_risk_stats = Submission.objects.filter(active_problem_filter).values("user_id", "username").annotate(
            total=Count("id"),
            ac_count=Count(Case(When(result=JudgeStatus.ACCEPTED, then=1))),
            ac_rate=ExpressionWrapper(F("ac_count") * 1.0 / F("total"), output_field=FloatField())
        ).filter(total__gte=5, ac_rate__lt=0.3)

        at_risk_students = [
            {
                "user_id": item["user_id"],
                "username": item["username"],
                "ac_rate": round(item["ac_rate"] * 100, 2),
                "total_submissions": item["total"]
            } for item in at_risk_stats
        ]

        # Bottlenecks: Top 5 problems with low AC rate (at least 5 total submissions, Only for active problems)
        bottleneck_stats = Submission.objects.filter(active_problem_filter).values("problem_id", "problem__title").annotate(
            total=Count("id"),
            ac_count=Count(Case(When(result=JudgeStatus.ACCEPTED, then=1))),
            ac_rate=ExpressionWrapper(F("ac_count") * 1.0 / F("total"), output_field=FloatField())
        ).filter(total__gte=5).order_by("ac_rate")[:5]

        bottlenecks = [
            {
                "problem_id": item["problem_id"],
                "title": item["problem__title"],
                "ac_rate": round(item["ac_rate"] * 100, 2)
            } for item in bottleneck_stats
        ]

        return self.success({
            "overall_success_rate": overall_success_rate,
            "active_students": active_students,
            "at_risk_count": len(at_risk_students),
            "bottlenecks": bottlenecks,
            "at_risk_students": at_risk_students
        })


class IntegrityDashboardAPI(APIView):
    @admin_role_required
    def get(self, request):
        from django.utils import timezone
        import datetime
        from django.db.models import Count

        # Thresholds
        HARD_SOLVE_THRESHOLD = 3
        TIME_WINDOW_HOURS = 24

        now = timezone.now()
        start_time = now - datetime.timedelta(hours=TIME_WINDOW_HOURS)

        # 1. Speed Trap / Anomaly Detection
        # Find users with > 3 'High' difficulty ACs in the last 24 hours
        suspicious_users_stats = Submission.objects.filter(
            result=JudgeStatus.ACCEPTED,
            problem__difficulty=ProblemDifficulty.High,
            create_time__gte=start_time
        ).values('user_id', 'username').annotate(
            high_ac_count=Count('id')
        ).filter(high_ac_count__gte=HARD_SOLVE_THRESHOLD).order_by('-high_ac_count')

        flagged_users = [
            {
                "user_id": item["user_id"],
                "username": item["username"],
                "reason": f"High Velocity: {item['high_ac_count']} Hard problems solved in 24h",
                "severity": "High" if item['high_ac_count'] > 5 else "Medium"
            } for item in suspicious_users_stats
        ]

        return self.success({
            "flagged_users": flagged_users
        })


class SimilarityCheckAPI(APIView):
    @admin_role_required
    def post(self, request):
        submission_id_1 = request.data.get("submission_id_1")
        submission_id_2 = request.data.get("submission_id_2")

        if not submission_id_1 or not submission_id_2:
            return self.error("Both submission IDs are required")

        try:
            sub1 = Submission.objects.get(id=submission_id_1)
            sub2 = Submission.objects.get(id=submission_id_2)
        except Submission.DoesNotExist:
            return self.error("Submission not found")

        import difflib
        
        # Normalize code (optional: remove whitespace, comments?)
        # For now, raw code comparison
        code1 = sub1.code
        code2 = sub2.code

        similarity = difflib.SequenceMatcher(None, code1, code2).ratio()
        
        # Calculate diff lines
        diff = list(difflib.unified_diff(
            code1.splitlines(), 
            code2.splitlines(), 
            fromfile=f'Submission {sub1.id}', 
            tofile=f'Submission {sub2.id}',
            lineterm=''
        ))

        return self.success({
            "similarity_score": round(similarity * 100, 2),
            "diff_lines": diff,
            "submission_1": {"id": sub1.id, "user": sub1.username, "problem": sub1.problem.title},
            "submission_2": {"id": sub2.id, "user": sub2.username, "problem": sub2.problem.title}
        })


class ContestStatsAPI(APIView):
    @admin_role_required
    def get(self, request):
        contest_id = request.GET.get("contest_id")
        if not contest_id:
            return self.error("Contest ID is required")
        
        # Difficulty Heatmap Data
        # Group submissions by problem difficulty and status
        heatmap_stats = Submission.objects.filter(contest_id=contest_id).values(
            "problem__difficulty", "result"
        ).annotate(count=Count("id"))
        
        # Structure: {High: {AC: 5, Total: 10}, Mid: ...}
        heatmap = {
            "High": {"AC": 0, "Total": 0},
            "Mid": {"AC": 0, "Total": 0},
            "Low": {"AC": 0, "Total": 0}
        }
        
        for item in heatmap_stats:
            diff = item["problem__difficulty"]
            if diff in heatmap:
                heatmap[diff]["Total"] += item["count"]
                if item["result"] == JudgeStatus.ACCEPTED:
                    heatmap[diff]["AC"] += item["count"]

        # Avg Time to Solve Analysis
        # Get all AC submissions for this contest
        # We need contest start time to calculate 'time elapsed'
        try:
            from contest.models import Contest
            contest = Contest.objects.get(id=contest_id)
        except Contest.DoesNotExist:
            return self.error("Contest not found")
            
        # Use first AC for each user-problem pair
        ac_subs = Submission.objects.filter(
            contest_id=contest_id, 
            result=JudgeStatus.ACCEPTED
        ).order_by("create_time").values("user_id", "problem__id", "problem__title", "create_time")
        
        problem_times = {} # {Title: [minutes, minutes]}
        user_problem_solved = set() # {(user_id, problem_id)}
        
        for sub in ac_subs:
            uid = sub["user_id"]
            pid = sub["problem__id"]
            title = sub["problem__title"]
            
            # Only record the first AC for each user per problem
            if (uid, pid) not in user_problem_solved:
                user_problem_solved.add((uid, pid))
                
                delta = sub["create_time"] - contest.start_time
                minutes = max(0, delta.total_seconds() / 60)
                
                if title not in problem_times:
                    problem_times[title] = []
                problem_times[title].append(minutes)
            
        time_analysis = []
        for title, times in problem_times.items():
            if times:
                avg_time = sum(times) / len(times)
                time_analysis.append({"title": title, "avg_time": round(avg_time, 1)})
        
        # Sort by avg_time for better charting
        time_analysis.sort(key=lambda x: x["avg_time"])

        return self.success({
            "heatmap": heatmap,
            "time_analysis": time_analysis
        })
class ContestDetailAPI(APIView):
    """
    Comprehensive contest analytics endpoint
    Returns: summary stats, problem stats, participant leaderboard
    """
    @admin_role_required
    def get(self, request):
        contest_id = request.GET.get("contest_id")
        if not contest_id:
            return self.error("Contest ID is required")
        
        try:
            from contest.models import Contest
            from problem.models import Problem
            contest = Contest.objects.get(id=contest_id)
        except Contest.DoesNotExist:
            return self.error("Contest not found")
        
        # Get all contest problems
        problems = Problem.objects.filter(contest_id=contest_id, visible=True).order_by("_id")
        problem_ids = [p.id for p in problems]
        
        # Get all submissions for this contest
        all_submissions = Submission.objects.filter(contest_id=contest_id)
        
        # Get all users who started the contest
        from contest.models import ContestAttempt
        attempts_all = ContestAttempt.objects.filter(contest_id=contest_id).select_related('user')
        user_data = {}
        for attempt in attempts_all:
            user_data[attempt.user_id] = {
                'user_id': attempt.user_id,
                'username': attempt.user.username,
                'total_score': 0,
                'attempt_count': 0,
                'solved_count': 0
            }

        # 1. SUMMARY STATISTICS
        participants = attempts_all.count()
        total_submissions = all_submissions.count()
        
        # Overlay submission data
        # Track best score and solve status per user/problem to avoid double counting
        # user_problem_data[user_id][problem_id] = {'score': max_score, 'solved': boolean}
        user_problem_data = {}
        
        for sub in all_submissions:
            if sub.user_id not in user_data:
                user_data[sub.user_id] = {
                    'user_id': sub.user_id,
                    'username': sub.username,
                    'total_score': 0,
                    'attempt_count': 0,
                    'solved_count': 0
                }
            user_data[sub.user_id]['attempt_count'] += 1
            
            uid = sub.user_id
            pid = sub.problem_id
            
            if uid not in user_problem_data:
                user_problem_data[uid] = {}
            if pid not in user_problem_data[uid]:
                user_problem_data[uid][pid] = {'score': 0, 'solved': False}
                
            # Update solve status
            if sub.result == JudgeStatus.ACCEPTED:
                user_problem_data[uid][pid]['solved'] = True
                
            # Update best score for this problem
            score = 0
            if hasattr(sub, 'statistic_info') and sub.statistic_info:
                if isinstance(sub.statistic_info, dict) and 'score' in sub.statistic_info:
                    score = sub.statistic_info.get('score', 0)
            
            # Fallback for ACM submissions without score in statistic_info
            if score == 0 and sub.info and isinstance(sub.info.get('data'), list):
                testcases = sub.info.get('data')
                total_cases = len(testcases)
                if total_cases > 0:
                    passed = sum(1 for tc in testcases if tc.get('result') == 0)
                    score = int(100 * passed / total_cases)
            
            if score > user_problem_data[uid][pid]['score']:
                user_problem_data[uid][pid]['score'] = score

        # Aggregate unique problem data into user_data
        for uid, problems_data in user_problem_data.items():
            if uid in user_data:
                for pid, pdata in problems_data.items():
                    if pdata['solved']:
                        user_data[uid]['solved_count'] += 1
                    user_data[uid]['total_score'] += pdata['score']

        user_stats = sorted(user_data.values(), key=lambda x: x['total_score'], reverse=True)
        
        top_scorer = user_stats[0] if user_stats else None
        most_active = max(user_stats, key=lambda x: x['attempt_count']) if user_stats else None
        
        avg_score = sum(u['total_score'] for u in user_stats) / len(user_stats) if user_stats else 0
        users_with_solution = sum(1 for u in user_stats if u['solved_count'] > 0)
        completion_rate = (users_with_solution / participants * 100) if participants > 0 else 0
        
        summary = {
            "total_participants": participants,
            "total_submissions": total_submissions,
            "top_scorer": {
                "username": top_scorer['username'],
                "score": top_scorer['total_score'] or 0
            } if top_scorer else None,
            "most_active": {
                "username": most_active['username'],
                "attempts": most_active['attempt_count']
            } if most_active else None,
            "average_score": round(avg_score, 2),
            "completion_rate": round(completion_rate, 2)
        }
        
        # 2. PROBLEM-LEVEL STATISTICS
        problem_stats = []
        for problem in problems:
            prob_subs = all_submissions.filter(problem_id=problem.id)
            total = prob_subs.count()
            ac_count = prob_subs.filter(result=JudgeStatus.ACCEPTED).count()
            ac_rate = (ac_count / total * 100) if total > 0 else 0
            
            # First blood (first AC)
            first_ac = prob_subs.filter(result=JudgeStatus.ACCEPTED).order_by('create_time').first()
            first_blood = None
            if first_ac:
                time_diff = (first_ac.create_time - contest.start_time).total_seconds() / 60
                first_blood = {
                    "username": first_ac.username,
                    "time_minutes": round(time_diff, 1)
                }
            
            # Average attempts before AC
            ac_users = prob_subs.filter(result=JudgeStatus.ACCEPTED).values('user_id').distinct()
            avg_attempts = 0
            if ac_users:
                attempt_counts = []
                for user_data in ac_users:
                    user_attempts = prob_subs.filter(
                        user_id=user_data['user_id']
                    ).order_by('create_time').count()
                    attempt_counts.append(user_attempts)
                avg_attempts = sum(attempt_counts) / len(attempt_counts) if attempt_counts else 0
            
            # Submission breakdown
            wa_count = prob_subs.filter(result=JudgeStatus.WRONG_ANSWER).count()
            tle_count = prob_subs.filter(result=JudgeStatus.CPU_TIME_LIMIT_EXCEEDED).count()
            mle_count = prob_subs.filter(result=JudgeStatus.MEMORY_LIMIT_EXCEEDED).count()
            re_count = prob_subs.filter(result=JudgeStatus.RUNTIME_ERROR).count()
            
            problem_stats.append({
                "problem_id": problem._id,
                "title": problem.title,
                "ac_rate": round(ac_rate, 2),
                "first_blood": first_blood,
                "avg_attempts": round(avg_attempts, 2),
                "breakdown": {
                    "AC": ac_count,
                    "WA": wa_count,
                    "TLE": tle_count,
                    "MLE": mle_count,
                    "RE": re_count,
                    "total": total
                }
            })
        
        # 3. PARTICIPANT LEADERBOARD
        attempts = ContestAttempt.objects.filter(contest_id=contest_id).values('user_id', 'flagged', 'flagged_reason', 'finished_at')
        flagged_map = {a['user_id']: {'flagged': a['flagged'], 'reason': a['flagged_reason'], 'finished_at': a['finished_at'].isoformat() if a['finished_at'] else None} for a in attempts}

        leaderboard = []
        for idx, user in enumerate(user_stats, 1):
            user_id = user['user_id']
            flag_info = flagged_map.get(user_id, {'flagged': False, 'reason': None, 'finished_at': None})
            
            user_problems = []
            
            for problem in problems:
                user_prob_subs = all_submissions.filter(
                    user_id=user['user_id'],
                    problem_id=problem.id
                ).order_by('create_time')
                
                total_attempts = user_prob_subs.count()
                
                if total_attempts == 0:
                    status = "skipped"
                    attempts = 0
                    time_spent = 0
                else:
                    first_sub = user_prob_subs.first()
                    ac_sub = user_prob_subs.filter(result=JudgeStatus.ACCEPTED).first()
                    if ac_sub:
                        status = "solved"
                        attempts = user_prob_subs.filter(
                            create_time__lte=ac_sub.create_time
                        ).count()
                        # Time from first attempt to AC
                        time_diff = (ac_sub.create_time - first_sub.create_time).total_seconds() / 60
                        time_spent = round(time_diff, 1)
                    else:
                        status = "attempted"
                        attempts = total_attempts
                        last_sub = user_prob_subs.last()
                        # Time from first attempt to last attempt
                        time_diff = (last_sub.create_time - first_sub.create_time).total_seconds() / 60
                        time_spent = round(time_diff, 1)
                
                user_problems.append({
                    "problem_id": problem._id,
                    "status": status,
                    "attempts": attempts,
                    "time_spent": time_spent
                })
            
            leaderboard.append({
                "rank": idx,
                "username": user['username'],
                "user_id": user['user_id'],
                "score": user['total_score'] or 0,
                "solved": user['solved_count'],
                "flagged": flag_info['flagged'],
                "flagged_reason": flag_info['reason'],
                "finished_at": flag_info['finished_at'],
                "problems": user_problems
            })
        
        return self.success({
            "contest": {
                "id": contest.id,
                "title": contest.title,
                "start_time": contest.start_time.isoformat(),
                "end_time": contest.end_time.isoformat()
            },
            "summary": summary,
            "problem_stats": problem_stats,
            "leaderboard": leaderboard
        })
from django.db.models import Count, Q
from utils.api import APIView
from account.decorators import super_admin_required
from submission.models import Submission, JudgeStatus
from contest.models import Contest


class ContestStatsBatchAPI(APIView):
    """
    Get quick stats for multiple contests at once
    Returns: participant count, submission count, completion rate, top score for each contest
    """
    @admin_role_required
    def get(self, request):
        contest_ids = request.GET.get("contest_ids", "")
        if not contest_ids:
            return self.error("Contest IDs are required")
        
        try:
            # Parse comma-separated contest IDs
            id_list = [int(cid.strip()) for cid in contest_ids.split(",") if cid.strip()]
        except ValueError:
            return self.error("Invalid contest ID format")
        
        if not id_list:
            return self.error("No valid contest IDs provided")
        
        # Fetch contests
        contests = Contest.objects.filter(id__in=id_list)
        
        stats_map = {}
        for contest in contests:
            # Get all submissions for this contest
            contest_subs = Submission.objects.filter(contest_id=contest.id)
            
            # Calculate stats
            participants = contest_subs.values('user_id').distinct().count()
            total_submissions = contest_subs.count()
            
            # Get user stats to find top score and completion rate
            if participants > 0:
                user_problem_data = {} # user_id -> problem_id -> {'score': max_score, 'solved': boolean}
                for sub in contest_subs:
                    uid = sub.user_id
                    pid = sub.problem_id
                    
                    if uid not in user_problem_data:
                        user_problem_data[uid] = {}
                    if pid not in user_problem_data[uid]:
                        user_problem_data[uid][pid] = {'score': 0, 'solved': False}
                    
                    if sub.result == JudgeStatus.ACCEPTED:
                        user_problem_data[uid][pid]['solved'] = True
                    
                    score = 0
                    if hasattr(sub, 'statistic_info') and sub.statistic_info:
                        if isinstance(sub.statistic_info, dict) and 'score' in sub.statistic_info:
                            score = sub.statistic_info.get('score', 0)
                    
                    if score > user_problem_data[uid][pid]['score']:
                        user_problem_data[uid][pid]['score'] = score
                
                # Aggregate user data from unique problem results
                user_data = {}
                for uid, problems_data in user_problem_data.items():
                    user_data[uid] = {'total_score': 0, 'solved_count': 0}
                    for p_id, pdata in problems_data.items():
                        if pdata['solved']:
                            user_data[uid]['solved_count'] += 1
                        user_data[uid]['total_score'] += pdata['score']
                
                # Top score
                top_score = max(u['total_score'] for u in user_data.values()) if user_data else 0
                
                # Completion rate (users with at least 1 AC)
                users_with_solution = sum(1 for u in user_data.values() if u['solved_count'] > 0)
                completion_rate = round((users_with_solution / participants * 100), 1) if participants > 0 else 0
            else:
                top_score = 0
                completion_rate = 0
            
            stats_map[contest.id] = {
                'contest_id': contest.id,
                'participants': participants,
                'submissions': total_submissions,
                'top_score': top_score,
                'completion_rate': completion_rate
            }
        
        return self.success(stats_map)


class AuditLogsAPI(APIView):
    """Get recent admin activity logs for the security feed"""
    
    @super_admin_required
    def get(self, request):
        limit = int(request.GET.get('limit', 30))
        offset = int(request.GET.get('offset', 0))
        
        logs = AdminActivityLog.objects.all().order_by('-timestamp')[offset:offset+limit]
        
        # Format to match frontend expectations
        entries = [{
            'id': log.id,
            'actor': log.username,
            'action': log.get_action_display(),  # Use display name (e.g., "Created" not "CREATE")
            'model': log.resource_type,
            'object_repr': log.resource_name or f"{log.resource_type} #{log.resource_id}" if log.resource_id else "",
            'ip_address': log.ip_address,
            'timestamp': log.timestamp.isoformat()
        } for log in logs]
        
        return self.success({
            'entries': entries,  # Changed from 'logs' to 'entries'
            'total': AdminActivityLog.objects.count()
        })

class NoidConfigAPI(APIView):
    @staticmethod
    def _parse_bool(value):
        if isinstance(value, bool):
            return value
        if isinstance(value, (int, float)):
            return value != 0
        if isinstance(value, str):
            lowered = value.strip().lower()
            if lowered in {"1", "true", "yes", "on"}:
                return True
            if lowered in {"0", "false", "no", "off", ""}:
                return False
        return bool(value)

    def get(self, request):
        # Allow access if super admin OR if correct noid token is provided
        bot_token = request.META.get("HTTP_X_NOID_TOKEN")
        expected_token = os.environ.get("NOID_TOKEN", "nexuscode-noid-secret-123")
        
        if bot_token != expected_token:
            if not (request.user.is_authenticated and request.user.is_super_admin()):
                return self.error("login-required")

        config = NoidGlobalConfig.objects.first()
        if not config:
            config = NoidGlobalConfig.objects.create()
        return self.success({
            "creation_rate_per_hour": config.creation_rate_per_hour,
            "submission_rate_per_hour": config.submission_rate_per_hour,
            "is_active": config.is_active
        })

    @super_admin_required
    def post(self, request):
        data = request.data
        config = NoidGlobalConfig.objects.first()
        if not config:
            config = NoidGlobalConfig.objects.create()

        if "creation_rate_per_hour" in data:
            config.creation_rate_per_hour = float(data["creation_rate_per_hour"])
        if "submission_rate_per_hour" in data:
            config.submission_rate_per_hour = float(data["submission_rate_per_hour"])
        if "is_active" in data:
            config.is_active = self._parse_bool(data["is_active"])
        config.save()

        return self.success()


class NoidAccountOverrideAPI(APIView):
    @staticmethod
    def _parse_bool(value):
        if isinstance(value, bool):
            return value
        if isinstance(value, (int, float)):
            return value != 0
        if isinstance(value, str):
            lowered = value.strip().lower()
            if lowered in {"1", "true", "yes", "on"}:
                return True
            if lowered in {"0", "false", "no", "off", ""}:
                return False
        return bool(value)

    def get(self, request):
        # Allow access if super admin OR if correct noid token is provided
        bot_token = request.META.get("HTTP_X_NOID_TOKEN")
        expected_token = os.environ.get("NOID_TOKEN", "nexuscode-noid-secret-123")
        
        if not (request.user.is_authenticated and request.user.is_super_admin()):
            if bot_token != expected_token:
                return self.error("login-required")

        overrides = NoidUserOverride.objects.all().select_related("user")
        data = []
        for o in overrides:
            data.append({
                "id": o.id,
                "user_id": o.user_id,
                "username": o.user.username,
                "creation_rate_multiplier": o.creation_rate_multiplier,
                "submission_rate_multiplier": o.submission_rate_multiplier,
                "is_active": o.is_active
            })
        return self.success(data)

    @super_admin_required
    def post(self, request):
        data = request.data
        user_id = data.get("user_id")
        if not user_id:
            return self.error("user_id is required")

        override, created = NoidUserOverride.objects.get_or_create(user_id=user_id)
        if "creation_rate_multiplier" in data:
            override.creation_rate_multiplier = float(data["creation_rate_multiplier"])
        if "submission_rate_multiplier" in data:
            override.submission_rate_multiplier = float(data["submission_rate_multiplier"])
        if "is_active" in data:
            override.is_active = self._parse_bool(data["is_active"])
        override.save()

        return self.success()

    @super_admin_required
    def delete(self, request):
        id = request.GET.get("id")
        if not id:
            return self.error("id is required")
        NoidUserOverride.objects.filter(id=id).delete()
        return self.success()


class NoidListAPI(APIView):
    def get(self, request):
        bot_token = request.META.get("HTTP_X_NOID_TOKEN")
        expected_token = os.environ.get("NOID_TOKEN", "nexuscode-noid-secret-123")
        
        if bot_token != expected_token:
            if not (request.user.is_authenticated and request.user.is_super_admin()):
                return self.error("login-required")

        from account.models import User
        # Filter for users that are noids
        # My generator uses usernames like firstnamelastname001xyz or similar
        # and email @nexuscode.in, @nexuscode.bot, @nexuscode.noid, @example.com (some generated noids used this)
        noids = User.objects.filter(
            Q(email__icontains="@nexuscode.in") | 
            Q(email__icontains="@nexuscode.bot") | 
            Q(email__icontains="@nexuscode.noid") |
            Q(email__icontains="@example.com") # Catch legacy generated noids
        ).select_related("userprofile").order_by("-create_time")
        
        def noid_serializer(noid):
            return {
                "id": noid.id,
                "username": noid.username,
                "real_name": noid.userprofile.real_name or noid.username,
                "mood": noid.userprofile.mood if hasattr(noid, 'userprofile') else "",
                "email": noid.email,
                "create_time": noid.create_time.isoformat() if noid.create_time else None,
                "last_login": noid.last_login.isoformat() if noid.last_login else None
            }

        data = self.paginate_data(request, noids)
        data["results"] = [noid_serializer(n) for n in data["results"]]
        return self.success(data)


class NoidProblemIdMapAPI(APIView):
    def get(self, request):
        bot_token = request.META.get("HTTP_X_NOID_TOKEN")
        expected_token = os.environ.get("NOID_TOKEN", "nexuscode-noid-secret-123")

        if bot_token != expected_token:
            if not (request.user.is_authenticated and request.user.is_super_admin()):
                return self.error("login-required")

        rows = Problem.objects.filter(visible=True, contest_id__isnull=True).values("id", "_id")
        by_id = {}
        by_display_id = {}
        for item in rows:
            numeric = str(item["id"])
            display = str(item["_id"]) if item.get("_id") else ""
            by_id[numeric] = display
            if display:
                by_display_id[display] = numeric
        return self.success({
            "by_id": by_id,
            "by_display_id": by_display_id
        })

class ProctorInfoAPI(APIView):
    @admin_role_required
    def get(self, request):
        contest_id = request.GET.get("contest_id")
        user_keyword = request.GET.get("user_id") # named keyword in FE
        if not contest_id:
            return self.error("contest_id is required")

        from contest.models import ContestAttempt
        from django.db.models import Max
        
        # Get the latest attempt ID for each user in this contest
        latest_attempt_ids = ContestAttempt.objects.filter(
            contest_id=contest_id
        ).values('user_id').annotate(
            latest_id=Max('id')
        ).values_list('latest_id', flat=True)
        
        attempts = ContestAttempt.objects.filter(id__in=latest_attempt_ids).select_related('user')
        
        if user_keyword:
            from django.db.models import Q
            attempts = attempts.filter(Q(user__username__icontains=user_keyword) | Q(user__id__icontains=user_keyword))
        
        # Sort by those with most violations or most recent activity
        attempts = attempts.order_by('-fullscreen_exit_count', '-last_heartbeat')

        data = self.paginate_data(request, attempts)
        results = []
        for attempt in data["results"]:
            # Aggregate VM detection and extract actual breach history
            is_vm = False
            vm_indicators = []
            actual_breaches = []
            
            for v in attempt.violations:
                if isinstance(v, dict):
                    # 1. VM Tracking
                    if v.get('is_vm') is True:
                        is_vm = True
                        indicators = v.get('vm_indicators')
                        if indicators:
                            vm_indicators.extend(indicators)
                    
                    # 2. Extract Tauri Cumulative Breach History
                    if 'breach_history' in v and isinstance(v['breach_history'], list):
                        # The Tauri app sends cumulative history; take the longest one as the source of truth
                        if len(v['breach_history']) > len(actual_breaches):
                            actual_breaches = v['breach_history']
            
            results.append({
                "id": attempt.id,
                "last_active": datetime2str(attempt.last_heartbeat) if attempt.last_heartbeat else None,
                "user": attempt.user.username,
                "user_id": attempt.user_id,
                "details": {
                    "user_id": attempt.user_id,
                    "switch_count": attempt.fullscreen_exit_count,
                    "breach_history": actual_breaches,
                    "is_vm": is_vm,
                    "vm_indicators": list(set(vm_indicators)), # Deduplicate indicators
                    "flagged": attempt.flagged,
                    "flagged_reason": attempt.flagged_reason
                }
            })
            
        data["results"] = results
        return self.success(data)
