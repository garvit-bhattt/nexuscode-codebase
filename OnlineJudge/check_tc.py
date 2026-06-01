
import os
import django
from django.conf import settings
from problem.models import Problem

def check_test_cases():
    test_case_dir = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/data/backend/test_case"
    problems = Problem.objects.all()
    
    missing_dir = []
    missing_info = []
    slug_match_hash_mismatch = []
    valid = []
    
    for p in problems:
        p_dir = os.path.join(test_case_dir, p.test_case_id)
        slug_dir = os.path.join(test_case_dir, p._id)
        
        dir_exists = os.path.exists(p_dir)
        slug_exists = os.path.exists(slug_dir)
        
        if not dir_exists:
            missing_dir.append({"id": p.id, "_id": p._id, "test_case_id": p.test_case_id, "slug_exists": slug_exists})
        else:
            if not os.path.exists(os.path.join(p_dir, "info")):
                missing_info.append({"id": p.id, "_id": p._id, "test_case_id": p.test_case_id})
            else:
                valid.append({"id": p.id, "_id": p._id})
        
        if p.test_case_id != p._id and slug_exists:
            slug_match_hash_mismatch.append({"id": p.id, "_id": p._id, "test_case_id": p.test_case_id})

    print(f"Total problems: {len(problems)}")
    print(f"Valid problems: {len(valid)}")
    print(f"Missing directories: {len(missing_dir)}")
    print(f"Missing info file: {len(missing_info)}")
    print(f"Slug directory exists but hash used: {len(slug_match_hash_mismatch)}")
    
    if missing_dir:
        print("\n--- Missing Directories (First 10) ---")
        for m in missing_dir[:10]:
            print(f"Problem {m['_id']} (ID: {m['id']}): Expected {m['test_case_id']}, Slug folder exists: {m['slug_exists']}")
            
    if slug_match_hash_mismatch:
        print("\n--- Slug/Hash Mismatches (First 10) ---")
        for m in slug_match_hash_mismatch[:10]:
            print(f"Problem {m['_id']} (ID: {m['id']}): Points to {m['test_case_id']} but slug folder {m['_id']} exists")

if __name__ == "__main__":
    check_test_cases()
