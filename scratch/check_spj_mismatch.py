import os
import json
import django
from django.conf import settings

# Setup Django
if not settings.configured:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
    django.setup()

from problem.models import Problem

def check_mismatch():
    test_case_dir = "/app/data/test_case"
    spj_probs = Problem.objects.filter(spj=True)
    print(f"Total SPJ Problems in Database: {len(spj_probs)}")
    
    mismatched = []
    missing_info = []
    missing_dir = []
    
    for p in spj_probs:
        prob_dir = os.path.join(test_case_dir, p.test_case_id)
        if not os.path.exists(prob_dir):
            missing_dir.append(p)
            continue
            
        info_path = os.path.join(prob_dir, 'info')
        if not os.path.exists(info_path):
            missing_info.append(p)
            continue
            
        try:
            with open(info_path, 'r') as f:
                info = json.load(f)
            if not info.get('spj'):
                mismatched.append(p)
        except Exception as e:
            print(f"Error reading info for {p._id}: {e}")
            
    print(f"\nMissing test case directory: {len(missing_dir)}")
    for p in missing_dir[:10]:
        print(f"  - {p._id}: {p.title}")
    if len(missing_dir) > 10:
        print("  ... and more")
        
    print(f"\nMissing info files: {len(missing_info)}")
    for p in missing_info[:10]:
        print(f"  - {p._id}: {p.title}")
    if len(missing_info) > 10:
        print("  ... and more")
        
    print(f"\nMismatched SPJ settings (DB has spj=True, info file has spj=False/null): {len(mismatched)}")
    for p in mismatched[:20]:
        print(f"  - {p._id}: {p.title}")
    if len(mismatched) > 20:
        print("  ... and more")

if __name__ == "__main__":
    check_mismatch()
