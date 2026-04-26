import sys
import os
import django

sys.path.append('./OnlineJudge')
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "OnlineJudge.settings")
django.setup()

from problem.management.commands.import_leetcode import Command

def patch():
    cmd = Command()
    cpp_sign = {"name": "countDigitOne", "return_type": "int", "args": ["int n"]}
    py_sign = {"name": "countDigitOne", "return_type": "int", "args": ["self", "n"]}
    
    cpp_prepend_part, cpp_append = cmd.generate_cpp_wrapper(cpp_sign)
    py_prepend_part, py_append = cmd.generate_py_wrapper(py_sign)
    
    cpp_prepend_base = "#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <map>\n#include <set>\n#include <unordered_map>\n#include <unordered_set>\n#include <queue>\n#include <stack>\n#include <sstream>\nusing namespace std;\n"
    cpp_prepend = cpp_prepend_base + cpp_prepend_part
    
    cpp_template = f"//PREPEND BEGIN\n{cpp_prepend}\n//PREPEND END\n\n//TEMPLATE BEGIN\nclass Solution {{\npublic:\n    int countDigitOne(int n) {{\n        \n    }}\n}};\n\n//TEMPLATE END\n\n//APPEND BEGIN\n{cpp_append}\n//APPEND END\n"
    
    py_template = f"//PREPEND BEGIN\nfrom typing import List, Optional\n{py_prepend_part}\n//PREPEND END\n\n//TEMPLATE BEGIN\nclass Solution:\n    def countDigitOne(self, n):\n        pass\n\n//TEMPLATE END\n\n//APPEND BEGIN\n{py_append}\n//APPEND END\n"
    
    from problem.models import Problem
    p = Problem.objects.get(_id="LC-233")
    p.template["C++"] = cpp_template
    p.template["Python3"] = py_template
    p.save()
    print("Patched LC-233")

patch()
