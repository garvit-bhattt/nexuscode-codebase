import os
import django
import sys
import re

# Setup Django environment
sys.path.append('/app')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from problem.models import Problem

def remove_early_return():
    problems = Problem.objects.all()
    updated_count = 0
    
    for p in problems:
        if not p.template or 'Python3' not in p.template:
            continue
            
        template_str = p.template['Python3']
        original = template_str
        
        # The block looks like:
        # if '=' not in line:
        #     try:
        #         res["raw"] = json.loads(line.replace("'", '"'))
        #     except:
        #         res["raw"] = line.strip('"')
        #     return res
        
        # We want to remove the "return res" so it continues down to _build_tree
        
        # We need a precise regex to replace `return res` only in that specific block.
        # Actually, let's just find that exact block and replace it.
        pattern = r"if '=' not in line:\s*try:\s*res\[\"raw\"\] = json\.loads\(line\.replace\(\"'\", '\"'\)\)\s*except:\s*res\[\"raw\"\] = line\.strip\('\"'\)\s*return res"
        
        # We just remove the `return res` at the end
        replacement = """if '=' not in line:
        try:
            res["raw"] = json.loads(line.replace("'", '"'))
        except:
            res["raw"] = line.strip('"')"""
            
        new_template = re.sub(pattern, replacement, template_str)
        
        if new_template != original:
            p.template['Python3'] = new_template
            p.save(update_fields=['template'])
            updated_count += 1
            print(f"✅ Removed early return for problem: {p._id}")
            
    print(f"Total templates updated: {updated_count}")

if __name__ == '__main__':
    remove_early_return()
