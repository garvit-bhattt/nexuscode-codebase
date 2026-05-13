import os
import re
import json
import time
import requests as req
import subprocess

SOLUTIONS_DIR = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/noids/data/solutions"
CACHE_FILE = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/OnlineJudge/OnlineJudge/OnlineJudge/leetcode_folders.json"
MAPPING_FILE = os.path.join(SOLUTIONS_DIR, "mapping.json")

def slugify(text):
    text = text.lower()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[-\s]+', '-', text).strip('-')
    return text

def get_db_problems():
    """Get all problems (id, _id, title) from the backend."""
    cmd = [
        "docker", "exec", "codebase-judge-system-v1-oj-backend-1", "python", "manage.py", "shell", "-c",
        "from problem.models import Problem; import json; print(json.dumps([{'id': p.id, '_id': p._id, 'title': p.title} for p in Problem.objects.all()]))"
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"Error executing docker command: {result.stderr}")
        return []
    output = result.stdout.strip()
    match = re.search(r'\[.*\]', output)
    return json.loads(match.group()) if match else []

def fetch_solutions(lc_id, leetcode_folders):
    """Fetch Python3 and C++ solutions from doocs/leetcode README."""
    folder_name = leetcode_folders.get(str(lc_id))
    if not folder_name:
        return None, None
        
    range_start = (lc_id // 100) * 100
    range_end = range_start + 99
    range_str = f"{range_start:04d}-{range_end:04d}"
    
    # Try fetching English README first
    readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md"
    try:
        resp = req.get(readme_url, timeout=10)
        if resp.status_code != 200:
            readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README.md"
            resp = req.get(readme_url, timeout=10)
        
        if resp.status_code != 200:
            return None, None
        
        content = resp.text
        py_solution = extract_code(content, 'python')
        cpp_solution = extract_code(content, 'cpp')
        return py_solution, cpp_solution
    except Exception as e:
        print(f"Error fetching for LC-{lc_id}: {e}")
        return None, None

def extract_code(content, lang):
    blocks = re.findall(rf'```{lang}\n(.*?)```', content, re.DOTALL)
    if not blocks:
        return None
    for block in blocks:
        if 'class Solution' in block:
            return block.strip()
    return blocks[0].strip()

def main():
    os.makedirs(SOLUTIONS_DIR, exist_ok=True)
    
    if not os.path.exists(CACHE_FILE):
        print(f"Error: {CACHE_FILE} not found!")
        return

    with open(CACHE_FILE, "r") as f:
        leetcode_folders = json.load(f)
    
    problems = get_db_problems()
    if not problems:
        print("No problems found in DB.")
        return
        
    print(f"Found {len(problems)} problems in DB.")
    
    mapping = {}
    if os.path.exists(MAPPING_FILE):
        try:
            with open(MAPPING_FILE, "r") as f:
                mapping = json.load(f)
        except:
            mapping = {}
            
    success_count = 0
    for p in problems:
        db_id = str(p['id'])
        display_id = p['_id']
        title = p['title']
        slug = slugify(title)
        
        # Map display_id to LC ID
        lc_id_match = re.search(r'(\d+)', display_id)
        if not lc_id_match:
            # Maybe it's a word-based ID like "wiggle"
            # We can't easily map to LC ID without a more complex map, 
            # but we can at least record the slug.
            mapping[db_id] = {"slug": slug, "title": title}
            continue
            
        lc_id = int(lc_id_match.group(1))
        
        # Save mapping
        mapping[db_id] = {"slug": slug, "title": title}
        
        # Check if solutions already exist as slugs
        py_path = os.path.join(SOLUTIONS_DIR, f"{slug}.python3.txt")
        cpp_path = os.path.join(SOLUTIONS_DIR, f"{slug}.cpp.txt")
        
        if os.path.exists(py_path) or os.path.exists(cpp_path):
            success_count += 1
            continue
            
        py, cpp = fetch_solutions(lc_id, leetcode_folders)
        
        if py:
            with open(py_path, "w") as f:
                f.write(py)
        if cpp:
            with open(cpp_path, "w") as f:
                f.write(cpp)
                
        if py or cpp:
            print(f"Seeded: {title} (LC-{lc_id}) -> {slug}")
            success_count += 1
        else:
            print(f"Failed to fetch solutions for: {title} (LC-{lc_id})")
            
        # Small delay
        time.sleep(0.02)
        
    with open(MAPPING_FILE, "w") as f:
        json.dump(mapping, f, indent=2)
        
    print(f"\nComplete. {success_count} problems have solutions in {SOLUTIONS_DIR}")

if __name__ == "__main__":
    main()
