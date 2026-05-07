#!/usr/bin/env python
"""
Fix template bug where 'raw' input is not being converted to TreeNode
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from problem.models import Problem

# The buggy line
BUG_LINE = "elif 'raw' in res and len(['root']) == 1: res['raw'] = _build_tree(res['raw'])"

# The fix - properly handle raw input
FIX_LINES = """if 'root' in res: 
        res['root'] = _build_tree(res['root'])
    elif 'raw' in res:
        res['root'] = _build_tree(res['raw'])
        del res['raw']"""

problems = Problem.objects.all()
fixed = 0

for problem in problems:
    if not problem.template:
        continue
    
    updated = False
    for lang, template_str in problem.template.items():
        if BUG_LINE in template_str:
            # Replace the buggy line
            new_template = template_str.replace(BUG_LINE, FIX_LINES)
            problem.template[lang] = new_template
            updated = True
            print(f"✅ Fixed {problem._id} ({lang})")
    
    if updated:
        problem.save(update_fields=['template'])
        fixed += 1

print(f"\n{'='*60}")
print(f"Fixed {fixed} problems")
print(f"{'='*60}")
