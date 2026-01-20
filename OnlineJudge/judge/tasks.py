import dramatiq

from account.models import User
from submission.models import Submission
from judge.dispatcher import JudgeDispatcher
from utils.shortcuts import DRAMATIQ_WORKER_ARGS


@dramatiq.actor(**DRAMATIQ_WORKER_ARGS())
def judge_task(submission_id, problem_id):
    try:
        submission = Submission.objects.get(id=submission_id)
        user = User.objects.get(id=submission.user_id)
        if user.is_disabled:
            return
    except (Submission.DoesNotExist, User.DoesNotExist):
        return
    JudgeDispatcher(submission_id, problem_id).judge()
