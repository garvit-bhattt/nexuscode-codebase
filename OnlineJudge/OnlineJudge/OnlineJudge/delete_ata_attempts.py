import os
import django
import sys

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

# We want to clear ata's attempts on the active contest (ID 30) or all contests if necessary
attempts = ContestAttempt.objects.filter(user=user)
print(f"Deleting {attempts.count()} attempts for user {username}")
attempts.delete()
print("Done.")
