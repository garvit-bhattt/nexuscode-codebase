import _judger
import hashlib
import json
import os
import shutil
from multiprocessing import Pool
import shlex

import psutil

from config import TEST_CASE_DIR, JUDGER_RUN_LOG_PATH, RUN_GROUP_GID, RUN_USER_UID, SPJ_EXE_DIR, SPJ_USER_UID, SPJ_GROUP_GID, RUN_GROUP_GID
from exception import JudgeClientError
from utils import ProblemIOMode
import uuid

def shadow_read(file_path):
    """
    Tries to read a file with multiple fallbacks to handle macOS Docker VirtioFS 
    'Resource deadlock avoided' (OSError 35) errors.
    """
    import subprocess
    import time
    
    last_err = None
    # 1. Standard Python read with retries
    for i in range(3):
        try:
            with open(file_path, "r") as f:
                return f.read()
        except IOError as e:
            last_err = e
            if getattr(e, "errno", None) == 35:
                time.sleep(0.1 * (i + 1))
                continue
            raise e
            
    # 2. Shell-level 'cat' fallback
    try:
        result = subprocess.run(["cat", file_path], capture_output=True, text=True, check=True)
        return result.stdout
    except Exception:
        pass
        
    # 3. Last resort: Copy to /tmp and read
    try:
        tmp_path = f"/tmp/shadow_{uuid.uuid4().hex}"
        subprocess.run(["cp", file_path, tmp_path], check=True)
        with open(tmp_path, "r") as f:
            data = f.read()
        os.remove(tmp_path)
        return data
    except Exception:
        pass
        
    if last_err:
        raise last_err
    raise IOError(f"Failed to read file {file_path}")


SPJ_WA = 1
SPJ_AC = 0
SPJ_ERROR = -1


def _run(instance, test_case_file_id):
    return instance._judge_one(test_case_file_id)


class JudgeClient(object):
    def __init__(self, run_config, exe_path, max_cpu_time, max_memory, test_case_dir,
                 submission_dir, spj_version, spj_config, io_mode, test_case_info=None, output=False):
        self._run_config = run_config
        self._exe_path = exe_path
        self._max_cpu_time = max_cpu_time
        self._max_memory = max_memory
        self._max_real_time = self._max_cpu_time * 3
        self._test_case_dir = test_case_dir
        self._submission_dir = submission_dir

        self._test_case_info = test_case_info or self._load_test_case_info()

        self._spj_version = spj_version
        self._spj_config = spj_config
        self._output = output
        self._io_mode = io_mode

        if self._spj_version and self._spj_config:
            self._spj_exe = os.path.join(SPJ_EXE_DIR,
                                         self._spj_config["exe_name"].format(spj_version=self._spj_version))
            if not os.path.exists(self._spj_exe):
                raise JudgeClientError("spj exe not found")

    def _load_test_case_info(self):
        try:
            content = shadow_read(os.path.join(self._test_case_dir, "info"))
            return json.loads(content)
        except (IOError, OSError) as e:
            if getattr(e, "errno", None) == 35:
                raise JudgeClientError(f"System Error: File system contention detected on macOS ({e})")
            raise JudgeClientError("Test case not found")
        except ValueError:
            raise JudgeClientError("Bad test case config")

    def _get_test_case_file_info(self, test_case_file_id):
        return self._test_case_info["test_cases"][test_case_file_id]

    @staticmethod
    def _normalize_for_compare(obj):
        """Recursively normalize a parsed JSON object for comparison.
        Handles float precision, Decimal, string-vs-number, key casing."""
        if isinstance(obj, float):
            return round(obj, 6)
        if isinstance(obj, int):
            return float(obj)
        if isinstance(obj, str):
            val = obj.strip().lower()
            try:
                if val.replace('.', '', 1).replace('-', '', 1).isdigit():
                    return round(float(val), 6)
            except (ValueError, OverflowError):
                pass
            return val
        if isinstance(obj, list):
            return [JudgeClient._normalize_for_compare(x) for x in obj]
        if isinstance(obj, dict):
            return {str(k).lower().split('.')[-1]: JudgeClient._normalize_for_compare(v)
                    for k, v in obj.items()}
        if obj is None:
            return None
        return obj

    def _compare_output(self, test_case_file_id, user_output_file):
        with open(user_output_file, "rb") as f:
            content = f.read()
        output_md5 = hashlib.md5(content.rstrip()).hexdigest()
        result = output_md5 == self._get_test_case_file_info(test_case_file_id)["stripped_output_md5"]

        # If MD5 matches, we're done — fast path
        if result:
            return output_md5, True

        # --- JSON-aware fallback for SQL and structured output ---
        # MD5 can fail due to float precision, key ordering, whitespace, or type differences.
        # Try a semantic JSON comparison before giving up.
        try:
            user_text = content.decode("utf-8", errors="ignore").strip()
            # Read expected output from the test case file
            tc_info = self._get_test_case_file_info(test_case_file_id)
            expected_path = os.path.join(self._test_case_dir, tc_info["output_name"])
            with open(expected_path, "r", encoding="utf-8", errors="ignore") as f:
                expected_text = f.read().strip()

            user_obj = json.loads(user_text)
            expected_obj = json.loads(expected_text)

            # Tier 1: Ordered match (preserves row order — important for ORDER BY queries)
            u_ord = self._normalize_for_compare(user_obj)
            e_ord = self._normalize_for_compare(expected_obj)
            if u_ord == e_ord:
                return output_md5, True

            # Tier 2: Unordered match (for problems where result order doesn't matter)
            if isinstance(u_ord, list) and isinstance(e_ord, list):
                try:
                    if sorted(u_ord, key=lambda x: json.dumps(x, sort_keys=True, default=str)) == \
                       sorted(e_ord, key=lambda x: json.dumps(x, sort_keys=True, default=str)):
                        return output_md5, True
                except (TypeError, ValueError):
                    pass

            # Tier 3: Value-only match (ignore column names, compare just values)
            if isinstance(u_ord, list) and isinstance(e_ord, list) and \
               len(u_ord) == len(e_ord) and len(u_ord) > 0 and \
               isinstance(u_ord[0], dict) and isinstance(e_ord[0], dict):
                u_vals = sorted([tuple(sorted(d.values(), key=lambda x: str(x))) for d in u_ord], key=str)
                e_vals = sorted([tuple(sorted(d.values(), key=lambda x: str(x))) for d in e_ord], key=str)
                if u_vals == e_vals:
                    return output_md5, True
        except (json.JSONDecodeError, KeyError, TypeError, IOError, OSError):
            # Not JSON output or can't read expected — fall through to MD5 result
            pass

        return output_md5, False

    def _spj(self, in_file_path, user_out_file_path):
        os.chown(self._submission_dir, SPJ_USER_UID, 0)
        os.chown(user_out_file_path, SPJ_USER_UID, 0)
        os.chmod(user_out_file_path, 0o740)
        command = self._spj_config["command"].format(exe_path=self._spj_exe,
                                                     in_file_path=in_file_path,
                                                     user_out_file_path=user_out_file_path)
        command = shlex.split(command)
        seccomp_rule_name = self._spj_config["seccomp_rule"]
        result = _judger.run(max_cpu_time=self._max_cpu_time * 3,
                             max_real_time=self._max_cpu_time * 9,
                             max_memory=self._max_memory * 3,
                             max_stack=128 * 1024 * 1024,
                             max_output_size=1024 * 1024 * 1024,
                             max_process_number=_judger.UNLIMITED,
                             exe_path=command[0],
                             input_path=in_file_path,
                             output_path=f"/tmp/spj-{hashlib.md5(user_out_file_path.encode()).hexdigest()}.out",
                             error_path=f"/tmp/spj-{hashlib.md5(user_out_file_path.encode()).hexdigest()}.out",
                             args=command[1::],
                             env=["PATH=" + os.environ.get("PATH", "")],
                             log_path=JUDGER_RUN_LOG_PATH,
                             seccomp_rule_name=seccomp_rule_name,
                             uid=SPJ_USER_UID,
                             gid=SPJ_GROUP_GID)

        if result["result"] == _judger.RESULT_SUCCESS or \
                (result["result"] == _judger.RESULT_RUNTIME_ERROR and
                 result["exit_code"] in [SPJ_WA, SPJ_ERROR] and result["signal"] == 0):
            return result["exit_code"]
        else:
            return SPJ_ERROR

    def _judge_one(self, test_case_file_id):
        test_case_info = self._get_test_case_file_info(test_case_file_id)
        in_file = os.path.join(self._test_case_dir, test_case_info["input_name"])

        error_file = None
        if self._io_mode["io_mode"] == ProblemIOMode.file:
            user_output_dir = os.path.join(self._submission_dir, str(test_case_file_id))
            os.mkdir(user_output_dir)
            os.chown(user_output_dir, RUN_USER_UID, RUN_GROUP_GID)
            os.chmod(user_output_dir, 0o711)
            os.chdir(user_output_dir)
            # todo check permission
            user_output_file = os.path.join(user_output_dir, self._io_mode["output"])
            real_user_output_file = os.path.join(user_output_dir, "stdio.txt")
            shutil.copyfile(in_file, os.path.join(user_output_dir, self._io_mode["input"]))
            kwargs = {"input_path": in_file, "output_path": real_user_output_file, "error_path": real_user_output_file}
        else:
            real_user_output_file = user_output_file = os.path.join(self._submission_dir, test_case_file_id + ".out")
            error_file = os.path.join(self._submission_dir, test_case_file_id + ".err")
            kwargs = {"input_path": in_file, "output_path": real_user_output_file, "error_path": error_file}

        command = self._run_config["command"].format(exe_path=self._exe_path, exe_dir=os.path.dirname(self._exe_path),
                                                     max_memory=int(self._max_memory / 1024),
                                                     in_file_path=in_file)
        command = shlex.split(command)
        env = ["PATH=" + os.environ.get("PATH", "")] + self._run_config.get("env", [])

        seccomp_rule = self._run_config["seccomp_rule"]
        if isinstance(seccomp_rule, dict):
            seccomp_rule = seccomp_rule[self._io_mode["io_mode"]]

        run_result = _judger.run(max_cpu_time=self._max_cpu_time,
                                 max_real_time=self._max_real_time,
                                 max_memory=self._max_memory,
                                 max_stack=128 * 1024 * 1024,
                                 max_output_size=max(test_case_info.get("output_size", 0) * 2, 1024 * 1024 * 16),
                                 max_process_number=_judger.UNLIMITED,
                                 exe_path=command[0],
                                 args=command[1::],
                                 env=env,
                                 log_path=JUDGER_RUN_LOG_PATH,
                                 seccomp_rule_name=seccomp_rule,
                                 uid=RUN_USER_UID,
                                 gid=RUN_GROUP_GID,
                                 memory_limit_check_only=self._run_config.get("memory_limit_check_only", 0),
                                 **kwargs)
        run_result["test_case"] = test_case_file_id

        # if progress exited normally, then we should check output result
        run_result["output_md5"] = None
        run_result["output"] = None
        if run_result["result"] == _judger.RESULT_SUCCESS:
            if not os.path.exists(user_output_file):
                run_result["result"] = _judger.RESULT_WRONG_ANSWER
            else:
                if self._test_case_info.get("spj"):
                    if not self._spj_config or not self._spj_version:
                        raise JudgeClientError("spj_config or spj_version not set")

                    spj_result = self._spj(in_file_path=in_file, user_out_file_path=user_output_file)

                    if spj_result == SPJ_WA:
                        run_result["result"] = _judger.RESULT_WRONG_ANSWER
                    elif spj_result == SPJ_ERROR:
                        run_result["result"] = _judger.RESULT_SYSTEM_ERROR
                        run_result["error"] = _judger.ERROR_SPJ_ERROR
                else:
                    run_result["output_md5"], is_ac = self._compare_output(test_case_file_id, user_output_file)
                    # -1 == Wrong Answer
                    if not is_ac:
                        run_result["result"] = _judger.RESULT_WRONG_ANSWER

        if self._output:
            try:
                with open(user_output_file, "rb") as f:
                    stdout_content = f.read().decode("utf-8", errors="backslashreplace")
                # Also read stderr from the separate error file
                stderr_content = ""
                if error_file and os.path.exists(error_file):
                    try:
                        with open(error_file, "rb") as f:
                            stderr_content = f.read().decode("utf-8", errors="backslashreplace")
                    except Exception:
                        pass
                # Combine stderr + stdout for display (stderr first, like a terminal)
                if stderr_content:
                    run_result["output"] = stderr_content + stdout_content
                else:
                    run_result["output"] = stdout_content
            except Exception:
                pass

        return run_result

    def run(self):
        tmp_result = []
        result = []
        pool = Pool(processes=psutil.cpu_count())
        try:
            for test_case_file_id, _ in self._test_case_info["test_cases"].items():
                tmp_result.append(pool.apply_async(_run, (self, test_case_file_id)))
        except Exception as e:
            raise e
        finally:
            pool.close()
            pool.join()
        for item in tmp_result:
            # exception will be raised, when get() is called
            # http://stackoverflow.com/questions/22094852/how-to-catch-exceptions-in-workers-in-multiprocessing
            result.append(item.get())
        return result
