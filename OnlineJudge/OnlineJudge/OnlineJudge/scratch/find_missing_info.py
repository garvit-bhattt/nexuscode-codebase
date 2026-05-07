
import os
import django
from django.conf import settings
from problem.models import Problem

def find_missing_info():
    test_case_dir = "/test_case"
    problems = Problem.objects.all()
    
    for p in problems:
        p_dir = os.path.join(test_case_dir, p.test_case_id)
        if os.path.exists(p_dir):
            if not os.path.exists(os.path.join(p_dir, "info")):
                print(f"Problem {p._id} (ID: {p.id}) is missing 'info' file in {p_dir}")

if __name__ == "__main__":
    find_missing_info()
