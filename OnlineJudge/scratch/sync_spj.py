
import os
import json
import django
from django.conf import settings

# Setup Django if not already
if not settings.configured:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
    django.setup()

from problem.models import Problem

def sync_spj():
    test_case_dir = "/test_case"
    problems = Problem.objects.filter(spj=True)
    
    updated = 0
    errors = []
    
    for p in problems:
        # The test case folder is p.test_case_id (which should be the slug)
        prob_dir = os.path.join(test_case_dir, p.test_case_id)
        info_path = os.path.join(prob_dir, "info")
        
        if not os.path.exists(info_path):
            print(f"Warning: Info file not found for {p._id} at {info_path}")
            continue
            
        try:
            # 1. Update info file
            with open(info_path, "r") as f:
                info = json.load(f)
            
            if not info.get("spj"):
                info["spj"] = True
                with open(info_path, "w") as f:
                    json.dump(info, f)
                print(f"Updated info for {p._id}: spj=True")
            
            # 2. Write SPJ code
            if p.spj_code:
                # Default to C++ if it looks like C++
                ext = "c"
                if "include" in p.spj_code or "main" in p.spj_code:
                    ext = "c" # The judge engine usually expects .c even for C++ if it's compiled with g++
                
                # Check if it's Python
                if "def " in p.spj_code and ":" in p.spj_code:
                    ext = "py"
                
                # In this OJ, the SPJ file name should likely be 'spj.c' or 'spj.py'
                # Based on common OJ patterns, it's usually 'spj.c'
                spj_path = os.path.join(prob_dir, f"spj.{ext}")
                
                # Only write if it doesn't exist or is different
                should_write = True
                if os.path.exists(spj_path):
                    with open(spj_path, "r") as f:
                        if f.read() == p.spj_code:
                            should_write = False
                
                if should_write:
                    with open(spj_path, "w") as f:
                        f.write(p.spj_code)
                    print(f"Written SPJ code for {p._id} to {spj_path}")
                    updated += 1
            else:
                print(f"Warning: Problem {p._id} is marked SPJ but has no spj_code")
                
        except Exception as e:
            errors.append(f"Error syncing SPJ for {p._id}: {str(e)}")

    print(f"\nSPJ Sync Summary:")
    print(f"Total SPJ problems in DB: {len(problems)}")
    print(f"Updated/Verified: {updated}")
    print(f"Errors: {len(errors)}")
    if errors:
        for err in errors:
            print(err)

if __name__ == "__main__":
    sync_spj()
