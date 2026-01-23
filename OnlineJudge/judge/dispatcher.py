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
        kwargs = {"headers": {"X-Judge-Server-Token": self.token}}
        if data:
            kwargs["json"] = data
        try:
            return requests.post(url, **kwargs).json()
        except Exception as e:
            logger.exception(e)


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
    def __init__(self, submission, problem):
        super().__init__()
        self.submission = submission
        self.problem = problem
        # Official Judge0 IDs (Generic/Standard)
        self.language_map = {
            "C": 50, "C++": 54, "Java": 62, "Python3": 71, "Golang": 60, "JavaScript": 63,
            "Python2": 70, "Ruby": 72, "Rust": 73, "PHP": 68, "C#": 51, "Swift": 83, 
            "Kotlin": 78, "Haskell": 61, "Scala": 81, "Perl": 67, "Pascal": 66, 
            "Fortran": 59, "Lua": 64, "OCaml": 65, "Lisp": 55, "Prolog": 69, 
            "TypeScript": 74, "Bash": 46, "Assembly": 45, "SQL": 85, "Julia": 76, 
            "Dart": 90, "F#": 87, "Erlang": 58, "Elixir": 57, "Clojure": 86, 
            "Groovy": 88, "D": 56, "Basic": 47, "COBOL": 77, "R": 80, "Scheme": 82, 
            "VB.Net": 84, "Objective-C": 79, "Ada": 91, "Zig": 92, "Smalltalk": 93, 
            "Tcl": 94, "V": 95, "PowerShell": 96, "Racket": 97, "Nix": 98, 
            "Nim": 99, "CoffeeScript": 100, "Brainfuck": 101
        }

    def _map_status(self, judge0_status_id):
        # Maps Judge0 status to NexusCode JudgeStatus
        mapping = {
            3: JudgeStatus.ACCEPTED,
            4: JudgeStatus.WRONG_ANSWER,
            5: JudgeStatus.TIME_LIMIT_EXCEEDED,
            6: JudgeStatus.COMPILATION_ERROR,
            7: JudgeStatus.RUNTIME_ERROR,
            8: JudgeStatus.RUNTIME_ERROR,
            9: JudgeStatus.RUNTIME_ERROR,
            10: JudgeStatus.RUNTIME_ERROR,
            11: JudgeStatus.RUNTIME_ERROR,
            12: JudgeStatus.RUNTIME_ERROR,
            13: JudgeStatus.SYSTEM_ERROR
        }
        return mapping.get(judge0_status_id, JudgeStatus.SYSTEM_ERROR)

    def judge(self):
        language_id = self.language_map.get(self.submission.language, 71) # Default to Python3
        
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
                "source_code": base64.b64encode(self.submission.code.encode("utf-8")).decode("utf-8"),
                "language_id": language_id,
                "stdin": stdin,
                "expected_output": expected_output,
                "cpu_time_limit": self.problem.time_limit / 1000,
                "memory_limit": self.problem.memory_limit * 1024,
            })
            tc_indices.append(index)

        # Batch Submit to Judge0
        try:
            response = requests.post(
                urljoin(settings.JUDGE0_URL, "submissions/batch?base64_encoded=true&wait=true"),
                json={"submissions": submissions},
                timeout=60
            ).json()
        except Exception as e:
            logger.error(f"Judge0 Batch Error: {e}")
            return {"err": "System Error", "data": "Judge0 connection failed"}

        results = []
        for i, resp in enumerate(response):
            if "status" not in resp:
                results.append({"result": JudgeStatus.SYSTEM_ERROR, "cpu_time": 0, "memory": 0, "test_case": tc_indices[i]})
                continue

            status_id = resp["status"]["id"]
            if status_id == 6: # Compile Error
                return {"err": "Compile Error", "data": resp.get("compile_output", "")}

            results.append({
                "test_case": tc_indices[i],
                "result": self._map_status(status_id),
                "cpu_time": int(float(resp.get("time", 0)) * 1000),
                "memory": resp.get("memory", 0) * 1024,
                "output": resp.get("stdout", "")
            })
        
        return {"err": None, "data": results}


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
            "output": False,
            "spj_version": self.problem.spj_version,
            "spj_config": spj_config.get("config"),
            "spj_compile_config": spj_config.get("compile"),
            "spj_src": self.problem.spj_code,
            "io_mode": self.problem.io_mode
        }

        if settings.JUDGE_ENGINE == "JUDGE0":
            resp = Judge0Dispatcher(self.submission, self.problem).judge()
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

        if resp["err"]:
            self.submission.result = JudgeStatus.COMPILE_ERROR
            self.submission.statistic_info["err_info"] = resp["data"]
            self.submission.statistic_info["score"] = 0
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
            else:
                self.submission.result = JudgeStatus.PARTIALLY_ACCEPTED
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
