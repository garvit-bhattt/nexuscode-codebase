import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from submission.models import Submission, JudgeStatus
from judge.tasks import judge_task
import time

def reprocess_pending():
    pending_submissions = Submission.objects.filter(result=JudgeStatus.PENDING).order_by("create_time")
    count = pending_submissions.count()
    print(f"Found {count} pending submissions to reprocess.")
    
    for i, submission in enumerate(pending_submissions):
        try:
            print(f"[{i+1}/{count}] Re-enqueuing submission {submission.id}...")
            judge_task.send(submission_id=submission.id, problem_id=submission.problem_id)
            # Small sleep to avoid overwhelming Redis/Worker immediately
            if (i+1) % 50 == 0:
                print("Taking a short breather (1s)...")
                time.sleep(1)
        except Exception as e:
            print(f"Failed to re-enqueue {submission.id}: {e}")

if __name__ == "__main__":
    reprocess_pending()
