import dramatiq
import logging

from account.models import User
from submission.models import Submission
from judge.dispatcher import JudgeDispatcher
from utils.shortcuts import DRAMATIQ_WORKER_ARGS


@dramatiq.actor(queue_name="judge", **DRAMATIQ_WORKER_ARGS())
def judge_task(submission_id, problem_id):
    try:
        submission = Submission.objects.get(id=submission_id)
        user = User.objects.get(id=submission.user_id)
        if user.is_disabled:
            return
    except (Submission.DoesNotExist, User.DoesNotExist):
        return
    logger = logging.getLogger("oj.judge")
    logger.info(f"👷 WORKER | Received judge_task | Submission: {submission_id}")
    JudgeDispatcher(submission_id, problem_id).judge()


@dramatiq.actor(queue_name="judge", **DRAMATIQ_WORKER_ARGS())
def process_pending_task_task():
    from judge.dispatcher import process_pending_task
    process_pending_task()


@dramatiq.actor(queue_name="judge0_poll", **DRAMATIQ_WORKER_ARGS())
def poll_judge0_results_task(submission_id, problem_id, tokens, tc_indices, language_id, iteration=0):
    """
    Background heartbeat to fetch Judge0 results without blocking the judge worker pool.
    """
    import logging
    import requests
    import time
    import base64
    from django.conf import settings
    from urllib.parse import urljoin
    from .dispatcher import Judge0Dispatcher
    from submission.models import Submission, JudgeStatus
    
    logger = logging.getLogger("oj.judge")
    
    # Circuit Breaker: Max iterations (e.g., 5 mins total)
    if iteration > 60: 
        logger.error(f"❌ TIMEOUT | Submission {submission_id} exceeded max polling iterations. Marking as System Error.")
        Submission.objects.filter(id=submission_id).update(result=JudgeStatus.SYSTEM_ERROR)
        return

    queries = "&".join([f"tokens={t}" for t in tokens])
    poll_url = urljoin(settings.JUDGE0_URL, f"submissions/batch?{queries}&base64_encoded=true&fields=token,stdout,stderr,status,memory,time,compile_output")
    
    print(f"📡 POLL | Checking results for {submission_id} | iteration {iteration} | tokens {len(tokens)}")
    try:
        resp = requests.get(poll_url, timeout=10)
        poll_resp = resp.json()
        poll_data = poll_resp.get("submissions", [])
        
        if not poll_data:
            poll_judge0_results_task.send_with_options(
                args=(submission_id, problem_id, tokens, tc_indices, language_id, iteration + 1),
                delay=3000 # Wait 3s before retry
            )
            return

        # Check final status
        all_finished = True
        for item in poll_data:
            status_id = item.get("status", {}).get("id", 1) if item.get("status") else 1
            if status_id <= 2: # In Queue or Processing
                all_finished = False
                break
        
        if not all_finished:
            # Re-enqueue with exponential-ish or steady backoff
            delay = 2000 if iteration < 5 else 5000
            poll_judge0_results_task.send_with_options(
                args=(submission_id, problem_id, tokens, tc_indices, language_id, iteration + 1),
                delay=delay
            )
            return

        # All finished! Map results and update
        logger.info(f"✅ RESULTS READY | Processing results for Submission {submission_id}")
        submission = Submission.objects.get(id=submission_id)
        dispatcher = Judge0Dispatcher(submission, None) # Problem not needed for mapping
        
        results = []
        for i, resp_item in enumerate(poll_data):
            status_id = resp_item["status"]["id"]
            if status_id == 6: # Compile Error
                compile_output = base64.b64decode(resp_item.get("compile_output", "") or "").decode("utf-8", "ignore")
                from judge.dispatcher import JudgeDispatcher
                JudgeDispatcher(submission_id, problem_id).update_submission_result({"err": "Compile Error", "data": compile_output})
                return

            results.append({
                "test_case": tc_indices[i],
                "result": dispatcher._map_status(status_id),
                "cpu_time": int(float(resp_item.get("time") or 0) * 1000),
                "memory": int(resp_item.get("memory") or 0) * 1024,
                "output": base64.b64decode(resp_item.get("stdout", "") or "").decode("utf-8", "ignore"),
                "stderr": base64.b64decode(resp_item.get("stderr", "") or "").decode("utf-8", "ignore")
            })
        
        # Core Update
        from judge.dispatcher import JudgeDispatcher
        JudgeDispatcher(submission_id, problem_id).update_submission_result({"err": None, "data": results})
        
    except Exception as e:
        print(f"⚠️  POLL ERROR | {submission_id} | {e}")
        logger.error(f"⚠️  POLLING EXCEPTION | {e}")
        # Retry once more or fail
        poll_judge0_results_task.send_with_options(
            args=(submission_id, problem_id, tokens, tc_indices, language_id, iteration + 1),
            delay=5000
        )
