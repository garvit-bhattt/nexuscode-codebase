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
from django.utils import timezone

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
def process_pending_task():
    if cache.llen(CacheKey.waiting_queue):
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
            # Increased threshold to 30s as standard heartbeat is ~10s
            healthy_since = timezone.now() - timezone.timedelta(seconds=30)
            servers = list(
                JudgeServer.objects
                .select_for_update(skip_locked=True)
                .filter(is_disabled=False, last_heartbeat__gte=healthy_since)
                .order_by("task_number", "id")
            )
            if not servers:
                logger.warning(f"❌ No healthy judge servers found after {healthy_since}")
                return None
                
            for server in servers:
                if server.task_number <= server.cpu_core * 2:
                    server.task_number = F("task_number") + 1
                    server.save(update_fields=["task_number"])
                    self.server = server
                    return server
            
            # Fallback: if all healthy servers exceed the soft cap
            if servers:
                fallback = servers[0]
                logger.warning(
                    "⚠️ All servers at soft cap; using least loaded fallback id=%s",
                    fallback.id
                )
                fallback.task_number = F("task_number") + 1
                fallback.save(update_fields=["task_number"])
                self.server = fallback
                return fallback
        return None
    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.server:
            JudgeServer.objects.filter(id=self.server.id).update(task_number=F("task_number") - 1)
class DispatcherBase(object):
    def __init__(self):
        self.token = hashlib.sha256(SysOptions.judge_server_token.encode("utf-8")).hexdigest()
    def _request(self, url, data=None, timeout=60): # Increased timeout for extreme load
        # Direct Point-to-Point Communication enabled.
        # No more hostname translation required.
        from utils.resilience import CircuitBreaker
        from utils.hmac_auth import sign_judge_request, verify_judge_response
        from urllib.parse import urlparse
        
        breaker = CircuitBreaker("internal_judge")
        if breaker.is_open():
            logger.error("🚨 CIRCUIT BREAKER OPEN | Internal judge server is unreachable or slow. Skipping request.")
            return {"err": "System Error", "data": "Internal judge server is currently overloaded. Please try again soon."}
        
        # Extract path from URL for HMAC signing
        parsed_url = urlparse(url)
        path = parsed_url.path or "/"
        method = "POST"
        
        # Sign the request using HMAC
        hmac_headers = sign_judge_request(method, path, data or {})
        
        kwargs = {
            "headers": {
                "X-Judge-Server-Token": self.token,
                "Content-Type": "application/json"
            }
        }
        
        # Add HMAC headers
        kwargs["headers"].update(hmac_headers)
        
        if data:
            kwargs["json"] = data
        
        try:
            response = requests.post(url, timeout=timeout, **kwargs)
            response.raise_for_status()
            
            # Verify response signature
            response_signature = response.headers.get('X-Signature')
            response_timestamp = response.headers.get('X-Timestamp')
            
            if response_signature and response_timestamp:
                is_valid = verify_judge_response(
                    response.text,
                    response_signature,
                    response_timestamp
                )
                if not is_valid:
                    logger.error("❌ HMAC VERIFICATION FAILED | Response signature invalid")
                    from utils.security_logger import security_logger
                    security_logger.log_judge_auth_failure(
                        reason='signature_mismatch',
                        ip=url,
                        additional_data={'url': url}
                    )
                    return {"err": "System Error", "data": "Judge server response verification failed"}
            else:
                logger.warning("⚠️ MISSING SIGNATURE | Judge server response not signed")
            
            res = response.json()
            breaker.report_success()
            return res
        except Exception as e:
            breaker.report_failure()
            logger.exception(f"Internal Judge Request Failed: {e}")
            from utils.security_logger import security_logger
            security_logger.log_judge_communication_error(
                error_type='network_error',
                error_message=str(e)
            )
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
            result = self._request(urljoin(server.service_url, "compile_spj"), data=self.data, timeout=60)
            if not result:
                return "Failed to call judge server"
            if result["err"]:
                return result["data"]
class Judge0Dispatcher(DispatcherBase):
    def __init__(self, submission, problem, code=None):
        super().__init__()
        self.submission = submission
        if isinstance(problem, (int, str)):
            self.problem = Problem.objects.get(id=problem)
        else:
            self.problem = problem
        self.code = code or self.submission.code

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
    def poll_result(self, tokens, tc_indices, language_id, iteration=0):
        from judge.tasks import poll_judge0_results_task
        from submission.models import JudgeStatus

        if iteration > 60:
            logger.error(f"❌ TIMEOUT | Submission {self.submission.id} exceeded max polling iterations.")
            Submission.objects.filter(id=self.submission.id).update(result=JudgeStatus.SYSTEM_ERROR)
            return

        queries = "&".join([f"tokens={t}" for t in tokens])
        poll_url = urljoin(settings.JUDGE0_URL, f"submissions/batch?{queries}&base64_encoded=true&fields=token,stdout,stderr,status,memory,time,compile_output")
        
        try:
            resp = requests.get(poll_url, timeout=15)
            poll_resp = resp.json()
            poll_data = poll_resp.get("submissions", [])
            
            if not poll_data:
                logger.warning(f"⚠️ NO DATA | Polling returned no submissions for {self.submission.id}, retrying...")
                poll_judge0_results_task.send_with_options(
                    args=(self.submission.id, self.problem.id, tokens, tc_indices, language_id, iteration + 1),
                    delay=3000
                )
                return

            all_finished = True
            for item in poll_data:
                status_id = item.get("status", {}).get("id", 1) if item.get("status") else 1
                if status_id <= 2: # In Queue or Processing
                    all_finished = False
                    break
            
            if not all_finished:
                delay = 2000 if iteration < 5 else 5000
                poll_judge0_results_task.send_with_options(
                    args=(self.submission.id, self.problem.id, tokens, tc_indices, language_id, iteration + 1),
                    delay=delay
                )
                return

            # All finished! Map results
            logger.info(f"✅ RESULTS READY | Mapping {len(poll_data)} test cases for Submission {self.submission.id}")
            results = []
            for i, resp_item in enumerate(poll_data):
                status_id = resp_item["status"]["id"]
                if status_id == 6: # Compile Error
                    compile_output = base64.b64decode(resp_item.get("compile_output", "") or "").decode("utf-8", "ignore")
                    JudgeDispatcher(self.submission.id, self.problem.id).update_submission_result({"err": "Compile Error", "data": compile_output})
                    return

                results.append({
                    "test_case": tc_indices[i],
                    "result": self._map_status(status_id),
                    "cpu_time": int(float(resp_item.get("time") or 0) * 1000),
                    "memory": int(resp_item.get("memory") or 0) * 1024,
                    "output": base64.b64decode(resp_item.get("stdout", "") or "").decode("utf-8", "ignore"),
                    "stderr": base64.b64decode(resp_item.get("stderr", "") or "").decode("utf-8", "ignore")
                })
            
            # Final Hand-off to JudgeDispatcher for core update (includes universal normalization)
            JudgeDispatcher(self.submission.id, self.problem.id).update_submission_result({"err": None, "data": results})
            
        except Exception as e:
            logger.error(f"⚠️ POLLING EXCEPTION | {self.submission.id} | {e}")
            poll_judge0_results_task.send_with_options(
                args=(self.submission.id, self.problem.id, tokens, tc_indices, language_id, iteration + 1),
                delay=5000
            )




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

class UniversalNormalizer:
    @staticmethod
    def normalize(obj, sort_lists=True):
        from decimal import Decimal
        if isinstance(obj, (float, Decimal)):
            return round(float(obj), 6)
        if isinstance(obj, list):
            # If the list contains None, it's likely a Design problem result or interactive
            # We should NEVER sort these as order is strictly defined by commands
            contains_none = any(x is None for x in obj)
            normalized_list = [UniversalNormalizer.normalize(x, sort_lists=sort_lists) for x in obj]
            
            if contains_none or not sort_lists:
                return normalized_list
                
            try:
                # Only sort if it's a simple list or unordered flagged? 
                # For now, we sort except if it's likely order-sensitive.
                # If it's a list of lists, only sort if specific kw are found?
                # Actually, broad sorting is what leetcode usually does for "any order".
                return sorted(normalized_list, key=lambda x: str(x))
            except:
                return normalized_list
        if isinstance(obj, dict):
            # Normalize keys to lowercase and strip table prefixes (e.g. Person.firstName -> firstname)
            normalized_dict = {}
            for k, v in obj.items():
                key_str = str(k).lower()
                clean_key = key_str.split('.')[-1]
                normalized_dict[clean_key] = UniversalNormalizer.normalize(v, sort_lists=sort_lists)
            # Return sorted items for consistent hashing
            return {k: normalized_dict[k] for k in sorted(normalized_dict)}
        if isinstance(obj, str):
            # Case insensitive strip
            val = obj.strip().lower()
            # Tier 4: Numeric String Normalization
            # Attempt to treat "number-like" strings as floats to handle JSON type mismatches
            try:
                # If it's a digit or float string, normalize as number
                # Only do this if it's not a hex or something weird
                if val.replace('.','',1).replace('-','',1).isdigit():
                    return round(float(val), 6)
            except:
                pass
            return val
        return obj

    @staticmethod
    def compare(user_out, ans_out):
        if not user_out or not ans_out:
            return user_out == ans_out
        try:
            # Standardize whitespace and parse as JSON
            user_clean = user_out.strip().replace('\xa0', ' ')
            ans_clean = ans_out.strip().replace('\xa0', ' ')
            
            user_obj = json.loads(user_clean)
            ans_obj = json.loads(ans_clean)
            
            # --- [TIERED COMPARISON] ---
            
            # Tier 1: Ordered Match (Crucial for problems like LC-178 Rank Scores)
            u_ord = UniversalNormalizer.normalize(user_obj, sort_lists=False)
            a_ord = UniversalNormalizer.normalize(ans_obj, sort_lists=False)
            if u_ord == a_ord:
                return True
                
            # Tier 2: Unordered Match (Fallback for "Any Order" SQL problems)
            u_unord = UniversalNormalizer.normalize(user_obj, sort_lists=True)
            a_unord = UniversalNormalizer.normalize(ans_obj, sort_lists=True)
            if u_unord == a_unord:
                logger.info("✨ UNORDERED MATCH | Result sets match but order differs. Accepting for 'Any Order' flexibility.")
                return True
            
            # Tier 3: Value-Only Match Fallback (Ignoring Keys)
            if isinstance(u_unord, list) and isinstance(a_unord, list) and \
               len(u_unord) == len(a_unord) and len(u_unord) > 0 and \
               isinstance(u_unord[0], dict) and isinstance(a_unord[0], dict):
                
                u_vals = [tuple(d[k] for k in sorted(d)) for d in u_unord]
                a_vals = [tuple(d[k] for k in sorted(d)) for d in a_unord]
                
                if sorted(u_vals, key=lambda x: str(x)) == sorted(a_vals, key=lambda x: str(x)):
                    logger.info("✨ VALUE MATCH DETECTED | Column names differ but data values match perfectly.")
                    return True
            
            # If we reach here, it's a genuine mismatch
            logger.info(f"🔍 NORMALIZATION MISMATCH | Submission: {str(u_ord)[:500]}... | Expected: {str(a_ord)[:500]}...")
            return False
            
        except Exception as e:
            logger.error(f"❌ NORMALIZATION ERROR | {str(e)}")
            # Fallback to normalized string comparison
            u = "".join(user_out.split()).lower()
            a = "".join(ans_out.split()).lower()
            return u == a or u in a or a in u


class JudgeDispatcher(DispatcherBase):
    def __init__(self, submission_id, problem_id):
        logger.info(f"🏗️  INITIALIZING DISPATCHER | Submission: {submission_id} | Problem: {problem_id}")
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
        else:
            # Universal Score generation for ACM mode (For Proctor UI & Leaderboard)
            if isinstance(resp_data, list):
                passed_cases = sum(1 for x in resp_data if isinstance(x, dict) and x.get("result") == JudgeStatus.ACCEPTED)
                total_cases = len(resp_data)
                score = int(100 * passed_cases / total_cases) if total_cases > 0 else 0
            else:
                score = 0
            self.submission.statistic_info["score"] = score

    def judge(self):
        # --- Project Type Override ---
        # "Project" is accessed as string literal since ProblemType is an enum string
        if self.problem.problem_type == "Project":
            logger.info(f"🚀 ROUTING TO PROJECT JUDGE | Submission: {self.submission.id}")
            with ChooseJudgeServer() as server:
                if not server:
                    data = {"submission_id": self.submission.id, "problem_id": self.problem.id}
                    cache.lpush(CacheKey.waiting_queue, json.dumps(data))
                    return
                Submission.objects.filter(id=self.submission.id).update(result=JudgeStatus.JUDGING)
                self.submission.result = JudgeStatus.JUDGING
                self._send_socket_update()
                
                data = {
                    "submitted_files": self.submission.submitted_files or {},
                    "judge_suite": self.problem.judge_suite or {},
                    "base_environment": self.problem.base_environment,
                    "max_cpu_time": self.problem.time_limit,
                    "max_memory": 1024 * 1024 * self.problem.memory_limit
                }
                
                judge_timeout = max(60, min(300, int(self.problem.time_limit * 3 / 1000 + 30)))
                resp = self._request(urljoin(server.service_url, "/judge_project"), data=data, timeout=judge_timeout)

            if not resp:
                Submission.objects.filter(id=self.submission.id).update(result=JudgeStatus.SYSTEM_ERROR)
                return
            
            self.update_submission_result(resp)
            return
        # -----------------------------

        language = self.submission.language
        
        # --- [Universal SQL Routing] ---
        # Respect the selected language. Only force SQL routing if language is explicitly SQL.
        if self.submission.language == "SQL":
            language = "SQL"
        # -------------------------------
        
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

        logger.info(f"DEBUG | [LEVEL 3] SUBMISSION: {self.submission.id} | Engine: {settings.JUDGE_ENGINE}")
        if settings.JUDGE_ENGINE == "JUDGE0":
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
                judge_timeout = max(60, min(300, int(self.problem.time_limit * 3 / 1000 + 30)))
                resp = self._request(urljoin(server.service_url, "/judge"), data=data, timeout=judge_timeout)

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
        
        # Immediate response processing
        self.update_submission_result(resp)

    def update_submission_result(self, resp):
        if resp.get("err"):
            # If it's a known Compile Error string, set status accordingly
            if resp["err"] in ["Compile Error", "CompileError"]:
                self.submission.result = JudgeStatus.COMPILE_ERROR
            else:
                # Connection errors, circuit breaker trips, etc.
                self.submission.result = JudgeStatus.SYSTEM_ERROR
                
            self.submission.info = resp["data"]
            self.submission.save()
            self._send_socket_update()
            return

        resp_data = resp["data"]
        
        # --- [Systemic Universal Normalization Fix] ---
        # If any test case is Wrong Answer, give it a "Second Chance" using Universal Normalization
        test_case_dir = os.path.join(settings.TEST_CASE_DIR, self.problem.test_case_id)
        info = None
        for i in range(len(resp_data)):
            if resp_data[i]["result"] == JudgeStatus.WRONG_ANSWER:
                user_stdout = resp_data[i].get("output")
                if user_stdout:
                    try:
                        if not info:
                            info_file = os.path.join(test_case_dir, "info")
                            with open(info_file, "r") as f:
                                info = json.load(f)
                        
                        tc_id = str(resp_data[i].get("test_case"))
                        ans_file_name = info["test_cases"].get(tc_id, {}).get("output_name")
                        if not ans_file_name:
                            ans_file_name = f"{tc_id}.out"
                        
                        ans_path = os.path.join(test_case_dir, ans_file_name)
                        
                        if os.path.exists(ans_path):
                            with open(ans_path, "r", encoding="utf-8", errors="ignore") as f:
                                ans_stdout = f.read()
                            
                            match_found = UniversalNormalizer.compare(user_stdout, ans_stdout)
                            if match_found:
                                logger.info(f"✨ UNIVERSAL MATCH | Test case {tc_id} accepted via normalization override.")
                                resp_data[i]["result"] = JudgeStatus.ACCEPTED
                            else:
                                # High-fidelity logging for post-mortem analysis
                                u_norm = UniversalNormalizer.normalize(json.loads(user_stdout), sort_lists=False)
                                a_norm = UniversalNormalizer.normalize(json.loads(ans_stdout), sort_lists=False)
                                logger.warning(f"⚠️ NORMALIZATION FAILED | Case {tc_id} | Submission: {str(u_norm)[:200]}... | Expected: {str(a_norm)[:200]}...")
                                resp_data[i]["result"] = JudgeStatus.WRONG_ANSWER
                    except Exception as e:
                        logger.warning(f"⚠️ NORMALIZATION ERROR | Case {i}: {e}")
        # -----------------------------------------------

        error_test_case = list(filter(lambda case: case["result"] != JudgeStatus.ACCEPTED, resp_data))
        
        # ACM mode: one wrong, all wrong. 取第一个错误的测试点状态
        # OI mode: partially accepted possible
        if not error_test_case:
            self.submission.result = JudgeStatus.ACCEPTED
        elif self.problem.rule_type == ProblemRuleType.ACM or len(error_test_case) == len(resp_data):
            self.submission.result = error_test_case[0]["result"]
            # [Universal Fix] Prioritize stderr, fallback to output for SQL Error transparency
            pass
        else:
            self.submission.result = JudgeStatus.PARTIALLY_ACCEPTED
            # [Universal Fix] Prioritize stderr, fallback to output for SQL Error transparency
            pass

        self.submission.info = {"data": resp_data}
        self._compute_statistic_info(resp_data)
        
        # [Universal Fix] Final Error Transparency Pass
        # Set after _compute_statistic_info to ensure it's the final word in the DB
        if error_test_case:
            err_msg = error_test_case[0].get("stderr") or error_test_case[0].get("output")
            if err_msg:
                # Re-assign dict to ensure Django JSONField detects the change
                new_stats = dict(self.submission.statistic_info)
                new_stats["err_info"] = err_msg
                self.submission.statistic_info = new_stats
                logger.info(f"🔍 ERROR TRANSPARENCY | Captured for {self.submission.id}: {err_msg[:50]}...")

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
        problem = Problem.objects.get(contest_id=self.contest_id, id=self.problem.id)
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
