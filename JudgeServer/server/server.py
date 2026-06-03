import hashlib
import fcntl
import json
import _judger
import os
import shutil
import time
import uuid
import ssl
import redis

from flask import Flask, request, Response
from flask_cors import CORS

from compiler import Compiler
import shlex
from config import (JUDGER_WORKSPACE_BASE, SPJ_SRC_DIR, SPJ_EXE_DIR, COMPILER_USER_UID, SPJ_USER_UID,
                    RUN_USER_UID, RUN_GROUP_GID, TEST_CASE_DIR, JUDGER_RUN_LOG_PATH)
from exception import TokenVerificationFailed, CompileError, SPJCompileError, JudgeClientError
from judge_client import JudgeClient
from utils import server_info, logger, token, ProblemIOMode, validate_environment
from auth_middleware import HMACAuthMiddleware, sign_response

# Validate environment configuration at startup
try:
    validate_environment()
    logger.info("Environment configuration validated successfully")
except JudgeClientError as e:
    logger.error(f"Environment validation failed: {str(e)}")
    import sys
    sys.exit(1)

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*", "allow_headers": ["Content-Type", "X-Judge-Server-Token", "X-Signature", "X-Timestamp"]}})
DEBUG = os.environ.get("judger_debug") == "1"
app.debug = DEBUG

# Initialize HMAC authentication middleware
# Only enable if HMAC key is configured
if os.getenv('JUDGE_SERVER_HMAC_KEY'):
    hmac_middleware = HMACAuthMiddleware(app)
    logger.info("HMAC authentication middleware enabled")
else:
    logger.warning("HMAC authentication middleware disabled - JUDGE_SERVER_HMAC_KEY not set")

# Initialize Redis connection for concurrent execution limiting
redis_client = None
try:
    redis_host = os.getenv('REDIS_HOST', 'redis')
    redis_port = int(os.getenv('REDIS_PORT', '6379'))
    redis_password = os.getenv('REDIS_PASSWORD')
    redis_db = int(os.getenv('REDIS_DB', '1'))
    
    redis_client = redis.Redis(
        host=redis_host,
        port=redis_port,
        password=redis_password,
        db=redis_db,
        decode_responses=True,
        socket_connect_timeout=5,
        socket_timeout=5
    )
    # Test connection
    redis_client.ping()
    logger.info(f"Redis connection established: {redis_host}:{redis_port}")
except Exception as e:
    logger.warning(f"Redis connection failed: {e}. Concurrent execution limiting disabled.")
    redis_client = None

# Concurrent execution limit (configurable)
MAX_CONCURRENT_SUBMISSIONS = int(os.getenv('MAX_CONCURRENT_SUBMISSIONS', '50'))
CONCURRENT_SUBMISSIONS_KEY = 'judge:concurrent_submissions'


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
            os.chmod(self.work_dir, 0o771)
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


def acquire_execution_slot(submission_id: str) -> bool:
    """
    Acquire an execution slot for concurrent limiting.
    
    Args:
        submission_id: Unique submission identifier
        
    Returns:
        bool: True if slot acquired, False if limit reached
    """
    if not redis_client:
        # Redis not available, allow execution
        return True
    
    try:
        # Add submission to active set
        current_count = redis_client.scard(CONCURRENT_SUBMISSIONS_KEY)
        
        if current_count >= MAX_CONCURRENT_SUBMISSIONS:
            logger.warning(
                f"Concurrent execution limit reached: {current_count}/{MAX_CONCURRENT_SUBMISSIONS}"
            )
            return False
        
        # Add to active submissions with 10-minute expiry as safety net
        redis_client.sadd(CONCURRENT_SUBMISSIONS_KEY, submission_id)
        redis_client.expire(CONCURRENT_SUBMISSIONS_KEY, 600)
        
        logger.info(
            f"Execution slot acquired for {submission_id}: "
            f"{current_count + 1}/{MAX_CONCURRENT_SUBMISSIONS}"
        )
        return True
    except Exception as e:
        logger.error(f"Failed to acquire execution slot: {e}")
        # On error, allow execution (fail open)
        return True


def release_execution_slot(submission_id: str):
    """
    Release an execution slot after completion.
    
    Args:
        submission_id: Unique submission identifier
    """
    if not redis_client:
        return
    
    try:
        redis_client.srem(CONCURRENT_SUBMISSIONS_KEY, submission_id)
        current_count = redis_client.scard(CONCURRENT_SUBMISSIONS_KEY)
        logger.info(
            f"Execution slot released for {submission_id}: "
            f"{current_count}/{MAX_CONCURRENT_SUBMISSIONS}"
        )
    except Exception as e:
        logger.error(f"Failed to release execution slot: {e}")


def validate_request_payload(data: dict, required_fields: list, field_types: dict) -> tuple:
    """
    Validate request payload structure and types.
    
    Args:
        data: Request data dictionary
        required_fields: List of required field names
        field_types: Dictionary mapping field names to expected types
        
    Returns:
        tuple: (is_valid, error_message)
    """
    if not isinstance(data, dict):
        return False, "Request payload must be a JSON object"
    
    # Check required fields
    for field in required_fields:
        if field not in data:
            return False, f"Missing required field: {field}"
    
    # Check field types
    for field, expected_type in field_types.items():
        if field in data:
            value = data[field]
            
            # Handle None values
            if value is None:
                continue
            
            # Type checking
            if expected_type == 'string' and not isinstance(value, str):
                return False, f"Field '{field}' must be a string"
            elif expected_type == 'integer' and not isinstance(value, int):
                return False, f"Field '{field}' must be an integer"
            elif expected_type == 'boolean' and not isinstance(value, bool):
                return False, f"Field '{field}' must be a boolean"
            elif expected_type == 'object' and not isinstance(value, dict):
                return False, f"Field '{field}' must be an object"
            elif expected_type == 'array' and not isinstance(value, list):
                return False, f"Field '{field}' must be an array"
    
    return True, None


def validate_submission_payload(data: dict) -> tuple:
    """
    Validate submission-specific payload constraints.
    
    Args:
        data: Submission data dictionary
        
    Returns:
        tuple: (is_valid, error_message)
    """
    # Validate language configuration
    if 'language_config' in data:
        lang_config = data['language_config']
        if not isinstance(lang_config, dict):
            return False, "language_config must be an object"
        
        # Check for required language config fields
        if 'run' not in lang_config:
            return False, "language_config must contain 'run' configuration"
    
    # Validate source code length
    if 'src' in data:
        src = data['src']
        if not isinstance(src, str):
            return False, "Source code must be a string"
        
        max_code_length = int(os.getenv('MAX_CODE_LENGTH', '65536'))  # 64KB default
        if len(src) > max_code_length:
            return False, f"Source code exceeds maximum length ({max_code_length} bytes)"
        
        if len(src) == 0:
            return False, "Source code cannot be empty"
    
    # Validate test case ID if provided
    if 'test_case_id' in data and data['test_case_id']:
        test_case_id = data['test_case_id']
        if not isinstance(test_case_id, str):
            return False, "test_case_id must be a string"
        
        # Check if test case directory exists
        test_case_dir = os.path.join(TEST_CASE_DIR, test_case_id)
        if not os.path.isdir(test_case_dir):
            return False, f"Test case not found: {test_case_id}"
    
    # Validate resource limits
    if 'max_cpu_time' in data:
        max_cpu_time = data['max_cpu_time']
        if not isinstance(max_cpu_time, int) or max_cpu_time <= 0:
            return False, "max_cpu_time must be a positive integer"
        
        max_allowed_cpu_time = int(os.getenv('MAX_CPU_TIME', '10000'))  # 10 seconds default
        if max_cpu_time > max_allowed_cpu_time:
            return False, f"max_cpu_time exceeds limit ({max_allowed_cpu_time}ms)"
    
    if 'max_memory' in data:
        max_memory = data['max_memory']
        if not isinstance(max_memory, int) or max_memory <= 0:
            return False, "max_memory must be a positive integer"
        
        max_allowed_memory = int(os.getenv('MAX_MEMORY', '536870912'))  # 512MB default
        if max_memory > max_allowed_memory:
            return False, f"max_memory exceeds limit ({max_allowed_memory} bytes)"
    
    return True, None


def sanitize_log_data(data: dict) -> dict:
    """
    Sanitize sensitive data from logs.
    
    Args:
        data: Data dictionary to sanitize
        
    Returns:
        dict: Sanitized data dictionary
    """
    sanitized = data.copy()
    
    # Remove or truncate sensitive fields
    sensitive_fields = ['src', 'code', 'input', 'output', 'test_case']
    
    for field in sensitive_fields:
        if field in sanitized:
            if isinstance(sanitized[field], str):
                # Truncate to first 50 characters
                sanitized[field] = sanitized[field][:50] + '...' if len(sanitized[field]) > 50 else sanitized[field]
            elif isinstance(sanitized[field], (list, dict)):
                sanitized[field] = f"<{type(sanitized[field]).__name__} with {len(sanitized[field])} items>"
    
    return sanitized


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
    import subprocess
    import time
    last_err = None
    
    # 1. Standard Python copy with retries
    for attempt in range(retries):
        try:
            with open(src_path, "rb") as src_file:
                content = src_file.read()
            with open(dst_path, "wb") as dst_file:
                dst_file.write(content)
            return
        except OSError as e:
            last_err = e
            if getattr(e, "errno", None) == 35:
                time.sleep(0.2 * (attempt + 1))
                continue
            raise
            
    # 2. Binary-safe shell 'cat' fallback to bypass VirtioFS locking contentions
    try:
        result = subprocess.run(["cat", src_path], capture_output=True, check=True)
        with open(dst_path, "wb") as dst_file:
            dst_file.write(result.stdout)
        return
    except Exception as e:
        logger.error(f"Fallback cat copy failed: {e}")

    # 3. Last resort: standard cp command
    try:
        subprocess.run(["cp", src_path, dst_path], check=True)
        return
    except Exception as e:
        logger.error(f"Fallback cp failed: {e}")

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
        
        # Generate submission ID
        submission_id = uuid.uuid4().hex
        
        # Acquire execution slot for concurrent limiting
        if not acquire_execution_slot(submission_id):
            raise JudgeClientError("Server at capacity. Please try again later.")
        
        try:
            # init
            compile_config = language_config.get("compile")
            run_config = language_config["run"]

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
                    # Dynamically copy/sync the testcase folder from /test_case to TEST_CASE_DIR if missing
                    # This ensures newly uploaded test cases are automatically localized on first run
                    local_path = os.path.join(TEST_CASE_DIR, test_case_id)
                    fallback_path = os.path.join("/test_case", test_case_id)
                    if TEST_CASE_DIR != "/test_case" and not os.path.exists(local_path) and os.path.exists(fallback_path):
                        try:
                            import subprocess
                            subprocess.run(["cp", "-r", fallback_path, local_path], check=True)
                            logger.info(f"Dynamically localized test cases for {test_case_id}")
                        except Exception as e:
                            logger.error(f"Failed to dynamically localize test cases for {test_case_id}: {e}")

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
        finally:
            # Always release execution slot
            release_execution_slot(submission_id)

    @classmethod
    def judge_project(cls, submitted_files, judge_suite, max_cpu_time, max_memory, base_environment=None):
        import _judger
        import subprocess
        submission_id = uuid.uuid4().hex
        
        with InitSubmissionEnv(JUDGER_WORKSPACE_BASE, submission_id=str(submission_id), init_test_case_dir=False) as dirs:
            submission_dir, _ = dirs
            
            # 1. Write submitted_files
            for file_path, content in submitted_files.items():
                full_path = os.path.normpath(os.path.join(submission_dir, file_path))
                if not full_path.startswith(submission_dir):
                    continue  # Path traversal protection
                os.makedirs(os.path.dirname(full_path), exist_ok=True)
                with open(full_path, "w", encoding="utf-8") as f:
                    f.write(content)
                    
            # 2. Write judge_suite files
            for file_path, content in judge_suite.items():
                full_path = os.path.normpath(os.path.join(submission_dir, file_path))
                if not full_path.startswith(submission_dir):
                    continue
                os.makedirs(os.path.dirname(full_path), exist_ok=True)
                with open(full_path, "w", encoding="utf-8") as f:
                    f.write(content)

            # Node JS entry point logic
            script_path = os.path.join(submission_dir, "project_executor.js")
            if not os.path.exists(script_path):
                default_executor = os.path.join(os.path.dirname(__file__), "project_executor.js")
                if os.path.exists(default_executor):
                    shutil.copyfile(default_executor, script_path)

            out_file = os.path.join(submission_dir, "_nexus_out.log")
            err_file = os.path.join(submission_dir, "_nexus_err.log")

            for root, dirs_list, files_list in os.walk(submission_dir):
                for d in dirs_list:
                    os.chown(os.path.join(root, d), RUN_USER_UID, RUN_GROUP_GID)
                for f in files_list:
                    os.chown(os.path.join(root, f), RUN_USER_UID, RUN_GROUP_GID)
                    
            exe_path = "/usr/local/bin/node"
            if not os.path.exists(exe_path):
                # Fallback to node in PATH
                node_lookup = subprocess.run(["which", "node"], capture_output=True, text=True)
                exe_path = node_lookup.stdout.strip() if node_lookup.stdout else "/usr/bin/node"

            run_result = _judger.run(
                max_cpu_time=max_cpu_time,
                max_real_time=max_cpu_time * 3,
                max_memory=max_memory,
                max_stack=128 * 1024 * 1024,
                max_output_size=16 * 1024 * 1024,
                max_process_number=_judger.UNLIMITED,
                exe_path=exe_path,
                args=[script_path],
                env=["PATH=" + os.environ.get("PATH", "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"), "NODE_ENV=test", "NODE_PATH=/usr/lib/node_modules"],
                log_path=JUDGER_RUN_LOG_PATH,
                seccomp_rule_name=None,
                uid=RUN_USER_UID,
                gid=RUN_GROUP_GID,
                memory_limit_check_only=0,
                input_path="/dev/null",
                output_path=out_file,
                error_path=err_file
            )

            stdout_content = ""
            stderr_content = ""
            if os.path.exists(out_file):
                with open(out_file, "r", encoding="utf-8", errors="ignore") as f:
                    stdout_content = f.read()
            if os.path.exists(err_file):
                with open(err_file, "r", encoding="utf-8", errors="ignore") as f:
                    stderr_content = f.read()
                    
            try:
                # We expect the test runner to generate a test_results.json file
                results_file = os.path.join(submission_dir, "test_results.json")
                if os.path.exists(results_file):
                    with open(results_file, "r") as f:
                        test_details = json.load(f)
                        run_result["test_details"] = test_details
                        # Aggregate results from test_details
                        if isinstance(test_details, list) and len(test_details) > 0:
                            all_passed = all(t.get("result") == 0 for t in test_details)
                            if run_result["result"] == _judger.RESULT_SUCCESS or run_result["result"] == _judger.RESULT_RUNTIME_ERROR:
                                # Override status based on tests
                                run_result["result"] = _judger.RESULT_SUCCESS if all_passed else -1 # -1 is WRONG_ANSWER
                else:
                    run_result["test_details"] = None
            except Exception:
                run_result["test_details"] = None
                
            # Truncate output string just in case it's huge
            raw_output = stderr_content + "\n" + stdout_content
            run_result["output"] = raw_output[:32000]

            # Return as a list because dispatcher update_submission_result expects a list of test cases
            return [run_result]

    @classmethod
    def run_code(cls, language_config, src, max_cpu_time, max_memory, input_data=None):
        submission_id = uuid.uuid4().hex
        compile_config = language_config.get("compile")
        run_config = language_config["run"]

        with InitSubmissionEnv(JUDGER_WORKSPACE_BASE, submission_id=str(submission_id), init_test_case_dir=False) as dirs:
            submission_dir, _ = dirs

            if compile_config:
                src_path = os.path.join(submission_dir, compile_config["src_name"])
                with open(src_path, "w", encoding="utf-8") as f:
                    f.write(src)
                os.chown(src_path, COMPILER_USER_UID, 0)
                os.chmod(src_path, 0o400)

                try:
                    logger.info(f"Starting compilation for submission {submission_id}")
                    exe_path = Compiler().compile(compile_config=compile_config,
                                                  src_path=src_path,
                                                  output_dir=submission_dir)
                    logger.info(f"Compilation successful: {exe_path}")
                except CompileError as e:
                    logger.warning(f"Compilation failed: {str(e)}")
                    return {"result": _judger.RESULT_COMPILE_ERROR, "error": str(e)}

                try:
                    os.chown(exe_path, RUN_USER_UID, 0)
                    os.chmod(exe_path, 0o500)
                except Exception as e:
                    logger.error(f"Failed to chown/chmod exe: {e}")
                    pass
            else:
                exe_path = os.path.join(submission_dir, run_config["exe_name"])
                with open(exe_path, "w", encoding="utf-8") as f:
                    f.write(src)

            # Execution
            in_file = os.path.join(submission_dir, "input.txt")
            with open(in_file, "w", encoding="utf-8") as f:
                if input_data:
                    f.write(input_data)
            
            out_file = os.path.join(submission_dir, "output.txt")
            err_file = os.path.join(submission_dir, "error.txt")

            command = run_config["command"].format(exe_path=exe_path, exe_dir=os.path.dirname(exe_path),
                                                     max_memory=int(max_memory / 1024),
                                                     in_file_path=in_file)
            command = shlex.split(command)
            env = ["PATH=" + os.environ.get("PATH", "")] + run_config.get("env", [])

            seccomp_rule = run_config["seccomp_rule"]
            if isinstance(seccomp_rule, dict):
                seccomp_rule = seccomp_rule[ProblemIOMode.standard]

            logger.info(f"Starting execution for submission {submission_id}")
            run_result = _judger.run(max_cpu_time=max_cpu_time,
                                     max_real_time=max_cpu_time * 3,
                                     max_memory=max_memory,
                                     max_stack=128 * 1024 * 1024,
                                     max_output_size=1024 * 512, # 512KB Limit
                                     max_process_number=_judger.UNLIMITED,
                                     exe_path=command[0],
                                     args=command[1::],
                                     env=env,
                                     log_path=JUDGER_RUN_LOG_PATH,
                                     seccomp_rule_name=seccomp_rule,
                                     uid=RUN_USER_UID,
                                     gid=RUN_GROUP_GID,
                                     memory_limit_check_only=run_config.get("memory_limit_check_only", 0),
                                     input_path=in_file,
                                     output_path=out_file,
                                     error_path=err_file)
            logger.info(f"Execution finished for submission {submission_id}: {run_result['result']}")

            # Process output
            stdout_content = ""
            stderr_content = ""
            if os.path.exists(out_file):
                with open(out_file, "rb") as f:
                    stdout_content = f.read().decode("utf-8", errors="backslashreplace")
            if os.path.exists(err_file):
                with open(err_file, "rb") as f:
                    stderr_content = f.read().decode("utf-8", errors="backslashreplace")
            
            run_result["output"] = (stderr_content + stdout_content)[:32000]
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
            raise SPJCompileError(str(e))
        return "success"


def log_security_event(event_type: str, details: dict):
    """
    Log security events in structured format.
    
    Args:
        event_type: Type of security event
        details: Event details dictionary
    """
    security_event = {
        'event_type': event_type,
        'timestamp': int(time.time()),
        'source_ip': request.remote_addr if request else 'unknown',
        'user_agent': request.headers.get('User-Agent', 'unknown') if request else 'unknown',
        **details
    }
    
    # Sanitize sensitive data
    sanitized_event = sanitize_log_data(security_event)
    
    # Log as structured JSON for security monitoring
    logger.warning(f"SECURITY_EVENT: {json.dumps(sanitized_event)}")


@app.route('/health', methods=["GET"])
def health_check():
    """
    Health check endpoint (no authentication required).
    
    Returns service status and basic information.
    """
    return Response(json.dumps({
        "status": "healthy",
        "service": "judge-server",
        "timestamp": int(time.time())
    }), mimetype='application/json')


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>', methods=["GET", "POST"])
def server(path):
    logger.info(f"==> Request received: {path} from {request.remote_addr}")
    if path in ("judge", "ping", "compile_spj", "judge_project", "run_code"):
        _token = request.headers.get("X-Judge-Server-Token")
        try:
            if _token != token:
                raise TokenVerificationFailed("invalid token")
            try:
                data = request.json
            except Exception:
                data = {}
            
            # Validate request payload
            if path != "ping":  # Skip validation for ping
                if not data:
                    # Log empty payload security event
                    log_security_event('empty_payload_rejection', {
                        'path': path,
                        'method': request.method,
                        'content_type': request.headers.get('Content-Type', 'unknown')
                    })
                    
                    ret = {"err": "InvalidRequest", "data": "Request payload is required"}
                    response_body = json.dumps(ret)
                    response = Response(response_body, mimetype='application/json', status=400)
                    
                    if os.getenv('JUDGE_SERVER_HMAC_KEY'):
                        headers = sign_response(response_body)
                        for key, value in headers.items():
                            response.headers[key] = value
                    
                    return response
                
                # Define validation rules for each endpoint
                validation_rules = {
                    "judge": {
                        "required_fields": ["language_config", "src", "max_cpu_time", "max_memory"],
                        "field_types": {
                            "language_config": "object",
                            "src": "string", 
                            "max_cpu_time": "integer",
                            "max_memory": "integer",
                            "test_case_id": "string",
                            "test_case": "array",
                            "spj_version": "string",
                            "spj_config": "object",
                            "spj_compile_config": "object",
                            "spj_src": "string",
                            "output": "boolean",
                            "io_mode": "object"
                        }
                    },
                    "compile_spj": {
                        "required_fields": ["spj_version", "src", "spj_compile_config"],
                        "field_types": {
                            "spj_version": "string",
                            "src": "string",
                            "spj_compile_config": "object"
                        }
                    },
                    "judge_project": {
                        "required_fields": ["submitted_files", "judge_suite", "max_cpu_time", "max_memory"],
                        "field_types": {
                            "submitted_files": "object",
                            "judge_suite": "object",
                            "max_cpu_time": "integer",
                            "max_memory": "integer",
                            "base_environment": "object"
                        }
                    },
                    "run_code": {
                        "required_fields": ["language_config", "src", "max_cpu_time", "max_memory"],
                        "field_types": {
                            "language_config": "object",
                            "src": "string",
                            "max_cpu_time": "integer",
                            "max_memory": "integer",
                            "input_data": "string"
                        }
                    }
                }
                
                if path in validation_rules:
                    rules = validation_rules[path]
                    is_valid, error_msg = validate_request_payload(
                        data, 
                        rules["required_fields"], 
                        rules["field_types"]
                    )
                    
                    if not is_valid:
                        # Log validation failure
                        log_security_event('payload_validation_failure', {
                            'path': path,
                            'method': request.method,
                            'failure_reason': error_msg,
                            'payload_size': len(json.dumps(data)) if data else 0
                        })
                        
                        ret = {"err": "InvalidRequest", "data": f"Payload validation failed: {error_msg}"}
                        response_body = json.dumps(ret)
                        response = Response(response_body, mimetype='application/json', status=400)
                        
                        if os.getenv('JUDGE_SERVER_HMAC_KEY'):
                            headers = sign_response(response_body)
                            for key, value in headers.items():
                                response.headers[key] = value
                        
                        return response
                    
                    # Additional submission-specific validation for judge endpoints
                    if path in ["judge", "run_code"]:
                        is_valid, error_msg = validate_submission_payload(data)
                        if not is_valid:
                            # Log submission validation failure
                            log_security_event('submission_validation_failure', {
                                'path': path,
                                'method': request.method,
                                'failure_reason': error_msg,
                                'language': data.get('language_config', {}).get('language', 'unknown'),
                                'code_length': len(data.get('src', ''))
                            })
                            
                            ret = {"err": "InvalidRequest", "data": f"Submission validation failed: {error_msg}"}
                            response_body = json.dumps(ret)
                            response = Response(response_body, mimetype='application/json', status=400)
                            
                            if os.getenv('JUDGE_SERVER_HMAC_KEY'):
                                headers = sign_response(response_body)
                                for key, value in headers.items():
                                    response.headers[key] = value
                            
                            return response
            
            ret = {"err": None, "data": getattr(JudgeServer, path)(**data)}
        except (CompileError, TokenVerificationFailed, SPJCompileError, JudgeClientError) as e:
            logger.exception(e)
            data = str(e)
            ret = {"err": e.__class__.__name__, "data": data}
        except Exception as e:
            logger.exception(e)
            # Include the exception type and message for better transparency
            ret = {"err": "InternalServerError", "data": f"{e.__class__.__name__}: {str(e)}"}
    else:
        # Log invalid endpoint access
        log_security_event('invalid_endpoint_access', {
            'path': path,
            'method': request.method,
            'valid_endpoints': ["judge", "ping", "compile_spj", "judge_project", "run_code"]
        })
        
        ret = {"err": "InvalidRequest", "data": "404"}
    
    # Sign response if HMAC is enabled
    response_body = json.dumps(ret)
    response = Response(response_body, mimetype='application/json')
    
    if os.getenv('JUDGE_SERVER_HMAC_KEY'):
        headers = sign_response(response_body)
        for key, value in headers.items():
            response.headers[key] = value
    
    return response


if DEBUG:
    logger.info("DEBUG=ON")


def create_ssl_context():
    """
    Create SSL context for HTTPS server.
    
    Returns:
        ssl.SSLContext or None: SSL context if HTTPS is enabled, None otherwise
    """
    https_enabled = os.getenv('JUDGE_SERVER_HTTPS_ENABLED', 'false').lower() == 'true'
    
    if not https_enabled:
        logger.info("HTTPS disabled - running in HTTP mode")
        return None
    
    cert_path = os.getenv('TLS_CERT_PATH')
    key_path = os.getenv('TLS_KEY_PATH')
    
    if not cert_path or not key_path:
        logger.error("HTTPS enabled but TLS_CERT_PATH or TLS_KEY_PATH not configured")
        raise JudgeClientError("TLS certificate paths not configured")
    
    if not os.path.exists(cert_path):
        logger.error(f"TLS certificate file not found: {cert_path}")
        raise JudgeClientError(f"TLS certificate file not found: {cert_path}")
    
    if not os.path.exists(key_path):
        logger.error(f"TLS private key file not found: {key_path}")
        raise JudgeClientError(f"TLS private key file not found: {key_path}")
    
    # Create SSL context
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    
    # Set minimum TLS version
    tls_min_version = os.getenv('TLS_MIN_VERSION', '1.2')
    if tls_min_version == '1.3':
        context.minimum_version = ssl.TLSVersion.TLSv1_3
        logger.info("TLS minimum version set to 1.3")
    else:
        context.minimum_version = ssl.TLSVersion.TLSv1_2
        logger.info("TLS minimum version set to 1.2")
    
    # Configure strong cipher suites only
    context.set_ciphers('ECDHE+AESGCM:ECDHE+CHACHA20:DHE+AESGCM:DHE+CHACHA20:!aNULL:!MD5:!DSS')
    
    # Load certificate and private key
    try:
        context.load_cert_chain(cert_path, key_path)
        logger.info(f"TLS certificate loaded: {cert_path}")
        logger.info("HTTPS enabled with strong cipher suites")
        return context
    except Exception as e:
        logger.error(f"Failed to load TLS certificate: {e}")
        raise JudgeClientError(f"Failed to load TLS certificate: {e}")


# gunicorn -w 4 -b 0.0.0.0:8080 server:app
if __name__ == "__main__":
    ssl_context = create_ssl_context()
    
    if ssl_context:
        # HTTPS mode
        port = int(os.getenv('JUDGE_SERVER_HTTPS_PORT', '8443'))
        logger.info(f"Starting judge server in HTTPS mode on port {port}")
        app.run(host="0.0.0.0", port=port, ssl_context=ssl_context)
    else:
        # HTTP mode (development only)
        port = int(os.getenv('JUDGE_SERVER_HTTP_PORT', '12358'))
        logger.info(f"Starting judge server in HTTP mode on port {port}")
        app.run(host="0.0.0.0", port=port)
