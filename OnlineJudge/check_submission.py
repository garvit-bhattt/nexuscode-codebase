import os
import sys
import django

# Add current directory to path
sys.path.append(os.getcwd())
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from submission.models import Submission

sid = "d87d047d24aafa4ab28c2f41e07d5652"
try:
    s = Submission.objects.get(id=sid)
    print(f"ID: {s.id}")
    print(f"Problem: {s.problem_id}")
    print(f"Result: {s.result}")
    print(f"Statistic Info: {s.statistic_info}")
    print(f"Error Info: {s.info}")
except Submission.DoesNotExist:
    print(f"Submission {sid} not found")
except Exception as e:
    print(f"Error: {e}")
