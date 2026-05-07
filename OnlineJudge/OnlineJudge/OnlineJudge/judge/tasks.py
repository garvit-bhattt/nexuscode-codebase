import dramatiq
import logging
from utils.shortcuts import DRAMATIQ_WORKER_ARGS

@dramatiq.actor(queue_name="judge", **DRAMATIQ_WORKER_ARGS())
def judge_task(submission_id, problem_id):
    from account.models import User
    from submission.models import Submission
    from judge.dispatcher import JudgeDispatcher
    
    try:
        submission = Submission.objects.get(id=submission_id)
        user = User.objects.get(id=submission.user_id)
        if user.is_disabled:
            return
    except (Submission.DoesNotExist, User.DoesNotExist):
        return
        
    logger = logging.getLogger("oj.judge")
    logger.info(f"👷 WORKER | Received judge_task | Submission: {submission_id}")
    JudgeDispatcher(submission, problem_id).judge()


@dramatiq.actor(queue_name="judge", **DRAMATIQ_WORKER_ARGS())
def process_pending_task_task():
    from judge.dispatcher import process_pending_task
    process_pending_task()


@dramatiq.actor(queue_name="judge0_poll", **DRAMATIQ_WORKER_ARGS())
def poll_judge0_results_task(submission_id, problem_id, token):
    from django.conf import settings
    from judge.dispatcher import Judge0Dispatcher
    from submission.models import Submission
    
    try:
        submission = Submission.objects.get(id=submission_id)
    except Submission.DoesNotExist:
        return

    logger = logging.getLogger("oj.judge")
    logger.info(f"📡 WORKER | Polling Judge0 | Submission: {submission_id} | Token: {token}")
    
    dispatcher = Judge0Dispatcher(submission, problem_id)
    dispatcher.poll_result(token)
