import json
import os
import re
import requests
import hashlib
import concurrent.futures
from django.core.management.base import BaseCommand
from django.utils.timezone import now
from django.conf import settings
from django.db import transaction
from problem.models import Problem, ProblemTag, ProblemRuleType
from problem.utils import build_problem_template
from account.models import User
from utils.constants import Difficulty
from utils.shortcuts import rand_str
from problem.management.commands.import_leetcode import Command as LeetCodeCommand

class Command(BaseCommand):
    help = "Mass import Striver's A2Z problems with full scraping and three-tier tagging"

    def add_arguments(self, parser):
        parser.add_argument("json_file", type=str)
        parser.add_argument("--creator", type=str, default="root")
        parser.add_argument("--limit", type=int, default=1000)
        parser.add_argument("--force", action="store_true", help="Force re-scrape and update all problems")

    def handle(self, *args, **options):
        json_file = options["json_file"]
        creator_name = options["creator"]
        limit = options["limit"]

        if not os.path.exists(json_file):
            self.stderr.write(f"File not found: {json_file}")
            return

        with open(json_file, "r") as f:
            all_problems = json.load(f)

        try:
            creator = User.objects.get(username=creator_name)
        except User.DoesNotExist:
            creator = User.objects.first()

        # Load folder cache
        folders_cache = {}
        cache_path = os.path.join(settings.BASE_DIR, "leetcode_folders.json")
        if os.path.exists(cache_path):
            with open(cache_path, "r") as f:
                try:
                    folders_cache = json.load(f)
                    if not isinstance(folders_cache, dict):
                        folders_cache = {}
                except:
                    folders_cache = {}

        lc_cmd = LeetCodeCommand()
        
        # Filter problems to import
        problems_to_import = []
        updated_count = 0
        force = options.get("force", False)

        for p in all_problems:
            source_str = f"LeetCode {p['leetcode_id']}"
            p_obj = Problem.objects.filter(source=source_str).first()
            
            # Add tags to problem (new or existing)
            tags = [f"Step: {p['step']}", f"Topic: {p['topic']}", f"Sub-topic: {p['title']}"]
            if p_obj:
                for tname in tags:
                    tag, _ = ProblemTag.objects.get_or_create(name=tname)
                    p_obj.tags.add(tag)
                
                # Check if this is a "stub" or if force is enabled
                is_stub = not p_obj.description or not p_obj.template or not p_obj.test_case_id or not p_obj.samples
                
                if force or is_stub:
                    if is_stub:
                        self.stdout.write(f"Repairing stub: {p['title']}")
                    problems_to_import.append(p)
                else:
                    updated_count += 1
            else:
                problems_to_import.append(p)
        
        self.stdout.write(f"Found {len(problems_to_import)} new problems to import and updated {updated_count} existing problems with tags.")

        def scrape_problem(item):
            pid = item["leetcode_id"]
            title = item["title"]
            
            # Initialize default display variables
            py_display = "class Solution:\n    def solve(self):\n        pass"
            cpp_display = "class Solution {\npublic:\n};"
            java_display = "class Solution {\n    public void solve() {\n    }\n}"
            js_display = "// Code here"
            go_display = "// Code here"
            c_display = "// Code here"

            folder_name = folders_cache.get(str(pid))
            if not folder_name:
                return {"error": f"No folder found for ID {pid}", "item": item}
            
            range_start = (pid // 100) * 100
            range_str = f"{range_start:04d}-{range_start+99:04d}"
            readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md"
            
            try:
                resp = requests.get(readme_url, timeout=15)
                if resp.status_code != 200:
                    return {"error": f"README not found: {resp.status_code}", "item": item}
                
                content = resp.text
                
                # Extract Description
                desc_match = re.search(r"## Description\n(.*?)(?=\n##|$)", content, re.DOTALL | re.IGNORECASE)
                description = desc_match.group(1).strip() if desc_match else "No description available."
                
                # Extract Samples
                samples = []
                example_blocks = re.findall(r"Example \d+:(?:.*?)\s*```\s*\n?(.*?)\n?\s*```", content, re.DOTALL | re.IGNORECASE)
                for block in example_blocks:
                    block = block.strip()
                    input_match = re.search(r"Input:\s*(.*?)(?=\s*Output:|$)", block, re.DOTALL | re.IGNORECASE)
                    output_match = re.search(r"Output:\s*(.*)", block, re.DOTALL | re.IGNORECASE)
                    if input_match and output_match:
                        samples.append({
                            "input": input_match.group(1).strip(),
                            "output": output_match.group(1).strip()
                        })
                
                if not samples:
                    direct_matches = re.findall(r"Input:\s*(.*?)\s*Output:\s*(.*?)(?=\n|Example|Constraints|##|$)", content, re.DOTALL | re.IGNORECASE)
                    for inp, outp in direct_matches:
                        samples.append({"input": inp.strip(), "output": outp.strip()})

                # Extract Signatures from actual source files
                raw_codes = {}
                for lang_id, filename in [("py", "Solution.py"), ("cpp", "Solution.cpp"), ("java", "Solution.java")]:
                    file_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/{filename}"
                    try:
                        f_resp = requests.get(file_url, timeout=5)
                        if f_resp.status_code == 200:
                            raw_codes[lang_id] = f_resp.text
                    except: pass

                # Fallback signatures from README
                signatures = lc_cmd.extract_signatures(content)
                (cpp_sign, cpp_code), (py_sign, py_code), (java_sign, java_code), (js_sign, js_code), (go_sign, go_code), (c_sign, c_code) = signatures
                
                if "py" in raw_codes:
                    py_code = raw_codes["py"]
                    match = re.search(r"(class Solution:.*?def .*?\(.*?\).*?:)", py_code, re.DOTALL)
                    py_display = match.group(1) + "\n        # Write your code here\n        pass" if match else py_code.split("\n\n")[0]
                else:
                    py_display = py_sign or py_code or py_display
                
                if "cpp" in raw_codes:
                    cpp_code = raw_codes["cpp"]
                    match = re.search(r"(class Solution \{.*?public:.*?\(.*?\).*?\{)", cpp_code, re.DOTALL)
                    cpp_display = match.group(1) + "\n    }\n};" if match else cpp_code.split("{")[0] + "{\n\n};"
                else:
                    cpp_display = cpp_sign or cpp_code or cpp_display

                if "java" in raw_codes:
                    java_code = raw_codes["java"]
                    match = re.search(r"(class Solution \{.*?public .*?\(.*?\).*?\{)", java_code, re.DOTALL)
                    java_display = match.group(1) + "\n    }\n}" if match else java_code.split("{")[0] + "{\n\n}"
                else:
                    java_display = java_sign or java_code or java_display

                cpp_prepend, cpp_append = lc_cmd.generate_cpp_wrapper(cpp_sign or cpp_code)
                py_prepend, py_append = lc_cmd.generate_py_wrapper(py_sign or py_code, cpp_sign or cpp_code, description=description, problem_id=pid)
                java_prepend, java_append = lc_cmd.generate_java_wrapper(java_sign or java_code)
                js_prepend, js_append = lc_cmd.generate_js_wrapper(js_sign or js_code)
                go_prepend, go_append = lc_cmd.generate_go_wrapper(go_sign or go_code)
                c_prepend, c_append = lc_cmd.generate_c_wrapper(c_sign or c_code)

                templates = {
                    "C++": build_problem_template(cpp_prepend, cpp_display, cpp_append, "//"),
                    "Python3": build_problem_template(py_prepend, py_display, py_append, "#"),
                    "Java": build_problem_template(java_prepend, java_display, java_append, "//"),
                    "JavaScript": build_problem_template(js_prepend, js_sign or js_code or js_display, js_append, "//"),
                    "Golang": build_problem_template(go_prepend, go_sign or go_code or go_display, go_append, "//"),
                    "C": build_problem_template(c_prepend, c_sign or c_code or c_display, c_append, "//")
                }
                
                return {
                    "item": item,
                    "description": description,
                    "samples": samples,
                    "templates": templates,
                    "folder_name": folder_name
                }
            except Exception as e:
                return {"error": str(e), "item": item}

        # Parallel Scraping
        scraped_data = []
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
            future_to_item = {executor.submit(scrape_problem, item): item for item in problems_to_import}
            for future in concurrent.futures.as_completed(future_to_item):
                res = future.result()
                if "error" in res:
                    self.stdout.write(self.style.WARNING(f"FAIL: {res['item']['title']} - {res['error']}"))
                else:
                    scraped_data.append(res)
                    self.stdout.write(f"Scraped: {res['item']['title']}")

        # DB Import
        self.stdout.write(f"Saving {len(scraped_data)} problems to database...")
        success_count = 0
        for data in scraped_data:
            item = data["item"]
            try:
                with transaction.atomic():
                    # Create test cases
                    test_case_id = rand_str()
                    test_case_dir = os.path.join(settings.TEST_CASE_DIR, test_case_id)
                    os.makedirs(test_case_dir, exist_ok=True)
                    
                    test_case_score = []
                    info = {"spj": False, "test_cases": {}}
                    for j, sample in enumerate(data["samples"]):
                        with open(os.path.join(test_case_dir, f"{j+1}.in"), "w") as f:
                            f.write(sample["input"])
                        with open(os.path.join(test_case_dir, f"{j+1}.out"), "w") as f:
                            f.write(sample["output"])
                        
                        test_case_score.append({
                            "input_name": f"{j+1}.in",
                            "output_name": f"{j+1}.out",
                            "score": 100 // max(len(data["samples"]), 1)
                        })
                        
                        info["test_cases"][str(j+1)] = {
                            "stripped_output_md5": hashlib.md5(sample["output"].strip().encode("utf-8")).hexdigest(),
                            "input_size": len(sample["input"].encode("utf-8")),
                            "output_size": len(sample["output"].encode("utf-8")),
                            "input_name": f"{j+1}.in",
                            "output_name": f"{j+1}.out"
                        }
                    
                    with open(os.path.join(test_case_dir, "info"), "w") as f:
                        json.dump(info, f)

                    # Create or Update Problem
                    p, created = Problem.objects.update_or_create(
                        source=f"LeetCode {item['leetcode_id']}",
                        defaults={
                            "_id": f"A2Z-{item['leetcode_id']}",
                            "title": item["title"],
                            "description": data["description"],
                            "samples": data["samples"],
                            "test_case_id": test_case_id,
                            "test_case_score": test_case_score,
                            "time_limit": 2000,
                            "memory_limit": 256,
                            "difficulty": Difficulty.MID,
                            "rule_type": ProblemRuleType.ACM,
                            "created_by": creator,
                            "languages": ["C", "C++", "Java", "Python3", "JavaScript", "Golang"],
                            "template": data["templates"],
                        }
                    )
                    
                    # Tags
                    tags = [f"Step: {item['step']}", f"Topic: {item['topic']}", f"Sub-topic: {item['title']}"]
                    for tname in tags:
                        tag, _ = ProblemTag.objects.get_or_create(name=tname)
                        p.tags.add(tag)
                    
                    success_count += 1
            except Exception as e:
                self.stderr.write(f"Error saving {item['title']}: {e}")

        self.stdout.write(self.style.SUCCESS(f"Import complete! Successfully added {success_count} problems."))
