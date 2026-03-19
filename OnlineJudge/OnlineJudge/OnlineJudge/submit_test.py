import time
import os
import django

# Setup Django environment if needed (though usually manage.py shell handles this)
# Assuming this is run via `python manage.py shell < script.py`

from submission.models import Submission, JudgeStatus
from problem.models import Problem
from account.models import User
from judge.tasks import judge_task

# Ensure admin exists
user = User.objects.get(username='admin')
problem = Problem.objects.get(_id='NC-0001')

# Test code for "A Plus B"
code = """
import sys
line = sys.stdin.readline()
if line:
    try:
        n = int(line)
        for _ in range(n):
            line = sys.stdin.readline()
            if line:
                a, b = map(int, line.split())
                print(a + b)
    except Exception as e:
        sys.stderr.write(str(e))
"""

# Create submission
submission = Submission.objects.create(
    user_id=user.id,
    username=user.username,
    language="Python3",
    code=code,
    problem_id=problem.id
)

print(f"Submission Created: {submission.id}")

# Send to judge
judge_task.send(submission.id, problem.id)

# Poll for result
print("Polling for result...")
for i in range(30):
    time.sleep(1)
    submission.refresh_from_db()
    print(f"[{i+1}] Status: {submission.result}")
    if submission.result not in [JudgeStatus.PENDING, JudgeStatus.JUDGING]:
        break

print(f"Final Result: {submission.result}")
print(f"Info: {submission.info}")

if submission.result == JudgeStatus.ACCEPTED:
    print("SUCCESS: Judging is working correctly!")
else:
    print(f"FAILURE: Judging returned status {submission.result}")
