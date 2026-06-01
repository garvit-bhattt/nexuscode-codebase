import os
import sys
import json
import traceback

sys.path.append('/app')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')

import django
django.setup()

from problem.models import Problem

def debug_template():
    p = Problem.objects.get(_id='A2Z-102')
    template = p.template['Python3']
    
    # We will construct a runnable script
    script = f"""
import sys
import json
from collections import deque
from typing import *

{template}
"""
    
    # But we need to replace the solution part
    # The template has "#PREPEND BEGIN\n...\n#PREPEND END\n#APPEND BEGIN\n...\n#APPEND END"
    # Actually wait, `template` is just a string without prepend/append markers if we use `parse_problem_template`?
    # No, `p.template['Python3']` contains the raw template string.
    
    from problem.utils import parse_problem_template
    parsed = parse_problem_template(template)
    
    # Create a dummy Solution
    dummy_solution = """
class Solution:
    def levelOrder(self, root):
        print(f"DEBUG SOLUTION CALLED WITH: {type(root)}")
        if isinstance(root, list):
            print(f"LIST CONTENTS: {root}")
        return []
"""
    
    # Create the full code
    full_code = f"""
{parsed['prepend']}
{dummy_solution}
{parsed['append']}
"""
    
    # Write to a file
    with open('/app/scratch/debug_a2z102.py', 'w') as f:
        f.write(full_code)
        
    print("Created debug script at /app/scratch/debug_a2z102.py")

if __name__ == '__main__':
    debug_template()
