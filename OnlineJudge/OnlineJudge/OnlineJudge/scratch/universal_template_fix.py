import os
import django
import sys
import json

# Setup Django environment
sys.path.append('/app')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from problem.models import Problem

def fix_python3_templates():
    problems = Problem.objects.all()
    updated_count = 0
    
    for p in problems:
        if not p.template or 'Python3' not in p.template:
            continue
            
        template_str = p.template['Python3']
        
        # Check if this template even uses _build_tree
        if '_build_tree' not in template_str:
            continue
            
        original = template_str
        
        # 1. Fix the parse_input logic
        # Replace the buggy len(['argname']) logic
        import re
        
        # The buggy line looks like:
        # elif 'raw' in res and len(['root', 'k']) == 1: res['raw'] = _build_tree(res['raw'])
        # We want to replace it with robust logic.
        
        # First, find what argument names are being checked for _build_tree
        # usually something like: if 'root' in res: res['root'] = _build_tree(res['root'])
        tree_args = re.findall(r"if '(\w+)' in res:\s*res\['\1'\] = _build_tree\(res\['\1'\]\)", template_str)
        
        if not tree_args:
            continue
            
        tree_arg = tree_args[0] # Usually 'root'
        
        # Replace the parse_input block
        # We will look for the line that has elif 'raw' in res and len...
        pattern = r"elif 'raw' in res and len\(\[.*?\]\) == 1:\s*res\['raw'\] = _build_tree\(res\['raw'\]\)"
        
        replacement = f"""elif 'raw' in res:
        res['{tree_arg}'] = _build_tree(res['raw'])
        # We DO NOT delete raw here, just in case the argument name isn't '{tree_arg}'
        res['raw'] = res['{tree_arg}']"""
        
        template_str = re.sub(pattern, replacement, template_str)
        
        # Also fix the instance where isinstance list check is done
        pattern2 = r"if '(\w+)' in res and isinstance\(res\['\1'\], list\):\s*res\['\1'\] = _build_tree\(res\['\1'\]\)"
        replacement2 = r"if '\1' in res and isinstance(res['\1'], list):\n        res['\1'] = _build_tree(res['\1'])"
        template_str = re.sub(pattern2, replacement2, template_str)
        
        # 2. Fix the args building logic
        # Find: elif "raw" in params and i == 0: \n args.append(params["raw"])
        # Replace with: elif "raw" in params and i == 0: \n args.append(params.get("root", params["raw"]))
        
        # Note: the actual string in the template might have arbitrary whitespace
        pattern3 = r'elif "raw" in params and i == 0:\s*args\.append\(params\["raw"\]\)'
        replacement3 = f'elif "raw" in params and i == 0:\n                    args.append(params.get("{tree_arg}", params["raw"]))'
        
        template_str = re.sub(pattern3, replacement3, template_str)
        
        if template_str != original:
            p.template['Python3'] = template_str
            p.save(update_fields=['template'])
            updated_count += 1
            print(f"✅ Updated template for problem: {p._id}")
            
    print(f"Total templates updated: {updated_count}")

if __name__ == '__main__':
    fix_python3_templates()
