import ipaddress
from account.decorators import login_required, check_contest_permission
from contest.models import ContestStatus, ContestRuleType
from judge.tasks import judge_task
from options.options import SysOptions
# from judge.dispatcher import JudgeDispatcher
from problem.models import Problem, ProblemRuleType
from utils.api import APIView, validate_serializer, CSRFExemptAPIView
from utils.cache import cache
from utils.captcha import Captcha
from utils.throttling import TokenBucket
from ..models import Submission
from ..serializers import (CreateSubmissionSerializer, SubmissionModelSerializer,
                           ShareSubmissionSerializer)
from ..serializers import SubmissionSafeModelSerializer, SubmissionListSerializer
class SubmissionAPI(CSRFExemptAPIView):
    def throttling(self, request):
        # No restrictions for open_api requests
        auth_method = getattr(request, "auth_method", "")
        if auth_method == "api_key":
            return
        user_bucket = TokenBucket(key=str(request.user.id),
                                  redis_conn=cache, **SysOptions.throttling["user"])
        can_consume, wait = user_bucket.consume()
        if not can_consume:
            return "Please wait %d seconds" % (int(wait))
        # ip_bucket = TokenBucket(key=request.session["ip"],
        #                         redis_conn=cache, **SysOptions.throttling["ip"])
        # can_consume, wait = ip_bucket.consume()
        # if not can_consume:
        #     return "Captcha is required"
    @check_contest_permission(check_type="problems")
    def check_contest_permission(self, request):
        from contest.models import ContestUserTimeExtension
        from datetime import timedelta
        from django.utils import timezone
        
        contest = self.contest
        # Allow practice mode for ended contests
        practice_mode = request.data.get("practice_mode", False)
        if contest.status == ContestStatus.CONTEST_ENDED and not practice_mode:
            # Check if user has a time extension that allows them to continue
            try:
                extension = ContestUserTimeExtension.objects.get(
                    user=request.user, 
                    contest=contest
                )
                extended_end = contest.end_time + timedelta(minutes=extension.extra_minutes)
                if timezone.now() <= extended_end:
                    # User is still within their extended time, allow submission
                    pass
                else:
                    return self.error("The contest have ended (including your extended time)")
            except ContestUserTimeExtension.DoesNotExist:
                return self.error("The contest have ended")
        if not request.user.is_contest_admin(contest):
            user_ip = ipaddress.ip_address(request.session.get("ip"))
            if contest.allowed_ip_ranges:
                if not any(user_ip in ipaddress.ip_network(cidr, strict=False) for cidr in contest.allowed_ip_ranges):
                    return self.error("Your IP is not allowed in this contest")
    @validate_serializer(CreateSubmissionSerializer)
    @login_required
    def post(self, request):
        data = request.data
        hide_id = False
        if data.get("contest_id"):
            error = self.check_contest_permission(request)
            if error:
                return error
            contest = self.contest
            if not contest.problem_details_permission(request.user):
                hide_id = True
        if data.get("captcha"):
            if not Captcha(request).check(data["captcha"]):
                return self.error("Invalid captcha")
        error = self.throttling(request)
        if error:
            return self.error(error)
        try:
            problem = Problem.objects.get(id=data["problem_id"], contest_id=data.get("contest_id"), visible=True)
        except Problem.DoesNotExist:
            return self.error("Problem not exist")
        if data["language"] not in problem.languages:
            return self.error(f"{data['language']} is not allowed in the problem")
        submission = Submission.objects.create(user_id=request.user.id,
                                               username=request.user.username,
                                               language=data["language"],
                                               code=data["code"],
                                               problem_id=problem.id,
                                               ip=request.session["ip"],
                                               contest_id=data.get("contest_id"))
        # use this for debug
        # JudgeDispatcher(submission.id, problem.id).judge()
        judge_task.send(submission.id, problem.id)
        if hide_id:
            return self.success()
        else:
            return self.success({"submission_id": submission.id})
    @login_required
    def get(self, request):
        submission_id = request.GET.get("id")
        if not submission_id:
            return self.error("Parameter id doesn't exist")
        try:
            submission = Submission.objects.select_related("problem").get(id=submission_id)
        except Submission.DoesNotExist:
            return self.error("Submission doesn't exist")
        if not submission.check_user_permission(request.user):
            return self.error("No permission for this submission")
        if submission.problem.rule_type == ProblemRuleType.OI or request.user.is_admin_role():
            submission_data = SubmissionModelSerializer(submission).data
        else:
            submission_data = SubmissionSafeModelSerializer(submission).data
        # Check permission to cancel sharing
        submission_data["can_unshare"] = submission.check_user_permission(request.user, check_share=False)
        return self.success(submission_data)
    @validate_serializer(ShareSubmissionSerializer)
    @login_required
    def put(self, request):
        """
        share submission
        """
        try:
            submission = Submission.objects.select_related("problem").get(id=request.data["id"])
        except Submission.DoesNotExist:
            return self.error("Submission doesn't exist")
        if not submission.check_user_permission(request.user, check_share=False):
            return self.error("No permission to share the submission")
        if submission.contest and submission.contest.status == ContestStatus.CONTEST_UNDERWAY:
            return self.error("Can not share submission now")
        submission.shared = request.data["shared"]
        submission.save(update_fields=["shared"])
        return self.success()
class SubmissionListAPI(APIView):
    def get(self, request):
        if not request.GET.get("limit"):
            return self.error("Limit is needed")
        if request.GET.get("contest_id"):
            return self.error("Parameter error")
        submissions = Submission.objects.filter(contest_id__isnull=True).select_related("problem__created_by")
        problem_id = request.GET.get("problem_id")
        myself = request.GET.get("myself")
        result = request.GET.get("result")
        username = request.GET.get("username")
        if problem_id:
            try:
                problem = Problem.objects.get(_id=problem_id, contest_id__isnull=True, visible=True)
            except Problem.DoesNotExist:
                return self.error("Problem doesn't exist")
            submissions = submissions.filter(problem=problem)
        if (myself and myself == "1") or not SysOptions.submission_list_show_all:
            submissions = submissions.filter(user_id=request.user.id)
        elif username:
            submissions = submissions.filter(username__icontains=username)
        if result:
            submissions = submissions.filter(result=result)
        data = self.paginate_data(request, submissions)
        data["results"] = SubmissionListSerializer(data["results"], many=True, user=request.user).data
        return self.success(data)
class ContestSubmissionListAPI(APIView):
    @check_contest_permission(check_type="submissions")
    def get(self, request):
        if not request.GET.get("limit"):
            return self.error("Limit is needed")
        contest = self.contest
        submissions = Submission.objects.filter(contest_id=contest.id).select_related("problem__created_by")
        problem_id = request.GET.get("problem_id")
        myself = request.GET.get("myself")
        result = request.GET.get("result")
        username = request.GET.get("username")
        if problem_id:
            try:
                problem = Problem.objects.get(_id=problem_id, contest_id=contest.id, visible=True)
            except Problem.DoesNotExist:
                return self.error("Problem doesn't exist")
            submissions = submissions.filter(problem=problem)
        if myself and myself == "1":
            submissions = submissions.filter(user_id=request.user.id)
        elif username:
            submissions = submissions.filter(username__icontains=username)
        if result:
            submissions = submissions.filter(result=result)
        # filter the test submissions submitted before contest start
        if contest.status != ContestStatus.CONTEST_NOT_START:
            submissions = submissions.filter(create_time__gte=contest.start_time)
        # During freeze period, only show own submissions
        if contest.rule_type == ContestRuleType.ACM:
            if not contest.real_time_rank and not request.user.is_contest_admin(contest):
                submissions = submissions.filter(user_id=request.user.id)
        data = self.paginate_data(request, submissions)
        data["results"] = SubmissionListSerializer(data["results"], many=True, user=request.user).data
        return self.success(data)
class SubmissionExistsAPI(APIView):
    def get(self, request):
        if not request.GET.get("problem_id"):
            return self.error("Parameter error, problem_id is required")
        return self.success(request.user.is_authenticated and
                            Submission.objects.filter(problem_id=request.GET["problem_id"],
                                                      user_id=request.user.id).exists())
class CodeRunAPI(CSRFExemptAPIView):
    """
    Run code with custom input without creating a submission.
    Uses JudgeServer's inline test_case support.
    """
    @login_required
    def post(self, request):
        import traceback
        import logging
        logger = logging.getLogger("oj.code_run")
        try:
            import hashlib
            import requests
            from django.conf import settings
            from urllib.parse import urljoin
            from conf.models import JudgeServer
            from options.options import SysOptions
            data = request.data
            problem_id = data.get("problem_id")
            code = data.get("code", "")
            language = data.get("language")
            input_data = data.get("input", "")
            logger.warning(f"📥 CODERUN DATA | Lang: {language} | Input: {repr(input_data)}")
            if not isinstance(input_data, str):
                import json
                input_data = json.dumps(input_data)
            if not problem_id or not code or not language:
                return self.error("problem_id, code, and language are required")
            try:
                problem = Problem.objects.get(id=problem_id, visible=True)
            except Problem.DoesNotExist:
                return self.error("Problem not exist")
            if language not in problem.languages:
                return self.error(f"{language} is not allowed for this problem")
            # Get language config
            sub_config = None
            for lang_config in SysOptions.languages:
                if lang_config["name"] == language:
                    sub_config = lang_config
                    break
            if not sub_config:
                return self.error(f"Language {language} not supported")
            # Find an available judge server
            server = None
            if settings.JUDGE_ENGINE != "JUDGE0":
                servers = JudgeServer.objects.filter(is_disabled=False).order_by("task_number")
                for s in servers:
                    if s.status == "normal":
                        server = s
                        break
                if not server:
                    return self.error("No available judge server")
            # Prepare request to Judge
            token = hashlib.sha256(SysOptions.judge_server_token.encode("utf-8")).hexdigest()
            if settings.JUDGE_ENGINE == "JUDGE0":
                language_id = sub_config.get("judge0_id", 71)
                import base64
                payload = {
                    "source_code": base64.b64encode(code.encode("utf-8")).decode("utf-8"),
                    "language_id": language_id,
                    "stdin": base64.b64encode(input_data.encode("utf-8")).decode("utf-8"),
                    "cpu_time_limit": problem.time_limit / 1000,
                    "memory_limit": problem.memory_limit * 1024,
                }
                try:
                    resp = requests.post(
                        urljoin(settings.JUDGE0_URL, "submissions/?base64_encoded=true&wait=true"),
                        json=payload,
                        timeout=30
                    )
                    result = resp.json()
                except Exception as e:
                    return self.error(f"Judge0 error: {str(e)}")
                if result.get("status") and result["status"]["id"] == 6:
                    return self.success({
                        "status": "error",
                        "error": base64.b64decode(result.get("compile_output", "") or "").decode("utf-8", "ignore")
                    })
                return self.success({
                    "status": "success",
                    "result": 0 if result["status"]["id"] == 3 else result["status"]["id"],
                    "cpu_time": int(float(result.get("time", 0)) * 1000),
                    "memory": result.get("memory", 0) * 1024,
                    "output": base64.b64decode(result.get("stdout", "") or "").decode("utf-8", "ignore"),
                    "error": base64.b64decode(result.get("stderr", "") or "").decode("utf-8", "ignore")
                })
            else:
                judge_data = {
                    "language_config": sub_config["config"],
                    "src": code,
                    "max_cpu_time": problem.time_limit,
                    "max_memory": 1024 * 1024 * problem.memory_limit,
                    "test_case": [{"input": input_data, "output": ""}],
                    "output": True,
                    "io_mode": problem.io_mode
                }
                try:
                    resp = requests.post(
                        urljoin(server.service_url, "/judge"),
                        json=judge_data,
                        headers={"X-Judge-Server-Token": token},
                        timeout=max(problem.time_limit * 3 / 1000 + 5, 10)
                    )
                    result = resp.json()
                    logger.warning(f"⚖️  JUDGE RESPONSE | {result}")
                except Exception as e:
                    return self.error(f"Judge server error: {str(e)}")
                if result.get("err"):
                    if result["err"] == "CompileError":
                        return self.success({
                            "status": "success",
                            "result": -2,
                            "error": result.get("data")
                        })
                    return self.success({"status": "error", "error": result.get("data", "Unknown error")})
                run_data = result.get("data", [])
                if run_data and len(run_data) > 0:
                    run_result = run_data[0]
                    # If it's a runtime error (result=4), merge output into error so user sees traceback
                    error_msg = run_result.get("error")
                    if run_result.get("result") == 4 and run_result.get("output"):
                        error_msg = (error_msg + "\n" if error_msg else "") + run_result.get("output")

                    return self.success({
                        "status": "success",
                        "result": 0 if run_result.get("result") == -1 else run_result.get("result", -1),
                        "cpu_time": run_result.get("cpu_time", 0),
                        "memory": run_result.get("memory", 0),
                        "output": run_result.get("output", ""),
                        "error": error_msg
                    })
            return self.error("No result from judge server")
        except Exception as e:
            logger.exception(e)
            return self.error(f"Internal CodeRun Error: {str(e)}")
class SubmissionAnalysisAPI(APIView):
    @login_required
    def get(self, request):
        submission_id = request.GET.get("id")
        if not submission_id:
            return self.error("Parameter id is required")
        try:
            submission = Submission.objects.select_related("problem").get(id=submission_id)
        except Submission.DoesNotExist:
            return self.error("Submission doesn't exist")
        if not submission.check_user_permission(request.user):
            return self.error("No permission for this submission")
        problem = submission.problem
        user_id = request.user.id
        # 1. Calculate total attempts by the user for this problem
        user_attempts = Submission.objects.filter(problem=problem, user_id=user_id).count()
        analysis = {
            "user_attempts": user_attempts,
            "runtime_beats": 0,
            "memory_beats": 0,
        }
        # 2. Benchmarking (only for AC submissions)
        if submission.result == 0:
            stats = submission.statistic_info
            if isinstance(stats, str):
                import json
                try:
                    stats = json.loads(stats)
                except:
                    stats = {}
            # Helper to safely parse metrics as floats (handles "5", "6.60", etc.)
            def get_metric(s, key):
                val = s.get(key)
                if val is None: return None
                try: 
                    return float(val)
                except (ValueError, TypeError): 
                    return None
            c_t = get_metric(stats, "time_cost")
            c_m = get_metric(stats, "memory_cost")
            if c_t is not None or c_m is not None:
                # 1. Fetch all AC submissions for this problem
                all_ac = list(Submission.objects.filter(
                    problem=problem, 
                    result=0
                ).values_list('user_id', 'statistic_info'))
                # 2. Group by user to find best performance
                user_best_metrics = {}
                import json
                for uid, s_info in all_ac:
                    try:
                        if isinstance(s_info, str):
                            s_info = json.loads(s_info)
                        t = get_metric(s_info, "time_cost")
                        m = get_metric(s_info, "memory_cost")
                        if t is None and m is None: continue
                        if uid not in user_best_metrics:
                            user_best_metrics[uid] = {'time': t, 'memory': m}
                        else:
                            if t is not None:
                                if user_best_metrics[uid]['time'] is None or t < user_best_metrics[uid]['time']:
                                    user_best_metrics[uid]['time'] = t
                            if m is not None:
                                if user_best_metrics[uid]['memory'] is None or m < user_best_metrics[uid]['memory']:
                                    user_best_metrics[uid]['memory'] = m
                    except (ValueError, TypeError, AttributeError, json.JSONDecodeError):
                        continue
                total_ac_users = len(user_best_metrics)
                if total_ac_users > 0:
                    beats_time_count = 0
                    beats_memory_count = 0
                    for metrics in user_best_metrics.values():
                        # Percentile: count users WHO HAVE A BEST RESULT THAT IS WORSE THAN OR EQUAL to current
                        # (Lower cost is better)
                        if c_t is not None and metrics['time'] is not None:
                            if metrics['time'] >= c_t:
                                beats_time_count += 1
                        if c_m is not None and metrics['memory'] is not None:
                            if metrics['memory'] >= c_m:
                                beats_memory_count += 1
                    # Fallback to at least 1 (self) if something went wrong but we're here
                    beats_time_count = max(1, beats_time_count)
                    beats_memory_count = max(1, beats_memory_count)
                    analysis["runtime_beats"] = round((beats_time_count / total_ac_users) * 100, 1)
                    analysis["memory_beats"] = round((beats_memory_count / total_ac_users) * 100, 1)
        return self.success(analysis)
