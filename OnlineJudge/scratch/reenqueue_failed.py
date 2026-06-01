import os
import django
import sys

# Setup Django environment
sys.path.append('/app')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from submission.models import Submission, JudgeStatus
from problem.models import Problem
from judge.tasks import judge_task

def reenqueue_failed():
    # Find recent SYSTEM_ERROR submissions, especially for A2Z-102
    failed_submissions = Submission.objects.filter(
        result__in=[JudgeStatus.SYSTEM_ERROR, JudgeStatus.RUNTIME_ERROR],
        problem_id__in=Problem.objects.filter(_id__startswith="A2Z-").values('id')
    ).order_by('-create_time')[:10]
    
    count = failed_submissions.count()
    print(f"Found {count} recent failed tree/DSA submissions. Re-enqueuing...")
    
    for sub in failed_submissions:
        try:
            # Reset status
            sub.result = JudgeStatus.PENDING
            sub.save()
            judge_task.send(sub.id, sub.problem_id)
            print(f"Enqueued submission {sub.id} for problem {sub.problem_id}")
        except Exception as e:
            print(f"Failed to enqueue {sub.id}: {str(e)}")
    
    print("Done.")

if __name__ == "__main__":
    reenqueue_failed()
