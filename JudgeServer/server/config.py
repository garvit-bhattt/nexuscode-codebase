import os

# Server Logging
SERVER_LOG_PATH = "/log/judge_server.log"

# Compiler bounds & logging
COMPILER_LOG_PATH = "/log/compile.log"
COMPILER_USER_UID = 901
COMPILER_GROUP_GID = 901

# Core Judger workspace
JUDGER_WORKSPACE_BASE = "/judger/run"
JUDGER_RUN_LOG_PATH = "/log/judger.log"

# Special Judge (SPJ)
SPJ_SRC_DIR = "/judger/spj_src"
SPJ_EXE_DIR = "/judger/spj_exe"
SPJ_USER_UID = 903
SPJ_GROUP_GID = 903

# Untrusted executed code sandbox limits
RUN_USER_UID = 902
RUN_GROUP_GID = 902

# Internal Test Case directory mapping
TEST_CASE_DIR = os.environ.get("TEST_CASE_DIR", "/test_case")
