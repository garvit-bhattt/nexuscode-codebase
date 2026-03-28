import os
import django
import sys

# Set up Django environment
sys.path.append("/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/OnlineJudge/OnlineJudge/OnlineJudge")
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from account.models import User
from contest.models import ContestAttempt, Contest

username = "ata"
try:
    user = User.objects.get(username=username)
    print(f"User {username} found. ID: {user.id}")
except User.DoesNotExist:
    print(f"User {username} not found")
    sys.exit()

attempts = ContestAttempt.objects.filter(user=user)
print(f"Found {attempts.count()} attempts for user {username}")

for attempt in attempts:
    print(f"- Contest {attempt.contest_id}: started_at={attempt.started_at}, finished_at={attempt.finished_at}, exit_count={attempt.fullscreen_exit_count}")
    
    # Let's reset it if it's finished for testing!
    if attempt.finished_at:
        print("  -> Resetting finished_at to None for testing purposes")
        attempt.finished_at = None
        attempt.save()
