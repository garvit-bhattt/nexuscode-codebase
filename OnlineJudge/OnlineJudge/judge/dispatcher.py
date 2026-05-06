import hashlib
import json
import logging
from urllib.parse import urljoin
import base64
import time
import os

from django.conf import settings
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

import requests
from django.db import transaction, IntegrityError
from django.db.models import F

from account.models import User
from conf.models import JudgeServer
from contest.models import ContestRuleType, ACMContestRank, OIContestRank, ContestStatus
from options.options import SysOptions
from problem.models import Problem, ProblemRuleType, ProblemDifficulty
from problem.utils import parse_problem_template
from submission.models import JudgeStatus, Submission
from utils.cache import cache
from utils.constants import CacheKey

logger = logging.getLogger(__name__)


# 继续处理在队列中的问题
def process_pending_task():
    if cache.llen(CacheKey.waiting_queue):
        # 防止循环引入
        from judge.tasks import judge_task
        tmp_data = cache.rpop(CacheKey.waiting_queue)
        if tmp_data:
            data = json.loads(tmp_data.decode("utf-8"))
            judge_task.send(**data)


class ChooseJudgeServer:
    def __init__(self):
        self.server = None

    def __enter__(self) -> [JudgeServer, None]:
        with transaction.atomic():
            servers = JudgeServer.objects.select_for_update().filter(is_disabled=False).order_by("task_number")
            servers = [s for s in servers if s.status == "normal"]
            for server in servers:
                if server.task_number <= server.cpu_core * 2:
                    server.task_number = F("task_number") + 1
                    server.save(update_fields=["task_number"])
                    self.server = server
                    return server
        return None

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.server:
            JudgeServer.objects.filter(id=self.server.id).update(task_number=F("task_number") - 1)


class DispatcherBase(object):
    def __init__(self):
        self.token = hashlib.sha256(SysOptions.judge_server_token.encode("utf-8")).hexdigest()

    def _request(self, url, data=None):
        from utils.resilience import CircuitBreaker
        from utils.hmac_auth import sign_judge_request, verify_judge_response
        import ssl
        import urllib3
        
        breaker = CircuitBreaker("internal_judge")
        
        if breaker.is_open():
            logger.error("🚨 CIRCUIT BREAKER OPEN | Internal judge server is unreachable or slow. Skipping request.")
            return {"err": "System Error", "data": "Internal judge server is currently overloaded. Please try again soon."}

        # Prepare headers with HMAC authentication
        headers = {"X-Judge-Server-Token": self.token}
        
        # Add HMAC signature if HMAC key is configured
        hmac_key = os.getenv('JUDGE_SERVER_HMAC_KEY')
        if hmac_key:
            try:
                from urllib.parse import urlparse
                parsed_url = urlparse(url)
                path = parsed_url.path
                method = "POST" if data else "GET"
                
                hmac_headers = sign_judge_request(method, path, data)
                headers.update(hmac_headers)
                logger.debug(f"Added HMAC signature to request: {path}")
            except Exception as e:
                logger.error(f"Failed to sign request with HMAC: {e}")
                return {"err": "System Error", "data": "Failed to sign request"}
        
        # Configure HTTPS client settings
        session = requests.Session()
        
        # Check if URL uses HTTPS
        if url.startswith('https://'):
            # Configure TLS/SSL settings
            tls_verify = True
            
            # Check if custom CA certificate is configured
            ca_cert_path = os.getenv('TLS_CA_CERT_PATH')
            if ca_cert_path and os.path.exists(ca_cert_path):
                session.verify = ca_cert_path
                logger.debug(f"Using custom CA certificate: {ca_cert_path}")
            
            # Check if self-signed certificates are allowed (dev only)
            allow_self_signed = os.getenv('TLS_ALLOW_SELF_SIGNED', 'false').lower() == 'true'
            env = os.getenv('OJ_ENV', 'dev')
            
            if allow_self_signed and env == 'dev':
                session.verify = False
                urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
                logger.warning("TLS certificate verification disabled for development")
            elif allow_self_signed and env != 'dev':
                logger.error("TLS_ALLOW_SELF_SIGNED=true is not allowed in non-development environments")
                return {"err": "System Error", "data": "Invalid TLS configuration"}
            
            # Configure TLS version
            tls_min_version = os.getenv('TLS_MIN_VERSION', '1.2')
            adapter = requests.adapters.HTTPAdapter()
            
            # Create SSL context with minimum TLS version
            ssl_context = ssl.create_default_context()
            if tls_min_version == '1.3':
                ssl_context.minimum_version = ssl.TLSVersion.TLSv1_3
            else:
                ssl_context.minimum_version = ssl.TLSVersion.TLSv1_2
            
            # Mount the adapter
            session.mount('https://', adapter)
        
        kwargs = {"headers": headers, "timeout": 15}
        if data:
            kwargs["json"] = data
            
        try:
            response = session.request("POST" if data else "GET", url, **kwargs)
            response.raise_for_status()
            res = response.json()
            
            # Verify HMAC signature on response if HMAC is enabled
            if hmac_key:
                try:
                    response_signature = response.headers.get('X-Signature')
                    response_timestamp = response.headers.get('X-Timestamp')
                    
                    if response_signature and response_timestamp:
                        response_body = response.text
                        verify_judge_response(response_body, response_signature, response_timestamp)
                        logger.debug("Response HMAC signature verified successfully")
                    else:
                        logger.warning("Response missing HMAC signature headers")
                except Exception as e:
                    logger.error(f"Response HMAC verification failed: {e}")
                    return {"err": "System Error", "data": "Response signature verification failed"}
            
            breaker.report_success()
            return res
        except requests.exceptions.SSLError as e:
            breaker.report_failure()
            logger.error(f"SSL/TLS error connecting to judge server: {e}")
            return {"err": "System Error", "data": "SSL/TLS connection failed"}
        except requests.exceptions.ConnectionError as e:
            breaker.report_failure()
            logger.error(f"Connection error to judge server: {e}")
            return {"err": "System Error", "data": "Connection failed"}
        except Exception as e:
            breaker.report_failure()
            logger.exception(f"Internal Judge Request Failed: {e}")
            return None


class SPJCompiler(DispatcherBase):
    def __init__(self, spj_code, spj_version, spj_language):
        super().__init__()
        spj_compile_config = list(filter(lambda config: spj_language == config["name"], SysOptions.spj_languages))[0]["spj"][
            "compile"]
        self.data = {
            "src": spj_code,
            "spj_version": spj_version,
            "spj_compile_config": spj_compile_config
        }

    def compile_spj(self):
        with ChooseJudgeServer() as server:
            if not server:
                return "No available judge_server"
            result = self._request(urljoin(server.service_url, "compile_spj"), data=self.data)
            if not result:
                return "Failed to call judge server"
            if result["err"]:
                return result["data"]


class Judge0Dispatcher(DispatcherBase):
    def __init__(self, submission, problem, code=None):
        super().__init__()
        self.submission = submission
        self.problem = problem
        self.code = code or submission.code

    def _map_status(self, judge0_status_id):
        # Maps Judge0 status to NexusCode JudgeStatus
        # Judge0 Status IDs: https://github.com/judge0/judge0/blob/master/docs/api.md#statuses-and-languages
        # 1: In Queue, 2: Processing, 3: Accepted, 4: Wrong Answer, 5: Time Limit Exceeded
        # 6: Compilation Error, 7-12: Runtime Errors, 13: Internal Error, 14: Exec Format Error
        mapping = {
            3: JudgeStatus.ACCEPTED,
            4: JudgeStatus.WRONG_ANSWER,
            5: JudgeStatus.CPU_TIME_LIMIT_EXCEEDED,
            6: JudgeStatus.COMPILE_ERROR,
            7: JudgeStatus.RUNTIME_ERROR,  # SIGSEGV
            8: JudgeStatus.RUNTIME_ERROR,  # SIGXFSZ
            9: JudgeStatus.RUNTIME_ERROR,  # SIGFPE
            10: JudgeStatus.RUNTIME_ERROR, # SIGABRT
            11: JudgeStatus.RUNTIME_ERROR, # NZEC
            12: JudgeStatus.RUNTIME_ERROR, # Other
            13: JudgeStatus.SYSTEM_ERROR,  # Internal Error
            14: JudgeStatus.SYSTEM_ERROR   # Exec Format Error
        }
        result = mapping.get(judge0_status_id, JudgeStatus.SYSTEM_ERROR)
        if judge0_status_id not in mapping:
            logger.warning(f"⚠️  UNKNOWN STATUS | Judge0 returned status {judge0_status_id}, treating as SYSTEM_ERROR")
        return result

    def judge(self):
        logger.info(f"📥 NEW SUBMISSION | ID: {self.submission.id} | Language: {self.submission.language} | User: {self.submission.user_id}")
        # Get language config from SysOptions to retrieve judge0_id
        try:
            sub_config = list(filter(lambda item: self.submission.language == item["name"], SysOptions.languages))[0]
            language_id = sub_config.get("judge0_id", 71) # Default to Python3 if missing
            logger.info(f"🔧 LANGUAGE CONFIG | {sub_config['name']} → Judge0 ID {language_id}")
        except Exception as e:
            logger.warning(f"⚠️  LANGUAGE NOT FOUND | '{self.submission.language}' not in config, using Python3 (ID:71) as fallback")
            language_id = 71
        
        # Prepare test cases
        test_case_dir = os.path.join(settings.TEST_CASE_DIR, self.problem.test_case_id)
        info_file = os.path.join(test_case_dir, "info")
        with open(info_file, "r") as f:
            info = json.load(f)
        
        Submission.objects.filter(id=self.submission.id).update(result=JudgeStatus.JUDGING)
        
        submissions = []
        tc_indices = []
        for index, tc_data in info["test_cases"].items():
            in_path = os.path.join(test_case_dir, tc_data["input_name"])
            out_path = os.path.join(test_case_dir, tc_data.get("output_name", ""))
            
            with open(in_path, "rb") as f:
                stdin = base64.b64encode(f.read()).decode("utf-8")
            
            expected_output = None
            if os.path.exists(out_path):
                with open(out_path, "rb") as f:
                    expected_output = base64.b64encode(f.read()).decode("utf-8")

            submissions.append({
                "source_code": base64.b64encode(self.code.encode("utf-8")).decode("utf-8"),
                "language_id": language_id,
                "compiler_options": "-std=c++17" if language_id == 54 else "",
                "stdin": stdin,
                "expected_output": expected_output,
                "cpu_time_limit": self.problem.time_limit / 1000,
                "memory_limit": self.problem.memory_limit * 1024,
            })
            tc_indices.append(index)

        # Batch Submit to Judge0
        from utils.resilience import CircuitBreaker
        breaker = CircuitBreaker("judge0")
        
        if breaker.is_open():
            logger.error("🚨 CIRCUIT BREAKER OPEN | Skipping Judge0 submission to prevent cascading failure.")
            return {"err": "System Error", "data": "Judging system is currently under high load or unavailable. Please try again in 60 seconds."}

        logger.info(f"🚀 SENDING TO JUDGE | {len(submissions)} test cases → Judge0")
        try:
            response = requests.post(
                urljoin(settings.JUDGE0_URL, "submissions/batch?base64_encoded=true"),
                json={"submissions": submissions},
                timeout=15 # Tightened timeout for better fail-fast
            )
            response.raise_for_status()
            response_data = response.json()
            breaker.report_success()
            logger.info(f"📨 JUDGE0 RESPONSE | Received batch response")
        except Exception as e:
            breaker.report_failure()
            logger.error(f"❌ CONNECTION ERROR | Judge0 unreachable or slow: {e}")
            return {"err": "System Error", "data": f"Judge0 connection failed: {str(e)}"}

        # Return tokens and metadata for async polling
        if isinstance(response_data, list) and len(response_data) > 0 and "token" in response_data[0] and "status" not in response_data[0]:
            tokens = [x["token"] for x in response_data]
            return {"err": None, "data": tokens, "tc_indices": tc_indices, "language_id": language_id, "is_async": True}

        # Handle Immediate Response (if any)

        results = []
        for i, resp in enumerate(response_data):
            if not resp.get("status"):
                logger.error(f"❌ MISSING STATUS | Test case {tc_indices[i]} returned no status")
                results.append({"result": JudgeStatus.SYSTEM_ERROR, "cpu_time": 0, "memory": 0, "test_case": tc_indices[i]})
                continue

            status_id = resp["status"]["id"]
            if status_id == 6: # Compile Error
                compile_output = base64.b64decode(resp.get("compile_output", "") or "").decode("utf-8", "ignore")
                return {"err": "Compile Error", "data": compile_output}

            results.append({
                "test_case": tc_indices[i],
                "result": self._map_status(status_id),
                "cpu_time": int(float(resp.get("time") or 0) * 1000),
                "memory": int(resp.get("memory") or 0) * 1024,
                "output": base64.b64decode(resp.get("stdout", "") or "").decode("utf-8", "ignore"),
                "stderr": base64.b64decode(resp.get("stderr", "") or "").decode("utf-8", "ignore")
            })
        
        # Log final result summary
        accepted = sum(1 for r in results if r['result'] == JudgeStatus.ACCEPTED)
        total = len(results)
        if accepted == total:
            logger.info(f"✅ ACCEPTED | All {total} test cases passed!")
        else:
            logger.info(f"📊 RESULT | {accepted}/{total} test cases passed")
        return {"err": None, "data": results}


class Judge0IdeDispatcher(Judge0Dispatcher):
    def __init__(self, code, language, input_data, time_limit, memory_limit):
        # We don't need submission or problem objects for IDE run
        # Use DispatcherBase.__init__(self) to correctly skip Judge0Dispatcher.__init__
        DispatcherBase.__init__(self)
        self.code = code
        self.language = language
        self.input_data = input_data
        self.time_limit = time_limit
        self.memory_limit = memory_limit

    def judge(self):
        # Get language config to retrieve judge0_id
        try:
            sub_config = list(filter(lambda item: self.language == item["name"], SysOptions.languages))[0]
            language_id = sub_config.get("judge0_id", 71)
        except Exception:
            language_id = 71
        
        stdin = base64.b64encode(self.input_data.encode("utf-8")).decode("utf-8")
        
        payload = {
            "source_code": base64.b64encode(self.code.encode("utf-8")).decode("utf-8"),
            "language_id": language_id,
            "stdin": stdin,
            "cpu_time_limit": self.time_limit / 1000,
            "memory_limit": self.memory_limit * 1024,
        }

        from utils.resilience import CircuitBreaker
        breaker = CircuitBreaker("judge0_ide")
        
        if breaker.is_open():
            return {"err": "System Error", "data": "IDE runner is temporarily unavailable due to high load. Try again in 60s."}

        try:
            response = requests.post(
                urljoin(settings.JUDGE0_URL, "submissions/?base64_encoded=true&wait=true"),
                json=payload,
                timeout=10 # Very tight timeout for IDE runs
            )
            response.raise_for_status()
            resp = response.json()
            breaker.report_success()
        except Exception as e:
            breaker.report_failure()
            logger.error(f"Judge0 IDE Error: {e}")
            return {"err": "System Error", "data": f"Judge0 connection failed: {str(e)}"}

        # Handle Async Response (Single Token)
        if "token" in resp and "status" not in resp:
            token = resp["token"]
            for _ in range(20): # Poll for up to 20 seconds
                time.sleep(1)
                try:
                    poll_resp = requests.get(
                        urljoin(settings.JUDGE0_URL, f"submissions/{token}?base64_encoded=true&fields=token,stdout,stderr,status,memory,time,compile_output"),
                        timeout=30
                    ).json()
                    
                    # Safety check: if status is None/missing, assume processing
                    status_id = poll_resp.get("status", {}).get("id", 1) if poll_resp.get("status") else 1
                    if status_id > 2:
                        resp = poll_resp
                        break
                except Exception as e:
                    logger.error(f"Polling error (IDE): {e}")
                    pass

        if "status" not in resp:
            return {"err": "System Error", "data": f"Invalid response from Judge0: {str(resp)[:100]}..."}

        status_id = resp["status"]["id"]
        if status_id == 6: # Compile Error
            return {"err": "Compile Error", "data": base64.b64decode(resp.get("compile_output", "") or "").decode("utf-8", "ignore")}

        return {
            "err": None,
            "data": [{
                "result": self._map_status(status_id),
                "cpu_time": int(float(resp.get("time") or 0) * 1000),
                "memory": int(resp.get("memory") or 0) * 1024,
                "output": base64.b64decode(resp.get("stdout", "") or "").decode("utf-8", "ignore"),
                "error": base64.b64decode(resp.get("stderr", "") or "").decode("utf-8", "ignore")
            }]
        }


class JudgeDispatcher(DispatcherBase):
    def __init__(self, submission_id, problem_id):
        super().__init__()
        self.submission = Submission.objects.get(id=submission_id)
        self.contest_id = self.submission.contest_id
        self.last_result = self.submission.result if self.submission.info else None

        if self.contest_id:
            self.problem = Problem.objects.select_related("contest").get(id=problem_id, contest_id=self.contest_id)
            self.contest = self.problem.contest
        else:
            self.problem = Problem.objects.get(id=problem_id)

    def _send_socket_update(self):
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f"submission_{self.submission.id}",
            {
                "type": "submission_update",
                "message": {
                    "id": self.submission.id,
                    "result": self.submission.result,
                    "statistic_info": self.submission.statistic_info,
                    "info": self.submission.info
                }
            }
        )

    def _compute_statistic_info(self, resp_data):
        # 用时和内存占用保存为多个测试点中最长的那个
        if not resp_data:
            self.submission.statistic_info["time_cost"] = 0
            self.submission.statistic_info["memory_cost"] = 0
            return
        self.submission.statistic_info["time_cost"] = max([x["cpu_time"] for x in resp_data])
        self.submission.statistic_info["memory_cost"] = max([x["memory"] for x in resp_data])

        # sum up the score in OI mode
        if self.problem.rule_type == ProblemRuleType.OI:
            score = 0
            try:
                for i in range(len(resp_data)):
                    if resp_data[i]["result"] == JudgeStatus.ACCEPTED:
                        resp_data[i]["score"] = self.problem.test_case_score[i]["score"]
                        score += resp_data[i]["score"]
                    else:
                        resp_data[i]["score"] = 0
            except IndexError:
                logger.error(f"Index Error raised when summing up the score in problem {self.problem.id}")
                self.submission.statistic_info["score"] = 0
                return
            self.submission.statistic_info["score"] = score

    def judge(self):
        language = self.submission.language
        
        # --- [Universal SQL Auto-Detection Fix] ---
        # If code looks like SQL, force our robust SQL executor to avoid Python-mismatch crashes
        code_preview = self.submission.code.lstrip().upper()
        sql_keywords = ["SELECT", "WITH", "CREATE", "INSERT", "UPDATE", "DELETE"]
        if any(code_preview.startswith(x) for x in sql_keywords):
            # Only force if it's not already something else that might overlap (very unlikely)
            logger.info(f"🔍 AUTO-DETECT | Code resembles SQL. Routing to SQL executor.")
            language = "SQL"
        # ------------------------------------------
        
        sub_config = list(filter(lambda item: language == item["name"], SysOptions.languages))[0]
        spj_config = {}
        if self.problem.spj_code:
            for lang in SysOptions.spj_languages:
                if lang["name"] == self.problem.spj_language:
                    spj_config = lang["spj"]
                    break

        if language in self.problem.template:
            template = parse_problem_template(self.problem.template[language])
            code = f"{template['prepend']}\n{self.submission.code}\n{template['append']}"
        else:
            code = self.submission.code

        data = {
            "language_config": sub_config["config"],
            "src": code,
            "max_cpu_time": self.problem.time_limit,
            "max_memory": 1024 * 1024 * self.problem.memory_limit,
            "test_case_id": self.problem.test_case_id,
            "output": True,
            "spj_version": self.problem.spj_version,
            "spj_config": spj_config.get("config"),
            "spj_compile_config": spj_config.get("compile"),
            "spj_src": self.problem.spj_code,
            "io_mode": self.problem.io_mode
        }

        logger.info(f"DEBUG | [LEVEL 3] ACTIVE ENGINE: {settings.JUDGE_ENGINE} | FOR SUBMISSION: {self.submission.id}")
        print(f"!!! [LEVEL 3] FORCED ENGINE: JUDGE0 !!! FOR SUBMISSION: {self.submission.id}")
        logger.info(f"DEBUG | [LEVEL 3] FORCED ENGINE: JUDGE0 | FOR SUBMISSION: {self.submission.id}")
        if True: # HARD OVERRIDE: Skip settings.JUDGE_ENGINE check
            resp = Judge0Dispatcher(self.submission, self.problem, code=code).judge()
        else:
            with ChooseJudgeServer() as server:
                if not server:
                    data = {"submission_id": self.submission.id, "problem_id": self.problem.id}
                    cache.lpush(CacheKey.waiting_queue, json.dumps(data))
                    return
                Submission.objects.filter(id=self.submission.id).update(result=JudgeStatus.JUDGING)
                self.submission.result = JudgeStatus.JUDGING # Update local object to send correct status
                self._send_socket_update()
                resp = self._request(urljoin(server.service_url, "/judge"), data=data)

        if not resp:
            Submission.objects.filter(id=self.submission.id).update(result=JudgeStatus.SYSTEM_ERROR)
            return

        if resp.get("is_async"):
            # Enqueue the background polling task and finish the main judge worker
            from judge.tasks import poll_judge0_results_task
            poll_judge0_results_task.send(
                submission_id=self.submission.id,
                problem_id=self.problem.id,
                tokens=resp["data"],
                tc_indices=resp["tc_indices"],
                language_id=resp["language_id"]
            )
            logger.info(f"📡 ASYNC HANDOFF | Submission {self.submission.id} handed to poll_judge0_results_task")
            return

        logger.info(f"--- Calling update_submission_result for {self.submission.id} ---")
        self.update_submission_result(resp)
        logger.info(f"--- Finished update_submission_result for {self.submission.id} ---")

    def update_submission_result(self, resp):
        if resp["err"]:
            logger.info(f"DEBUG: Compile Error Detected for {self.submission.id}: {resp['err']}")
            if resp["err"] in ["Compile Error", "CompileError"]:
                self.submission.result = JudgeStatus.COMPILE_ERROR
            else:
                self.submission.result = JudgeStatus.SYSTEM_ERROR
                
            self.submission.statistic_info = {
                "err_info": resp["data"],
                "score": 0,
                "time_cost": 0,
                "memory_cost": 0
            }
            logger.info(f"DEBUG: Stats updated for {self.submission.id}")
        else:
            resp["data"].sort(key=lambda x: int(x["test_case"]))
            self.submission.info = resp
            self._compute_statistic_info(resp["data"])
            # Clear any stale error info from previous runs on success
            try:
                if "err_info" in self.submission.statistic_info:
                    self.submission.statistic_info["err_info"] = ""
            except Exception:
                # Keep judging result even if statistic_info shape is unexpected
                pass
            error_test_case = list(filter(lambda case: case["result"] != 0, resp["data"]))
            # ACM模式下,多个测试点全部正确则AC，否则取第一个错误的测试点的状态
            # OI模式下, 若多个测试点全部正确则AC， 若全部错误则取第一个错误测试点状态，否则为部分正确
            if not error_test_case:
                self.submission.result = JudgeStatus.ACCEPTED
            elif self.problem.rule_type == ProblemRuleType.ACM or len(error_test_case) == len(resp["data"]):
                self.submission.result = error_test_case[0]["result"]
                if error_test_case[0].get("stderr"):
                    self.submission.statistic_info["err_info"] = error_test_case[0]["stderr"]
            else:
                self.submission.result = JudgeStatus.PARTIALLY_ACCEPTED
                if error_test_case[0].get("stderr"):
                    self.submission.statistic_info["err_info"] = error_test_case[0]["stderr"]
        self.submission.save()
        self._send_socket_update()

        if self.contest_id:
            with transaction.atomic():
                self.update_contest_problem_status()
                # Update contest ranks for regular users
                # Skip rank updates only for admin users to avoid polluting leaderboards
                is_admin = User.objects.get(id=self.submission.user_id).is_contest_admin(self.contest)
                if not is_admin:
                    try:
                        self.update_contest_rank()
                        logger.info(f"Contest rank updated for user {self.submission.user_id} in contest {self.contest_id}")
                    except Exception as e:
                        logger.error(f"Failed to update contest rank for user {self.submission.user_id}: {e}")
                        # Don't fail the entire submission if rank update fails
                        pass
                else:
                    logger.info(f"Skipping rank update for admin user {self.submission.user_id}")
        else:
            if self.last_result:
                self.update_problem_status_rejudge()
            else:
                self.update_problem_status()

        # 至此判题结束，尝试处理任务队列中剩余的任务
        process_pending_task()

    def update_problem_status_rejudge(self):
        result = str(self.submission.result)
        problem_id = str(self.problem.id)
        with transaction.atomic():
            # update problem status
            problem = Problem.objects.select_for_update().get(contest_id=self.contest_id, id=self.problem.id)
            if self.last_result != JudgeStatus.ACCEPTED and self.submission.result == JudgeStatus.ACCEPTED:
                problem.accepted_number += 1
            problem_info = problem.statistic_info
            problem_info[self.last_result] = problem_info.get(self.last_result, 1) - 1
            problem_info[result] = problem_info.get(result, 0) + 1
            problem.save(update_fields=["accepted_number", "statistic_info"])

            profile = User.objects.select_for_update().get(id=self.submission.user_id).userprofile
            if problem.rule_type == ProblemRuleType.ACM:
                acm_problems_status = profile.acm_problems_status.get("problems", {})
                if acm_problems_status[problem_id]["status"] != JudgeStatus.ACCEPTED:
                    acm_problems_status[problem_id]["status"] = self.submission.result
                    if self.submission.result == JudgeStatus.ACCEPTED:
                        profile.accepted_number += 1
                profile.acm_problems_status["problems"] = acm_problems_status
                profile.save(update_fields=["accepted_number", "acm_problems_status"])

            else:
                oi_problems_status = profile.oi_problems_status.get("problems", {})
                score = self.submission.statistic_info["score"]
                if oi_problems_status[problem_id]["status"] != JudgeStatus.ACCEPTED:
                    # minus last time score, add this tim score
                    profile.add_score(this_time_score=score,
                                      last_time_score=oi_problems_status[problem_id]["score"])
                    oi_problems_status[problem_id]["score"] = score
                    oi_problems_status[problem_id]["status"] = self.submission.result
                    if self.submission.result == JudgeStatus.ACCEPTED:
                        profile.accepted_number += 1
                profile.oi_problems_status["problems"] = oi_problems_status
                profile.save(update_fields=["accepted_number", "oi_problems_status"])

    def update_problem_status(self):
        result = str(self.submission.result)
        problem_id = str(self.problem.id)
        with transaction.atomic():
            # update problem status
            problem = Problem.objects.select_for_update().get(contest_id=self.contest_id, id=self.problem.id)
            problem.submission_number += 1
            if self.submission.result == JudgeStatus.ACCEPTED:
                problem.accepted_number += 1
            problem_info = problem.statistic_info
            problem_info[result] = problem_info.get(result, 0) + 1
            problem.save(update_fields=["accepted_number", "submission_number", "statistic_info"])

            # update_userprofile
            user = User.objects.select_for_update().get(id=self.submission.user_id)
            user_profile = user.userprofile
            user_profile.submission_number += 1

            # XP Calculation
            xp_map = {ProblemDifficulty.Low: 10, ProblemDifficulty.Mid: 30, ProblemDifficulty.High: 50}
            xp_to_award = xp_map.get(problem.difficulty, 10)
            
            # Check for Daily Challenge Bonus
            from django.utils import timezone
            from problem.models import DailyChallenge
            today = timezone.now().date()
            try:
                daily_challenge = DailyChallenge.objects.get(date=today)
                if daily_challenge.problem_id == problem.id:
                    xp_to_award *= 2
            except DailyChallenge.DoesNotExist:
                pass

            if problem.rule_type == ProblemRuleType.ACM:
                acm_problems_status = user_profile.acm_problems_status.get("problems", {})
                if problem_id not in acm_problems_status:
                    acm_problems_status[problem_id] = {"status": self.submission.result, "_id": self.problem._id}
                    if self.submission.result == JudgeStatus.ACCEPTED:
                        user_profile.accepted_number += 1
                        user_profile.xp += xp_to_award
                elif acm_problems_status[problem_id]["status"] != JudgeStatus.ACCEPTED:
                    acm_problems_status[problem_id]["status"] = self.submission.result
                    if self.submission.result == JudgeStatus.ACCEPTED:
                        user_profile.accepted_number += 1
                        user_profile.xp += xp_to_award
                user_profile.acm_problems_status["problems"] = acm_problems_status
                user_profile.save(update_fields=["submission_number", "accepted_number", "acm_problems_status", "xp"])

            else:
                oi_problems_status = user_profile.oi_problems_status.get("problems", {})
                score = self.submission.statistic_info["score"]
                if problem_id not in oi_problems_status:
                    user_profile.add_score(score)
                    oi_problems_status[problem_id] = {"status": self.submission.result,
                                                      "_id": self.problem._id,
                                                      "score": score}
                    if self.submission.result == JudgeStatus.ACCEPTED:
                        user_profile.accepted_number += 1
                        user_profile.xp += xp_to_award
                elif oi_problems_status[problem_id]["status"] != JudgeStatus.ACCEPTED:
                    # minus last time score, add this time score
                    user_profile.add_score(this_time_score=score,
                                           last_time_score=oi_problems_status[problem_id]["score"])
                    oi_problems_status[problem_id]["score"] = score
                    oi_problems_status[problem_id]["status"] = self.submission.result
                    if self.submission.result == JudgeStatus.ACCEPTED:
                        user_profile.accepted_number += 1
                        user_profile.xp += xp_to_award
                user_profile.oi_problems_status["problems"] = oi_problems_status
                user_profile.save(update_fields=["submission_number", "accepted_number", "oi_problems_status", "xp"])

    def update_contest_problem_status(self):
        with transaction.atomic():
            user = User.objects.select_for_update().get(id=self.submission.user_id)
            user_profile = user.userprofile
            problem_id = str(self.problem.id)
            if self.contest.rule_type == ContestRuleType.ACM:
                contest_problems_status = user_profile.acm_problems_status.get("contest_problems", {})
                if problem_id not in contest_problems_status:
                    contest_problems_status[problem_id] = {"status": self.submission.result, "_id": self.problem._id}
                elif contest_problems_status[problem_id]["status"] != JudgeStatus.ACCEPTED:
                    contest_problems_status[problem_id]["status"] = self.submission.result
                else:
                    # 如果已AC， 直接跳过 不计入任何计数器
                    return
                user_profile.acm_problems_status["contest_problems"] = contest_problems_status
                user_profile.save(update_fields=["acm_problems_status"])

            elif self.contest.rule_type == ContestRuleType.OI:
                contest_problems_status = user_profile.oi_problems_status.get("contest_problems", {})
                score = self.submission.statistic_info["score"]
                if problem_id not in contest_problems_status:
                    contest_problems_status[problem_id] = {"status": self.submission.result,
                                                           "_id": self.problem._id,
                                                           "score": score}
                else:
                    contest_problems_status[problem_id]["score"] = score
                    contest_problems_status[problem_id]["status"] = self.submission.result
                user_profile.oi_problems_status["contest_problems"] = contest_problems_status
                user_profile.save(update_fields=["oi_problems_status"])

            problem = Problem.objects.select_for_update().get(contest_id=self.contest_id, id=self.problem.id)
            result = str(self.submission.result)
            problem_info = problem.statistic_info
            problem_info[result] = problem_info.get(result, 0) + 1
            problem.submission_number += 1
            if self.submission.result == JudgeStatus.ACCEPTED:
                problem.accepted_number += 1
            problem.save(update_fields=["submission_number", "accepted_number", "statistic_info"])

    def update_contest_rank(self):
        # Always clear cache when updating ranks
        cache.delete(f"{CacheKey.contest_rank_cache}:{self.contest.id}")

        def get_rank(model):
            return model.objects.select_for_update().get(user_id=self.submission.user_id, contest=self.contest)

        if self.contest.rule_type == ContestRuleType.ACM:
            model = ACMContestRank
            func = self._update_acm_contest_rank
        else:
            model = OIContestRank
            func = self._update_oi_contest_rank

        try:
            rank = get_rank(model)
            logger.info(f"Found existing rank record for user {self.submission.user_id}")
        except model.DoesNotExist:
            try:
                logger.info(f"Creating new rank record for user {self.submission.user_id} in contest {self.contest.id}")
                model.objects.create(user_id=self.submission.user_id, contest=self.contest)
                rank = get_rank(model)
                logger.info(f"Successfully created rank record: {rank.id}")
            except IntegrityError as e:
                logger.warning(f"IntegrityError creating rank (likely race condition): {e}")
                rank = get_rank(model)
            except Exception as e:
                logger.error(f"Unexpected error creating rank record: {e}")
                raise
        func(rank)

    def _update_acm_contest_rank(self, rank):
        info = rank.submission_info.get(str(self.submission.problem_id))
        # 因前面更改过，这里需要重新获取
        problem = Problem.objects.select_for_update().get(contest_id=self.contest_id, id=self.problem.id)
        # 此题提交过
        if info:
            if info["is_ac"]:
                return

            rank.submission_number += 1
            if self.submission.result == JudgeStatus.ACCEPTED:
                rank.accepted_number += 1
                info["is_ac"] = True
                info["ac_time"] = (self.submission.create_time - self.contest.start_time).total_seconds()
                rank.total_time += info["ac_time"] + info["error_number"] * 20 * 60

                if problem.accepted_number == 1:
                    info["is_first_ac"] = True
            elif self.submission.result != JudgeStatus.COMPILE_ERROR:
                info["error_number"] += 1

        # 第一次提交
        else:
            rank.submission_number += 1
            info = {"is_ac": False, "ac_time": 0, "error_number": 0, "is_first_ac": False}
            if self.submission.result == JudgeStatus.ACCEPTED:
                rank.accepted_number += 1
                info["is_ac"] = True
                info["ac_time"] = (self.submission.create_time - self.contest.start_time).total_seconds()
                rank.total_time += info["ac_time"]

                if problem.accepted_number == 1:
                    info["is_first_ac"] = True

            elif self.submission.result != JudgeStatus.COMPILE_ERROR:
                info["error_number"] = 1
        rank.submission_info[str(self.submission.problem_id)] = info
        rank.save()

    def _update_oi_contest_rank(self, rank):
        problem_id = str(self.submission.problem_id)
        current_score = self.submission.statistic_info["score"]
        last_score = rank.submission_info.get(problem_id)
        if last_score:
            rank.total_score = rank.total_score - last_score + current_score
        else:
            rank.total_score = rank.total_score + current_score
        rank.submission_info[problem_id] = current_score
        rank.save()
