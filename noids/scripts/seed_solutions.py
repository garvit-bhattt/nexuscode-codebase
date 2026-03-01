import os
import re
import json
import time
import requests as req

# Mapping: LC-1 is problem ID 314
START_LC_ID = 1
END_LC_ID = 350
SOLUTIONS_DIR = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/noids/data/solutions"
CACHE_FILE = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/OnlineJudge/OnlineJudge/OnlineJudge/leetcode_folders.json"

def get_db_mapping():
    """Get the actual (ID, _id) mapping from the backend via docker exec shell."""
    import subprocess
    cmd = [
        "docker", "exec", "v2-oj-backend-1", "python", "manage.py", "shell", "-c",
        "from problem.models import Problem; import json; print(json.dumps({p._id: p.id for p in Problem.objects.all()}))"
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        return {}
    output = result.stdout.strip()
    match = re.search(r'\{.*\}', output)
    return json.loads(match.group()) if match else {}

os.makedirs(SOLUTIONS_DIR, exist_ok=True)

leetcode_folders = {}
if os.path.exists(CACHE_FILE):
    with open(CACHE_FILE, "r") as f:
        leetcode_folders = json.load(f)

def fetch_solutions(lc_id):
    """Fetch Python3 and C++ solutions from doocs/leetcode README."""
    folder_name = leetcode_folders.get(str(lc_id))
    if not folder_name:
        return None, None
        
    range_start = (lc_id // 100) * 100
    range_end = range_start + 99
    range_str = f"{range_start:04d}-{range_end:04d}"
    
    # Try fetching English README first
    readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md"
    resp = req.get(readme_url, timeout=10)
    
    if resp.status_code != 200:
        # Fallback to default README
        readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README.md"
        resp = req.get(readme_url, timeout=10)
    
    if resp.status_code != 200:
        return None, None
    
    content = resp.text
    
    # Extract Python3
    py_solution = None
    py_blocks = re.findall(r'```python\n(.*?)```', content, re.DOTALL)
    if py_blocks:
        for block in py_blocks:
            if 'class Solution' in block:
                py_solution = block.strip()
                break
        if not py_solution: py_solution = py_blocks[0].strip()
        
    # Extract C++
    cpp_solution = None
    cpp_blocks = re.findall(r'```cpp\n(.*?)```', content, re.DOTALL)
    if cpp_blocks:
        for block in cpp_blocks:
            if 'class Solution' in block:
                cpp_solution = block.strip()
                break
        if not cpp_solution: cpp_solution = cpp_blocks[0].strip()
        
    return py_solution, cpp_solution

def main():
    print(f"Seeding solutions for LC-{START_LC_ID} to LC-{END_LC_ID}...")
    mapping = get_db_mapping()
    if not mapping:
        print("Warning: Could not fetch DB mapping. Falling back to offset 313 (risky).")
    
    success_count = 0
    for lc_id in range(START_LC_ID, END_LC_ID + 1):
        lc_id_str = f"LC-{lc_id}"
        internal_id = mapping.get(lc_id_str, lc_id + 313) # Fallback to 313 if not in mapping
        
        # Check if already exists to save time/requests
        py_exists = os.path.exists(os.path.join(SOLUTIONS_DIR, f"{internal_id}.python3.txt"))
        cpp_exists = os.path.exists(os.path.join(SOLUTIONS_DIR, f"{internal_id}.cpp.txt"))
        
        if py_exists and cpp_exists:
            continue
            
        py, cpp = fetch_solutions(lc_id)
        
        if py:
            with open(os.path.join(SOLUTIONS_DIR, f"{internal_id}.python3.txt"), "w") as f:
                f.write(py)
        
        if cpp:
            with open(os.path.join(SOLUTIONS_DIR, f"{internal_id}.cpp.txt"), "w") as f:
                f.write(cpp)
        
        if py or cpp:
            print(f"  LC-{lc_id} (ID:{internal_id}) Seeded: PY={'Yes' if py else 'No'}, CPP={'Yes' if cpp else 'No'}")
            success_count += 1
        else:
            print(f"  LC-{lc_id} (ID:{internal_id}) FAILED.")
            
        # Small delay to avoid overwhelming raw.githubusercontent.com
        time.sleep(0.05)
        
    print(f"Seeding complete. Seeded {success_count} problems.")

if __name__ == "__main__":
    main()
