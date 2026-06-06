import os
import json
import django
import time
from django.conf import settings

# Setup Django
if not settings.configured:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
    django.setup()

from problem.models import Problem

def safe_read_json(path):
    for i in range(10):
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except OSError as e:
            if getattr(e, "errno", None) == 35: # Deadlock
                time.sleep(0.1 * (i + 1))
                continue
            raise e
    raise OSError("Failed to read JSON due to persistent deadlock")

def safe_write_json(path, data):
    for i in range(10):
        try:
            with open(path, "w", encoding="utf-8") as f:
                json.dump(data, f)
                return
        except OSError as e:
            if getattr(e, "errno", None) == 35: # Deadlock
                time.sleep(0.1 * (i + 1))
                continue
            raise e
    raise OSError("Failed to write JSON due to persistent deadlock")

def safe_read_file(path):
    for i in range(10):
        try:
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                return f.read()
        except OSError as e:
            if getattr(e, "errno", None) == 35: # Deadlock
                time.sleep(0.1 * (i + 1))
                continue
            raise e
    raise OSError("Failed to read file due to persistent deadlock")

def safe_write_file(path, content):
    for i in range(10):
        try:
            with open(path, "w", encoding="utf-8") as f:
                f.write(content)
                return
        except OSError as e:
            if getattr(e, "errno", None) == 35: # Deadlock
                time.sleep(0.1 * (i + 1))
                continue
            raise e
    raise OSError("Failed to write file due to persistent deadlock")

def sync_spj():
    test_case_dir = "/app/data/test_case"
    problems = Problem.objects.filter(spj=True)
    print(f"Total SPJ Problems in DB: {len(problems)}")
    
    updated = 0
    errors = []
    
    for p in problems:
        prob_dir = os.path.join(test_case_dir, p.test_case_id)
        info_path = os.path.join(prob_dir, "info")
        
        if not os.path.exists(info_path):
            continue
            
        try:
            # 1. Update info file
            info = safe_read_json(info_path)
            
            if not info.get("spj"):
                info["spj"] = True
                safe_write_json(info_path, info)
                print(f"Updated info for {p._id} ({p.title}): spj=True")
                updated += 1
            
            # 2. Write SPJ code
            if p.spj_code:
                ext = "c"
                if "include" in p.spj_code or "main" in p.spj_code:
                    ext = "c"
                
                if "def " in p.spj_code and ":" in p.spj_code:
                    ext = "py"
                
                spj_path = os.path.join(prob_dir, f"spj.{ext}")
                
                should_write = True
                if os.path.exists(spj_path):
                    current_content = safe_read_file(spj_path)
                    if current_content == p.spj_code:
                        should_write = False
                
                if should_write:
                    safe_write_file(spj_path, p.spj_code)
                    print(f"  Written SPJ code for {p._id} to {spj_path}")
                    updated += 1
            
        except Exception as e:
            errors.append(f"Error syncing SPJ for {p._id}: {str(e)}")

    print(f"\nSPJ Sync Summary:")
    print(f"Total SPJ problems in DB: {len(problems)}")
    print(f"Updated/Verified entries: {updated}")
    print(f"Errors: {len(errors)}")
    if errors:
        for err in errors:
            print(err)

if __name__ == "__main__":
    sync_spj()
