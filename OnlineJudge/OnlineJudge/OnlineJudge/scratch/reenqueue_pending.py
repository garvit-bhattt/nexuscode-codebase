
import django
from django.conf import settings
from submission.models import Submission, JudgeStatus
from judge.tasks import judge_task

def reenqueue_pending():
    pending_submissions = Submission.objects.filter(result=JudgeStatus.PENDING)
    count = pending_submissions.count()
    print(f"Found {count} pending submissions. Re-enqueuing...")
    
    for sub in pending_submissions:
        try:
            judge_task.send(sub.id, sub.problem_id)
            print(f"Enqueued submission {sub.id}")
        except Exception as e:
            print(f"Failed to enqueue {sub.id}: {str(e)}")
    
    print("Done.")

if __name__ == "__main__":
    reenqueue_pending()
