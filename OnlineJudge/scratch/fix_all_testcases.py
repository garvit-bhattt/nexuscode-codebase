
import os
import re
import json
import html
from django.conf import settings
from problem.models import Problem

def extract_args(template_code):
    match = re.search(r"enumerate\(\[(.*?)\]\)", template_code)
    if match:
        args_str = match.group(1)
        args = [a.strip().strip("'").strip('"') for a in args_str.split(',')]
        return args
    return []

def heal_quotes(val):
    val = val.strip()
    if not val: return val
    
    # If it's already a valid JSON (number, list, dict), leave it
    try:
        json.loads(val.replace("'", '"'))
        return val
    except:
        pass
        
    # If it ends with a quote but doesn't start with one
    if val.endswith('"') and not val.startswith('"'):
        return f'"{val}'
    # If it starts with a quote but doesn't end with one
    if val.startswith('"') and not val.endswith('"'):
        return f'{val}"'
    # If it has no quotes at all but should be a string (most LC inputs are)
    if not val.startswith('"') and not val.endswith('"'):
        # Only add quotes if it's not a number or boolean
        if not re.match(r'^-?\d+(\.\d+)?$', val) and val.lower() not in ['true', 'false', 'null']:
            return f'"{val}"'
            
    return val

def clean_content(content, args=None):
    content = re.sub(r'<[^>]+>', '', content)
    content = html.unescape(content)
    content = content.strip()
    
    if not content:
        return content

    # If it's a multi-arg problem, we need to be very careful
    if args and len(args) > 1:
        # Check if it has the "var = val" structure
        # If it's partially stripped like: aa", p = "a
        # We want to restore it to: s = "aa", p = "a"
        
        # Step 1: Find all named assignments
        # We look for something like ", p =" or " p ="
        assignments = {}
        remaining = content
        
        # Extract known args from the end to the beginning to avoid overlap
        for arg in reversed(args):
            # Try to find "arg ="
            pattern = rf'[, \n]{arg}\s*='
            match = list(re.finditer(pattern, remaining))
            if match:
                last_match = match[-1]
                val = remaining[last_match.end():].strip()
                assignments[arg] = heal_quotes(val)
                remaining = remaining[:last_match.start()].strip()
        
        # The 'remaining' part belongs to the first argument
        if args[0] not in assignments:
            # Strip the first arg prefix if it was there but we didn't match it in the loop
            first_arg_prefix = rf'^{args[0]}\s*='
            remaining = re.sub(first_arg_prefix, '', remaining).strip()
            assignments[args[0]] = heal_quotes(remaining)
            
        # Reconstruct the line
        parts = []
        for arg in args:
            if arg in assignments:
                parts.append(f"{arg} = {assignments[arg]}")
        
        return ", ".join(parts)
    else:
        # Single arg problem. Just strip quotes and HTML.
        # But wait, if it's a single arg, parse_input handles it as 'raw'.
        # So we should keep it clean.
        content = re.sub(r'^[a-zA-Z0-9_]+\s*=\s*', '', content)
        # If it's a string, ensure it has quotes or no quotes consistently
        # Let's just leave single args as is (stripped of prefix and HTML)
        return content

def run():
    problems = Problem.objects.all()
    fixed_count = 0
    
    for p in problems:
        args = []
        if p.template and 'Python3' in p.template:
            args = extract_args(p.template['Python3'])
        
        test_case_dir = os.path.join(settings.TEST_CASE_DIR, p.test_case_id)
        if not os.path.exists(test_case_dir): continue
            
        for filename in os.listdir(test_case_dir):
            if filename.endswith('.in'):
                path = os.path.join(test_case_dir, filename)
                with open(path, 'r', encoding='utf-8', errors='ignore') as f:
                    content = f.read()
                
                cleaned = clean_content(content, args)
                
                if cleaned != content:
                    with open(path, 'w', encoding='utf-8') as f:
                        f.write(cleaned)
                    fixed_count += 1
                    
    print(f"Finished. Fixed {fixed_count} test case files.")

if __name__ == "__main__":
    run()
