import hashlib
import fcntl
import json
import os
import shutil
import time
import uuid

from flask import Flask, request, Response

from compiler import Compiler
from config import (JUDGER_WORKSPACE_BASE, SPJ_SRC_DIR, SPJ_EXE_DIR, COMPILER_USER_UID, SPJ_USER_UID,
                    RUN_USER_UID, RUN_GROUP_GID, TEST_CASE_DIR)
from exception import TokenVerificationFailed, CompileError, SPJCompileError, JudgeClientError
from judge_client import JudgeClient
from utils import server_info, logger, token, ProblemIOMode

app = Flask(__name__)
DEBUG = os.environ.get("judger_debug") == "1"
app.debug = DEBUG


class InitSubmissionEnv(object):
    def __init__(self, judger_workspace, submission_id, init_test_case_dir=False):
        self.work_dir = os.path.join(judger_workspace, submission_id)
        self.init_test_case_dir = init_test_case_dir
        if init_test_case_dir:
            self.test_case_dir = os.path.join(self.work_dir, "submission_" + submission_id)
        else:
            self.test_case_dir = None

    def __enter__(self):
        try:
            os.mkdir(self.work_dir)
            if self.init_test_case_dir:
                os.mkdir(self.test_case_dir)
            os.chown(self.work_dir, COMPILER_USER_UID, RUN_GROUP_GID)
            os.chmod(self.work_dir, 0o711)
        except Exception as e:
            logger.exception(e)
            raise JudgeClientError("failed to create runtime dir")
        return self.work_dir, self.test_case_dir

    def __exit__(self, exc_type, exc_val, exc_tb):
        if not DEBUG:
            try:
                shutil.rmtree(self.work_dir)
            except Exception as e:
                logger.exception(e)
                raise JudgeClientError("failed to clean runtime dir")


# In-memory cache for test case info to avoid file system contention on macOS Docker
TEST_CASE_INFO_CACHE = {}
TEST_CASE_REQUIRE_LOCAL_MIRROR = set()
MIRROR_TEST_CASE_FILES = os.environ.get("MIRROR_TEST_CASE_FILES", "1") == "1"

TEST_CASE_INFO_LOCK_PATH = "/tmp/judge_test_case_info.lock"


def _test_case_sort_key(file_name):
    stem, _ = os.path.splitext(file_name)
    try:
        return 0, int(stem)
    except ValueError:
        return 1, stem


def _build_test_case_info_from_files(test_case_id, is_spj):
    """
    Rebuild testcase metadata from input/output files when the info file is unreadable.
    This is a resilience fallback for macOS-mounted volumes returning Errno 35.
    """
    case_dir = os.path.join(TEST_CASE_DIR, test_case_id)
    if not os.path.isdir(case_dir):
        raise JudgeClientError("Test case directory not found")

    input_files = sorted(
        [name for name in os.listdir(case_dir) if name.endswith(".in")],
        key=_test_case_sort_key,
    )
    if not input_files:
        raise JudgeClientError("No input files found in test case directory")

    test_cases = {}
    for input_name in input_files:
        case_id, _ = os.path.splitext(input_name)
        input_path = os.path.join(case_dir, input_name)
        output_name = case_id + ".out"
        output_path = os.path.join(case_dir, output_name)

        item_info = {
            "input_name": input_name,
            "input_size": os.path.getsize(input_path),
        }

        if os.path.exists(output_path):
            with open(output_path, "rb") as output_file:
                output_data = output_file.read()
            item_info["output_name"] = output_name
            item_info["output_size"] = len(output_data)
            if is_spj:
                item_info["stripped_output_md5"] = ""
            else:
                item_info["output_md5"] = hashlib.md5(output_data).hexdigest()
                item_info["stripped_output_md5"] = hashlib.md5(output_data.rstrip()).hexdigest()
        elif not is_spj:
            raise JudgeClientError(f"Missing output file for test case: {output_name}")

        test_cases[str(case_id)] = item_info

    return {
        "test_case_number": len(test_cases),
        "spj": bool(is_spj),
        "test_cases": test_cases,
    }


def _safe_copy_file(src_path, dst_path, retries=6):
    last_err = None
    for attempt in range(retries):
        try:
            with open(src_path, "rb") as src_file, open(dst_path, "wb") as dst_file:
                shutil.copyfileobj(src_file, dst_file)
            return
        except OSError as e:
            last_err = e
            if getattr(e, "errno", None) == 35:
                time.sleep(0.2 * (attempt + 1))
                continue
            raise

    if last_err:
        raise last_err
    raise IOError(f"Failed to copy test case file: {src_path}")


def _mirror_test_case_files(test_case_id, test_case_info, target_dir):
    os.mkdir(target_dir)
    file_names = set()
    for case_info in test_case_info.get("test_cases", {}).values():
        input_name = case_info.get("input_name")
        output_name = case_info.get("output_name")
        if input_name:
            file_names.add(input_name)
        if output_name:
            file_names.add(output_name)

    for file_name in sorted(file_names, key=_test_case_sort_key):
        src_path = os.path.join(TEST_CASE_DIR, test_case_id, file_name)
        dst_path = os.path.join(target_dir, file_name)
        _safe_copy_file(src_path, dst_path)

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
            
    # 2. Shell-level 'cat' fallback (often bypasses Python-level locking issues)
    try:
        result = subprocess.run(["cat", file_path], capture_output=True, text=True, check=True)
        return result.stdout
    except Exception as e:
        logger.warning(f"Shadow Read (cat) failed for {file_path}: {e}")
        
    # 3. Last resort: Copy to /tmp and read
    try:
        tmp_path = f"/tmp/shadow_{uuid.uuid4().hex}"
        subprocess.run(["cp", file_path, tmp_path], check=True)
        with open(tmp_path, "r") as f:
            data = f.read()
        os.remove(tmp_path)
        return data
    except Exception as e:
        logger.error(f"Shadow Read (cp) failed for {file_path}: {e}")
        
    if last_err:
        raise last_err
    raise IOError(f"Failed to read file {file_path} after all fallbacks")


def load_test_case_info(test_case_id, is_spj=False):
    """Load and cache test case metadata with a process-safe file lock."""
    cache_key = f"{test_case_id}:{int(bool(is_spj))}"
    cached = TEST_CASE_INFO_CACHE.get(cache_key)
    if cached:
        return cached

    info_path = os.path.join(TEST_CASE_DIR, test_case_id, "info")

    with open(TEST_CASE_INFO_LOCK_PATH, "a+") as lock_file:
        fcntl.flock(lock_file, fcntl.LOCK_EX)
        try:
            cached = TEST_CASE_INFO_CACHE.get(cache_key)
            if cached:
                return cached

            last_err = None
            for attempt in range(6):
                try:
                    content = shadow_read(info_path)
                    test_case_info = json.loads(content)
                    TEST_CASE_INFO_CACHE[cache_key] = test_case_info
                    return test_case_info
                except Exception as e:
                    last_err = e
                    if getattr(e, "errno", None) == 35:
                        time.sleep(0.2 * (attempt + 1))
                        continue
                    raise

            if getattr(last_err, "errno", None) == 35:
                logger.warning(
                    "Falling back to synthesized test case metadata for %s due to Errno 35 on info file",
                    test_case_id,
                )
                test_case_info = _build_test_case_info_from_files(test_case_id, is_spj=is_spj)
                TEST_CASE_INFO_CACHE[cache_key] = test_case_info
                TEST_CASE_REQUIRE_LOCAL_MIRROR.add(test_case_id)
                return test_case_info

            if last_err:
                raise last_err
            raise IOError(f"Failed to load test case info for {test_case_id}")
        finally:
            fcntl.flock(lock_file, fcntl.LOCK_UN)

class JudgeServer:
    @classmethod
    def ping(cls):
        data = server_info()
        data["action"] = "pong"
        return data

    @classmethod
    def judge(cls, language_config, src, max_cpu_time, max_memory, test_case_id=None, test_case=None,
              spj_version=None, spj_config=None, spj_compile_config=None, spj_src=None, output=False,
              io_mode=None):
        if not io_mode:
            io_mode = {"io_mode": ProblemIOMode.standard}

        if not (test_case or test_case_id) or (test_case and test_case_id):
            raise JudgeClientError("invalid parameter")
        # init
        compile_config = language_config.get("compile")
        run_config = language_config["run"]
        submission_id = uuid.uuid4().hex

        is_spj = spj_version and spj_config

        if is_spj:
            spj_exe_path = os.path.join(SPJ_EXE_DIR, spj_config["exe_name"].format(spj_version=spj_version))
            # spj src has not been compiled
            if not os.path.isfile(spj_exe_path):
                logger.warning("%s does not exists, spj src will be recompiled")
                cls.compile_spj(spj_version=spj_version, src=spj_src,
                                spj_compile_config=spj_compile_config)

        init_test_case_dir = bool(test_case)
        with InitSubmissionEnv(JUDGER_WORKSPACE_BASE, submission_id=str(submission_id), init_test_case_dir=init_test_case_dir) as dirs:
            submission_dir, test_case_dir = dirs
            test_case_dir = test_case_dir or os.path.join(TEST_CASE_DIR, test_case_id)

            if compile_config:
                src_path = os.path.join(submission_dir, compile_config["src_name"])

                # write source code into file
                with open(src_path, "w", encoding="utf-8") as f:
                    f.write(src)
                os.chown(src_path, COMPILER_USER_UID, 0)
                os.chmod(src_path, 0o400)

                # compile source code, return exe file path
                exe_path = Compiler().compile(compile_config=compile_config,
                                              src_path=src_path,
                                              output_dir=submission_dir)
                try:
                    # Java exe_path is SOME_PATH/Main, but the real path is SOME_PATH/Main.class
                    # We ignore it temporarily
                    os.chown(exe_path, RUN_USER_UID, 0)
                    os.chmod(exe_path, 0o500)
                except Exception:
                    pass
            else:
                exe_path = os.path.join(submission_dir, run_config["exe_name"])
                with open(exe_path, "w", encoding="utf-8") as f:
                    f.write(src)

            if init_test_case_dir:
                info = {"test_case_number": len(test_case), "spj": is_spj, "test_cases": {}}
                # write test case
                for index, item in enumerate(test_case):
                    index += 1
                    item_info = {}

                    input_name = str(index) + ".in"
                    item_info["input_name"] = input_name
                    input_data = item["input"].encode("utf-8")
                    item_info["input_size"] = len(input_data)

                    with open(os.path.join(test_case_dir, input_name), "wb") as f:
                        f.write(input_data)
                    if not is_spj:
                        output_name = str(index) + ".out"
                        item_info["output_name"] = output_name
                        output_data = item["output"].encode("utf-8")
                        item_info["output_md5"] = hashlib.md5(output_data).hexdigest()
                        item_info["output_size"] = len(output_data)
                        item_info["stripped_output_md5"] = hashlib.md5(output_data.rstrip()).hexdigest()

                        with open(os.path.join(test_case_dir, output_name), "wb") as f:
                            f.write(output_data)
                    info["test_cases"][index] = item_info
                with open(os.path.join(test_case_dir, "info"), "w") as f:
                    json.dump(info, f)

            # Global cache for test case info (macOS Docker shared volume fix)
            test_case_info = TEST_CASE_INFO_CACHE.get(test_case_id)

            if not test_case_info and not init_test_case_dir:
                try:
                    test_case_info = load_test_case_info(test_case_id, is_spj=is_spj)
                except Exception as e:
                    msg = f"Test case info read failed: {str(e)}"
                    if getattr(e, "errno", None) == 35:
                        msg = f"System Error: File system contention detected on macOS ({e})"
                    raise JudgeClientError(msg)

                if MIRROR_TEST_CASE_FILES or test_case_id in TEST_CASE_REQUIRE_LOCAL_MIRROR:
                    mirrored_test_case_dir = os.path.join(submission_dir, "test_case_mirror")
                    try:
                        _mirror_test_case_files(test_case_id, test_case_info, mirrored_test_case_dir)
                        test_case_dir = mirrored_test_case_dir
                    except Exception as e:
                        logger.exception(e)
                        raise JudgeClientError(f"Failed to mirror test cases locally: {e}")

            judge_client = JudgeClient(run_config=language_config["run"],
                                       exe_path=exe_path,
                                       max_cpu_time=max_cpu_time,
                                       max_memory=max_memory,
                                       test_case_dir=test_case_dir,
                                       submission_dir=submission_dir,
                                       spj_version=spj_version,
                                       spj_config=spj_config,
                                       test_case_info=test_case_info,
                                       output=output,
                                       io_mode=io_mode)
            run_result = judge_client.run()

            return run_result

    @classmethod
    def compile_spj(cls, spj_version, src, spj_compile_config):
        spj_compile_config["src_name"] = spj_compile_config["src_name"].format(spj_version=spj_version)
        spj_compile_config["exe_name"] = spj_compile_config["exe_name"].format(spj_version=spj_version)

        spj_src_path = os.path.join(SPJ_SRC_DIR, spj_compile_config["src_name"])

        # if spj source code not found, then write it into file
        if not os.path.exists(spj_src_path):
            with open(spj_src_path, "w", encoding="utf-8") as f:
                f.write(src)
            os.chown(spj_src_path, COMPILER_USER_UID, 0)
            os.chmod(spj_src_path, 0o400)

        try:
            exe_path = Compiler().compile(compile_config=spj_compile_config,
                                          src_path=spj_src_path,
                                          output_dir=SPJ_EXE_DIR)
            os.chown(exe_path, SPJ_USER_UID, 0)
            os.chmod(exe_path, 0o500)
        # turn common CompileError into SPJCompileError
        except CompileError as e:
            raise SPJCompileError(e.message)
        return "success"


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>', methods=["POST"])
def server(path):
    if path in ("judge", "ping", "compile_spj"):
        _token = request.headers.get("X-Judge-Server-Token")
        try:
            if _token != token:
                raise TokenVerificationFailed("invalid token")
            try:
                data = request.json
            except Exception:
                data = {}
            ret = {"err": None, "data": getattr(JudgeServer, path)(**data)}
        except (CompileError, TokenVerificationFailed, SPJCompileError, JudgeClientError) as e:
            logger.exception(e)
            data = getattr(e, "message", str(e))
            ret = {"err": e.__class__.__name__, "data": data}
        except Exception as e:
            logger.exception(e)
            ret = {"err": "JudgeClientError", "data": e.__class__.__name__ + " :" + str(e)}
    else:
        ret = {"err": "InvalidRequest", "data": "404"}
    return Response(json.dumps(ret), mimetype='application/json')


if DEBUG:
    logger.info("DEBUG=ON")

# gunicorn -w 4 -b 0.0.0.0:8080 server:app
if __name__ == "__main__":
    app.run(debug=DEBUG)
