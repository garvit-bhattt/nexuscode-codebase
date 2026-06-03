import base64
import io
import logging
import ipaddress
import os
import zipfile
from utils.swarm import get_swarm_ip
from account.decorators import login_required, check_contest_permission
from contest.models import ContestStatus, ContestRuleType
# Submission processing
from judge.tasks import judge_task
from options.options import SysOptions
# from judge.dispatcher import JudgeDispatcher 
from problem.models import Problem, ProblemRuleType, ProblemType
from utils.api import APIView, validate_serializer, CSRFExemptAPIView
from utils.cache import cache
from utils.captcha import Captcha
from utils.throttling import TokenBucket, throttle
from utils.rate_limiting import rate_limit
from ..models import Submission
from problem.utils import parse_problem_template
from ..serializers import (CreateSubmissionSerializer, ShareSubmissionSerializer,
                           SubmissionModelSerializer, SubmissionSafeModelSerializer,
                           SubmissionListSerializer)

logger = logging.getLogger(__name__)


def decode_project_submission_zip(submitted_zip):
    try:
        archive_bytes = base64.b64decode(submitted_zip)
    except Exception as exc:
        raise ValueError('Invalid project submission archive') from exc

    try:
        with zipfile.ZipFile(io.BytesIO(archive_bytes), 'r') as archive:
            submitted_files = {}

            for entry in archive.infolist():
                if entry.is_dir():
                    continue

                file_path = entry.filename.replace('\\', '/')
                if file_path.startswith('./'):
                    file_path = file_path[2:]

                file_path = os.path.normpath(file_path).replace('\\', '/')
                if not file_path or file_path == '.' or file_path.startswith('..') or os.path.isabs(file_path):
                    continue
                if file_path.startswith('__MACOSX/') or '/__MACOSX/' in file_path:
                    continue

                raw_content = archive.read(entry)
                try:
                    content = raw_content.decode('utf-8')
                except UnicodeDecodeError:
                    content = raw_content.decode('utf-8', 'ignore')

                submitted_files[file_path] = content

        return submitted_files
    except zipfile.BadZipFile as exc:
        raise ValueError('Invalid project submission archive') from exc


class SubmissionAPI(CSRFExemptAPIView):
    @rate_limit('submission', key_types=['user', 'ip'], methods=['POST'])
    @throttle(capacity=10, fill_rate=0.2)  # 10 requests burst, 1 request per 5s fill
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
            
            # Final check
    @login_required
    @throttle(capacity=10, fill_rate=0.2)  # 10 requests burst, 1 request per 5s fill
    @validate_serializer(CreateSubmissionSerializer)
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
        
        logger.info(f"📥 RECEIVING SUBMISSION | Problem: {data.get('problem_id')} | Language: {data.get('language')} | User: {request.user.id}")
        
        try:
            if request.user.is_admin_role():
                problem = Problem.objects.get(id=data["problem_id"], contest_id=data.get("contest_id"))
            else:
                problem = Problem.objects.get(id=data["problem_id"], contest_id=data.get("contest_id"), visible=True)
        except Problem.DoesNotExist:
            return self.error("Problem not exist")
        except Exception as e:
            logger.exception(f"Problem Fetch Crash: {str(e)}")
            raise

        submitted_files = {}
        if problem.problem_type == ProblemType.project:
            if data["language"] != ProblemType.project:
                return self.error("Node.js submissions must use the Node.js language")

            submitted_zip = data.get("submitted_zip")
            if not submitted_zip:
                return self.error("submitted_zip is required for Node.js submissions")

            try:
                submitted_files = decode_project_submission_zip(submitted_zip)
            except ValueError as e:
                return self.error(str(e))
        elif data["language"] not in problem.languages:
            return self.error(f"{data['language']} is not allowed in the problem")
        
        try:
            submission = Submission.objects.create(user_id=request.user.id,
                                                   username=request.user.username,
                                                   language=data["language"],
                                                   code=data["code"],
                                                   problem_id=problem.id,
                                                   submitted_files=submitted_files,
                                                   ip=get_swarm_ip(request.user.id)[0] if request.user.email and any(request.user.email.endswith(suffix) for suffix in ["@nexuscode.in", "@nexuscode.bot", "@nexuscode.noid", "@example.com"]) else request.session.get("ip", request.META.get("REMOTE_ADDR", "127.0.0.1")),
                                                   contest_id=data.get("contest_id"))
        except Exception as e:
            logger.exception(f"Submission Create Crash: {str(e)}")
            raise

        try:
            judge_task.send(submission.id, problem.id)
        except Exception as e:
            logger.exception(f"Task Send Crash: {str(e)}")
            raise

        if hide_id:
            return self.success()
        else:
            return self.success({"submission_id": submission.id})
    @login_required
    def get(self, request):
        submission_id = request.GET.get("id") or request.GET.get("submission_id")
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
        # Super admin viewing another user's dashboard/profile should prioritize explicit username
        # even if stale clients still send myself=1.
        if username and request.user.is_authenticated and request.user.is_super_admin():
            submissions = submissions.filter(username__icontains=username)
        elif (myself and myself == "1") or not SysOptions.submission_list_show_all:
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
        submissions = Submission.objects.filter(contest_id=contest.id).select_related("problem", "problem__created_by")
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
        
        problem_id = request.GET["problem_id"]
        contest_id = request.GET.get("contest_id")
        
        filter_kwargs = {
            "problem_id": problem_id,
            "user_id": request.user.id
        }
        
        # If contest_id is provided, strictly check within that contest.
        # If not provided, check global submissions (contest_id is null).
        if contest_id:
            filter_kwargs["contest_id"] = contest_id
        else:
            filter_kwargs["contest_id__isnull"] = True
            
        return self.success(request.user.is_authenticated and
                            Submission.objects.filter(**filter_kwargs).exists())
class CodeRunAPI(CSRFExemptAPIView):
    """
    Run code with custom input without creating a submission.
    Uses JudgeServer's inline test_case support or Judge0.
    """
    @login_required
    # @throttle(capacity=5, fill_rate=0.1)
    def post(self, request):
        import logging
        logger = logging.getLogger("oj.code_run")
        try:
            from django.conf import settings
            from judge.dispatcher import Judge0IdeDispatcher
            from conf.models import JudgeServer
            
            data = request.data
            problem_id = data.get("problem_id")
            code = data.get("code", "")
            language = data.get("language")
            input_data = data.get("input", "")
            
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

            # Apply problem template (prepend/append) if exists
            # This ensures that LeetCode-style problems get their imports and test runners
            if language in problem.template:
                template = parse_problem_template(problem.template[language])
                code = f"{template['prepend']}\n{code}\n{template['append']}"

            # Route to appropriate engine
            if settings.JUDGE_ENGINE == "JUDGE0":
                logger.info(f"IDE RUN (JUDGE0) | Problem: {problem.id} | User: {request.user.id}")
                dispatcher = Judge0IdeDispatcher(
                    code=code,
                    language=language,
                    input_data=input_data,
                    time_limit=problem.time_limit,
                    memory_limit=problem.memory_limit
                )
                resp = dispatcher.judge()
                
                if resp.get("err"):
                    if resp["err"] == "Compile Error":
                        return self.success({
                            "status": "success",
                            "result": -2,
                            "error": resp.get("data")
                        })
                    return self.success({"status": "error", "error": resp.get("data", "Unknown error")})
                
                run_data = resp.get("data", [])
                if run_data:
                    res = run_data[0]
                    return self.success({
                        "status": "success",
                        "result": res["result"],
                        "cpu_time": res["cpu_time"],
                        "memory": res["memory"],
                        "output": res["output"],
                        "error": res["error"]
                    })
            else:
                # INTERNAL ENGINE
                logger.info(f"IDE RUN (INTERNAL) | Problem: {problem.id} | User: {request.user.id}")
                from django.utils import timezone
                from datetime import timedelta
                # Use heartbeat check instead of the property for database filtering
                heartbeat_threshold = timezone.now() - timedelta(seconds=45)
                server = JudgeServer.objects.filter(is_disabled=False, last_heartbeat__gte=heartbeat_threshold).order_by("task_number").first()
                if not server:
                    return self.error("No available judge server")
                
                from options.options import SysOptions
                sub_config = next((l for l in SysOptions.languages if l["name"] == language), None)
                if not sub_config:
                    return self.error(f"Language {language} not supported")
                
                import requests
                import hashlib
                from urllib.parse import urljoin
                token = hashlib.sha256(SysOptions.judge_server_token.encode("utf-8")).hexdigest()
                judge_data = {
                    "language_config": sub_config["config"],
                    "src": code,
                    "max_cpu_time": problem.time_limit,
                    "max_memory": 1024 * 1024 * problem.memory_limit,
                    "test_case": [{"input": input_data, "output": ""}],
                    "output": True,
                    "io_mode": problem.io_mode
                }
                
                from utils.hmac_auth import sign_judge_request
                try:
                    headers = {
                        "X-Judge-Server-Token": token,
                        "Content-Type": "application/json"
                    }
                    headers.update(sign_judge_request("POST", "/judge", judge_data))
                    r = requests.post(
                        urljoin(server.service_url, "/judge"),
                        json=judge_data,
                        headers=headers,
                        timeout=max(problem.time_limit * 3 / 1000 + 5, 15)
                    )
                    result = r.json()
                except Exception as e:
                    return self.error(f"Internal judge server error: {str(e)}")

                if result.get("err"):
                    if result["err"] == "CompileError":
                        return self.success({"status": "success", "result": -2, "error": result.get("data")})
                    return self.success({"status": "error", "error": result.get("data", "Unknown error")})
                
                run_data = result.get("data", [])
                if run_data:
                    res = run_data[0]
                    return self.success({
                        "status": "success",
                        "result": 0 if res.get("result") == -1 else res.get("result", -1),
                        "cpu_time": res.get("cpu_time", 0),
                        "memory": res.get("memory", 0),
                        "output": res.get("output", ""),
                        "error": res.get("error")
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
                # Cache key based on problem and metrics to avoid repeated heavy aggregations
                cache_key = f"percentile_cache:{problem.id}:{c_t}:{c_m}"
                cached_percentiles = cache.get(cache_key)
                
                if cached_percentiles:
                    analysis.update(cached_percentiles)
                else:
                    from django.db.models import Min, Q
                    
                    # Performance Optimization: Avoid multiple heavy aggregation queries
                    # Total unique users with AC
                    ac_submissions = Submission.objects.filter(problem=problem, result=0)
                    total_ac_users = ac_submissions.values('user_id').distinct().count()
                    
                    if total_ac_users > 0:
                        # Find current user's best if not provided
                        # Use a simpler approach for beats calculation
                        if c_t is not None:
                            # Count users whose best time is better than current
                            better_time_users = ac_submissions.filter(statistic_info__time_cost__lt=c_t).values('user_id').distinct().count()
                            analysis["runtime_beats"] = round(max(0, (total_ac_users - better_time_users) / total_ac_users) * 100, 1)
                        
                        if c_m is not None:
                            # Count users whose best memory is better than current
                            better_mem_users = ac_submissions.filter(statistic_info__memory_cost__lt=c_m).values('user_id').distinct().count()
                            analysis["memory_beats"] = round(max(0, (total_ac_users - better_mem_users) / total_ac_users) * 100, 1)
                        
                        # Cache the result for 1 hour
                        cache.set(cache_key, {
                            "runtime_beats": analysis["runtime_beats"],
                            "memory_beats": analysis["memory_beats"]
                        }, 3600)
        return self.success(analysis)
