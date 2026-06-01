"""
Batch Test: Submit all 382 LeetCode problems in Python.
Fetches correct solutions from doocs/leetcode repo, submits through JudgeDispatcher.

Run: docker exec v2-oj-backend-1 python3 manage.py batch_test_language --language Python3
"""
import os, sys, re, json, time, requests as req
from django.core.management.base import BaseCommand
from problem.models import Problem
from submission.models import Submission, JudgeStatus
from judge.dispatcher import JudgeDispatcher
from account.models import User
from utils.shortcuts import rand_str

GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN", "")
HEADERS = {"Authorization": f"token {GITHUB_TOKEN}"} if GITHUB_TOKEN else {}


def fetch_python_solution(lc_id):
    """Fetch the Python3 solution from doocs/leetcode README."""
    range_start = (lc_id // 100) * 100
    range_end = range_start + 99
    range_str = f"{range_start:04d}-{range_end:04d}"
    
    # Need to find the folder name — use GitHub API listing
    # Cache this per range
    if not hasattr(fetch_python_solution, '_folder_cache'):
        fetch_python_solution._folder_cache = {}
    
    # Try local cache first
    folder_name = None
    if os.path.exists("leetcode_folders.json"):
        try:
            with open("leetcode_folders.json", "r") as f:
                cache = json.load(f)
                folder_name = cache.get(str(lc_id))
        except:
            pass
    
    if not folder_name:
        if range_str not in fetch_python_solution._folder_cache:
            api_url = f"https://api.github.com/repos/doocs/leetcode/contents/solution/{range_str}"
            resp = req.get(api_url, headers=HEADERS, timeout=15)
            if resp.status_code == 200:
                folders = {item['name']: item['name'] for item in resp.json() if item['type'] == 'dir'}
                fetch_python_solution._folder_cache[range_str] = folders
            else:
                return None
        
        folders = fetch_python_solution._folder_cache[range_str]
        
        # Find matching folder
        prefix = f"{lc_id:04d}."
        for name in folders:
            if name.startswith(prefix):
                folder_name = name
                break
    
    if not folder_name:
        return None
    
    if not folder_name:
        return None
    
    # Fetch README (try EN first, then default)
    readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md"
    resp = req.get(readme_url, timeout=15)
    if resp.status_code != 200:
        readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README.md"
        resp = req.get(readme_url, timeout=15)
    
    if resp.status_code != 200:
        return None
    
    content = resp.text
    
    # Extract Python3 solution — look for ```python block after "#### Python3" header
    # The doocs repo uses ```python for Python3 solutions
    py_blocks = re.findall(r'```python\n(.*?)```', content, re.DOTALL)
    
    if py_blocks:
        # Return the first Python solution that has 'class Solution'
        for block in py_blocks:
            if 'class Solution' in block:
                return block.strip()
        # If no class Solution found, return first block anyway
        return py_blocks[0].strip()
    
    return None


def submit_and_wait(problem, language, code, user, timeout=30):
    """Submit code and wait for result."""
    sub_id = rand_str()
    sub = Submission.objects.create(
        id=sub_id,
        problem=problem,
        user_id=user.id,
        username=user.username,
        code=code,
        language=language,
        result=JudgeStatus.PENDING,
        info={},
        statistic_info={},
        ip='127.0.0.1',
    )
    
    try:
        JudgeDispatcher(sub.id, problem.id).judge()
    except Exception as e:
        return {"status": "JUDGE_ERROR", "error": str(e)[:120], "sub_id": sub_id}
    
    for _ in range(timeout):
        time.sleep(1)
        sub.refresh_from_db()
        if sub.result not in [JudgeStatus.PENDING, JudgeStatus.JUDGING]:
            break
    
    status_map = {
        JudgeStatus.ACCEPTED: "AC",
        JudgeStatus.WRONG_ANSWER: "WA",
        JudgeStatus.COMPILE_ERROR: "CE",
        JudgeStatus.CPU_TIME_LIMIT_EXCEEDED: "TLE",
        JudgeStatus.REAL_TIME_LIMIT_EXCEEDED: "TLE",
        JudgeStatus.MEMORY_LIMIT_EXCEEDED: "MLE",
        JudgeStatus.RUNTIME_ERROR: "RE",
        JudgeStatus.SYSTEM_ERROR: "SE",
        JudgeStatus.PENDING: "PENDING",
        JudgeStatus.JUDGING: "JUDGING",
        JudgeStatus.PARTIALLY_ACCEPTED: "PA",
    }
    
    status = status_map.get(sub.result, f"?{sub.result}")
    
    info_str = ""
    if sub.result in [JudgeStatus.COMPILE_ERROR, JudgeStatus.RUNTIME_ERROR, JudgeStatus.SYSTEM_ERROR]:
        info_str = str(sub.info)[:200] if sub.info else ""
    
    return {"status": status, "info": info_str, "sub_id": sub_id}


class Command(BaseCommand):
    help = 'Batch test all LeetCode problems in a specified language'

    def add_arguments(self, parser):
        parser.add_argument('--language', type=str, default='Python3',
                          help='Language to test (Python3, Java, JavaScript)')
        parser.add_argument('--start', type=int, default=1,
                          help='Start from this LC ID')
        parser.add_argument('--end', type=int, default=380,
                          help='End at this LC ID')
        parser.add_argument('--retry-only', type=str, default='',
                          help='Comma-separated list of LC IDs to retry')

    def handle(self, *args, **options):
        language = options['language']
        start_id = options['start']
        end_id = options['end']
        retry_only = options.get('retry_only', '')
        
        user = User.objects.filter(admin_type='Super Admin').first()
        if not user:
            user = User.objects.first()
        
        self.stdout.write(f"\n{'='*70}")
        self.stdout.write(f"BATCH TEST: All LeetCode problems in {language}")
        self.stdout.write(f"{'='*70}\n")
        
        # Get all LC problems
        problems = Problem.objects.filter(source__startswith="LeetCode ").order_by('source')
        
        results = {"AC": [], "WA": [], "CE": [], "RE": [], "TLE": [], "MLE": [], "SE": [], 
                   "PENDING": [], "JUDGING": [], "NO_SOLUTION": [], "NO_TEMPLATE": [], "JUDGE_ERROR": [], "PA": []}
        total = 0
        
        # Parse retry list if provided
        retry_ids = set()
        if retry_only:
            retry_ids = set(int(x.strip()) for x in retry_only.split(",") if x.strip())
        
        for p in problems:
            # Extract LC ID
            try:
                lc_id = int(p.source.replace("LeetCode ", ""))
            except ValueError:
                continue
            
            # Filter by range
            if retry_ids:
                if lc_id not in retry_ids:
                    continue
            elif lc_id < start_id or lc_id > end_id:
                continue
            
            total += 1
            
            # Check if template exists for this language
            if language not in p.template or not p.template[language]:
                results["NO_TEMPLATE"].append(lc_id)
                self.stdout.write(f"  [{total}] LC-{lc_id}: NO_TEMPLATE")
                continue
            
            # Fetch solution
            if language == "Python3":
                solution = fetch_python_solution(lc_id)
            else:
                solution = None  # For Java/JS, we'll need different fetching
            
            if not solution:
                results["NO_SOLUTION"].append(lc_id)
                self.stdout.write(f"  [{total}] LC-{lc_id}: NO_SOLUTION")
                continue
            
            # Submit and wait
            r = submit_and_wait(p, language, solution, user, timeout=25)
            status = r['status']
            
            if status in results:
                results[status].append(lc_id)
            else:
                results.setdefault(status, []).append(lc_id)
            
            info_snippet = f" | {r['info'][:80]}" if r.get('info') else ""
            self.stdout.write(f"  [{total}] LC-{lc_id}: {status}{info_snippet}")
            
            # Small delay to avoid overwhelming judge
            time.sleep(0.5)
        
        # Print summary
        self.stdout.write(f"\n{'='*70}")
        self.stdout.write(f"RESULTS SUMMARY — {language}")
        self.stdout.write(f"{'='*70}")
        self.stdout.write(f"Total: {total}")
        for status, ids in sorted(results.items()):
            if ids:
                self.stdout.write(f"  {status}: {len(ids)}")
        
        self.stdout.write(f"\nACCEPTED: {len(results['AC'])}/{total}")
        
        if results['WA']:
            self.stdout.write(f"\nWRONG ANSWER ({len(results['WA'])}): {results['WA']}")
        if results['CE']:
            self.stdout.write(f"\nCOMPILE ERROR ({len(results['CE'])}): {results['CE']}")
        if results['RE']:
            self.stdout.write(f"\nRUNTIME ERROR ({len(results['RE'])}): {results['RE']}")
        if results['TLE']:
            self.stdout.write(f"\nTLE ({len(results['TLE'])}): {results['TLE']}")
        if results['SE']:
            self.stdout.write(f"\nSYSTEM ERROR ({len(results['SE'])}): {results['SE']}")
        if results['NO_SOLUTION']:
            self.stdout.write(f"\nNO SOLUTION ({len(results['NO_SOLUTION'])}): {results['NO_SOLUTION']}")
        if results['NO_TEMPLATE']:
            self.stdout.write(f"\nNO TEMPLATE ({len(results['NO_TEMPLATE'])}): {results['NO_TEMPLATE']}")
        
        # Save results to JSON
        results_file = f"/tmp/batch_test_{language.lower()}_results.json"
        with open(results_file, 'w') as f:
            json.dump(results, f, indent=2)
        self.stdout.write(f"\nResults saved to: {results_file}")
        self.stdout.write(f"{'='*70}")
