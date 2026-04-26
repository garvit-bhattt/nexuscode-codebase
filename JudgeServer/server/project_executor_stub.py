
def judge_project(cls, submitted_files, judge_suite, max_cpu_time, max_memory):
    import uuid, os, _judger, json
    from config import JUDGER_WORKSPACE_BASE, RUN_USER_UID, RUN_GROUP_GID, JUDGER_RUN_LOG_PATH
    submission_id = uuid.uuid4().hex
    # Setup dir
    work_dir = os.path.join(JUDGER_WORKSPACE_BASE, submission_id)
    os.mkdir(work_dir)
    os.chown(work_dir, RUN_USER_UID, RUN_GROUP_GID)
    os.chmod(work_dir, 0o711)
    # ...
