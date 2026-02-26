import os
import django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()
from problem.models import Problem
from submission.models import Submission

def check_lc90():
    print("--- LC-90 C++ ---")
    try:
        p = Problem.objects.get(_id='LC-90')
        print("PREPEND has y_combinator:", "y_combinator" in p.template['C++'])
        print("PREPEND has make_y_combinator:", "make_y_combinator" in p.template['C++'])
    except Exception as e:
        print("Error checking LC-90:", e)

def check_lc21():
    print("--- LC-21 Python3 ---")
    try:
        p = Problem.objects.get(_id='LC-21')
        s = Submission.objects.filter(problem___id='LC-21', language='Python3').order_by('-create_time').first()
        if not s:
            print("No LC-21 Python3 submission found.")
            return
        
        full_code = p.template['Python3'].replace('// Solution implementation', s.code)
        with open('lc21_run.py', 'w') as f:
            f.write(full_code)
        
        import subprocess
        print("Running lc21_run.py...")
        # Mock input for LC-21: list1 = [1,2,4], list2 = [1,3,4]
        # In our wrapper, it expects one line per input if not specifically parsed.
        # But wait, our wrapper reads sys.stdin line by line.
        # Each line is one test case.
        # Sample test case line: list1 = [1,2,4], list2 = [1,3,4]
        res = subprocess.run(['python3', 'lc21_run.py'], input='list1 = [1,2,4], list2 = [1,3,4]', capture_output=True, text=True)
        print("STDOUT:", res.stdout)
        print("STDERR:", res.stderr)
        print("RETURN CODE:", res.returncode)
    except Exception as e:
        print("Error checking LC-21:", e)

check_lc90()
check_lc21()
