import os
import requests
import re
from django.core.management.base import BaseCommand
from problem.models import Problem
from problem.utils import parse_problem_template
from account.models import User
from submission.models import Submission
from judge.dispatcher import JudgeDispatcher
from options.options import SysOptions

class Command(BaseCommand):
    help = 'Verify imported LeetCode problems by submitting correct solutions'

    def add_arguments(self, parser):
        parser.add_argument('--start', type=int, default=1, help='Start problem ID')
        parser.add_argument('--end', type=int, default=371, help='End problem ID')
        parser.add_argument('--engine', type=str, default='INTERNAL', help='Judge engine (INTERNAL or JUDGE0)')
        parser.add_argument('--lang', type=str, default=None, help='Filter by language (e.g. C++ or Python3)')

    def handle(self, *args, **options):
        import time
        from django.conf import settings
        
        start_id = options['start']
        end_id = options['end']
        engine = options['engine']
        target_lang = options['lang']
        
        # Override settings for this run
        settings.JUDGE_ENGINE = engine
        self.stdout.write(f"Using Judge Engine: {engine}")
        if target_lang:
            self.stdout.write(f"Filtering by Language: {target_lang}")

        creator = User.objects.filter(username="root").first()
        if not creator:
            creator = User.objects.first()

        id_ranges = {}
        for pid in range(start_id, end_id + 1):
            range_start = (pid // 100) * 100
            range_end = range_start + 99
            range_str = f"{range_start:04d}-{range_end:04d}"
            if range_str not in id_ranges:
                id_ranges[range_str] = []
            id_ranges[range_str].append(pid)

        failures = []
        for range_str, pids in id_ranges.items():
            self.stdout.write(f"\nProcessing range {range_str}...")
            
            repo_url = f"https://github.com/doocs/leetcode/tree/main/solution/{range_str}"
            id_to_folder = {}
            try:
                response = requests.get(repo_url)
                response.raise_for_status()
                html_text = response.text
                folder_names = re.findall(r'"name":"(\d{4}\.[^"]+)"', html_text)
                for fname in folder_names:
                    match = re.match(r"^(\d+)\.", fname)
                    if match:
                        id_to_folder[int(match.group(1))] = fname
            except Exception as e:
                self.stderr.write(f"Error fetching directory listing for {range_str}: {e}")
                continue

            for pid in pids:
                if pid not in id_to_folder:
                    continue

                folder_name = id_to_folder[pid]
                readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md"
                
                try:
                    resp = requests.get(readme_url)
                    resp.raise_for_status()
                    content = resp.text
                except Exception as e:
                    self.stderr.write(f"Failed to fetch README for LC-{pid}")
                    continue

                # Extract and verify solutions for multiple languages
                langs_to_test = [
                    ("C++", r"```cpp\n(.*?)```"),
                    ("Python3", r"```python\n(.*?)```")
                ]
                
                try:
                    problem = Problem.objects.get(_id=f"LC-{pid}")
                except Problem.DoesNotExist:
                    self.stdout.write(f"Problem LC-{pid} does not exist in DB.")
                    continue
                
                for lang_name, regex in langs_to_test:
                    if target_lang and lang_name != target_lang:
                        continue
                        
                    match = re.search(regex, content, re.DOTALL)
                    if not match:
                        self.stdout.write(f"No {lang_name} solution found for LC-{pid}, skipping.")
                        continue
                    
                    solution_code = match.group(1).strip()
                    
                    if lang_name == "C++":
                        # .contains() patch (C++20 -> C++17)
                        solution_code = re.sub(r'(\w+)\.contains\s*\(\s*(.*?)\s*\)', r'(\1.find(\2) != \1.end())', solution_code)

                        # Scrub redundant definitions that conflict with our wrapper
                        scrub_patterns = [
                            r'namespace\s+ranges\s*=\s*std::ranges\s*;',
                            r'using\s+namespace\s+std\s*;',
                            r'struct\s+ListNode\s*\{[\s\S]+?\}\s*;',
                            r'struct\s+TreeNode\s*\{[\s\S]+?\}\s*;',
                            r'int\s+main\s*\(\s*\)\s*\{[\s\S]+?\}'
                        ]
                        for pattern in scrub_patterns:
                            solution_code = re.sub(pattern, "", solution_code, flags=re.MULTILINE)
                        orig = solution_code
                        if m_y := re.search(r'this auto&&', solution_code):
                            # find all y_combinator candidates
                            # Refined regex: args shouldn't swallow ')'
                            y_regex = r'auto\s+(\w+)\s*=\s*\[(.*?)\]\s*\(\s*this\s+auto&&\s+\1([^)]*)\)\s*(->\s*[\w<>:\s*]+)?\s*\{'
                            while True:
                                m = re.search(y_regex, solution_code, flags=re.DOTALL)
                                if not m: break
                                start_idx = m.end() - 1
                                depth = 0
                                end_idx = -1
                                for i in range(start_idx, len(solution_code)):
                                    if solution_code[i] == '{': depth += 1
                                    elif solution_code[i] == '}':
                                        depth -= 1
                                        if depth == 0:
                                            end_idx = i
                                            break
                                if end_idx == -1: break # shouldn't happen
                                
                                name, capture, args, ret = m.groups()
                                body = solution_code[start_idx + 1:end_idx].strip()
                                # Handle semicolon if present
                                semicolon_pos = -1
                                for j in range(end_idx + 1, len(solution_code)):
                                    if solution_code[j] == ';': 
                                        semicolon_pos = j
                                        break
                                    if not solution_code[j].isspace(): break
                                
                                final_end = semicolon_pos if semicolon_pos != -1 else end_idx
                                replacement = f'auto {name} = make_y_combinator([{capture}](auto& {name}{args}){ret or ""} {{{body}}});'
                                solution_code = solution_code[:m.start()] + replacement + solution_code[final_end + 1:]
                            
                            # VLA patch
                            type_regex = r'(?:unsigned\s+)?(?:int|long|long\s+long|double|float|char|bool|uint64_t|int64_t|ListNode\*|TreeNode\*)'
                            vla_3d_regex = rf'({type_regex})\s+(\w+)\s*\[([^\]]+)\]\s*\[([^\]]+)\]\s*\[([^\]]+)\]\s*;'
                            vla_3d_replacement = r'vector<vector<vector<\1>>> \2(\3, vector<vector<\1>>(\4, vector<\1>(\5)));'
                            solution_code = re.sub(vla_3d_regex, vla_3d_replacement, solution_code)
                            vla_2d_regex = rf'({type_regex})\s+(\w+)\s*\[([^\]]+)\]\s*\[([^\]]+)\]\s*;'
                            vla_2d_replacement = r'vector<vector<\1>> \2(\3, vector<\1>(\4));'
                            solution_code = re.sub(vla_2d_regex, vla_2d_replacement, solution_code)
                            vla_1d_regex = rf'({type_regex})\s+(\w+)\s*\[([^\[\]]+)\]\s*;'
                            vla_1d_replacement = r'vector<\1> \2(\3);'
                            solution_code = re.sub(vla_1d_regex, vla_1d_replacement, solution_code)
                            
                            # VLA pointer arithmetic deref patch
                            vla_deref_regex = r'\*\s*(max_element|min_element)\s*\(\s*(\w+)\s*,\s*\2\s*\+\s*([^,)]+)'
                            solution_code = re.sub(vla_deref_regex, r'*\1(\2.begin(), \2.begin() + \3)', solution_code)

                            # memset patch (uses _vla_fill from template)
                            memset_regex = r'memset\s*\(\s*(\w+)\s*,\s*([^,]+)\s*,\s*sizeof\s*\(*\1\)*\s*\)\s*;'
                            def _verify_replace_memset(m):
                                var, val = m.group(1), m.group(2).strip()
                                return f'(void)0;' if val == '0' else f'_vla_fill({var}, {val});'
                            solution_code = re.sub(memset_regex, _verify_replace_memset, solution_code)
                            
                            # stdlib function pointer arithmetic (improved for iota/accumulate)
                            for fn in ['max_element', 'min_element', 'sort', 'fill', 'accumulate', 'reverse', 'iota']:
                                vla_ptr_regex = r'(' + fn + r'\s*\(\s*)(\w+)\s*,\s*\2\s*\+\s*([^,)]+)'
                                solution_code = re.sub(vla_ptr_regex, r'\1\2.begin(), \2.begin() + \3', solution_code)

                            if solution_code != orig:
                                self.stdout.write(f"Patched C++ features in LC-{pid} for compatibility.")

                            # priority_queue lambda patch (C++17) - Use robust regex for type and comparator
                            pq_regex = r'priority_queue<([^,>]+),\s*vector<[^,>]+>,\s*decltype\((\w+)\)>\s+(\w+)\s*;'
                            pq_replacement = r'priority_queue<\1, vector<\1>, decltype(\2)> \3(\2);'
                            solution_code = re.sub(pq_regex, pq_replacement, solution_code)

                            if solution_code != orig:
                                self.stdout.write(f"Patched C++ features in LC-{pid} for compatibility.")

                    if not problem.template or lang_name not in problem.template:
                        self.stdout.write(f"No {lang_name} template for LC-{pid}")
                        continue
                    
                    # Store only the core solution code. The dispatcher will wrap it with the template.
                    full_code = solution_code # No longer wrapping here to avoid double-wrapping in dispatcher
                        
                    submission = Submission.objects.create(
                        user_id=creator.id,
                        username=creator.username,
                        language=lang_name,
                        code=full_code,
                        problem_id=problem.id,
                        ip="127.0.0.1"
                    )
                    
                    self.stdout.write(f"Submitting LC-{pid} [{lang_name}] (Submission ID: {submission.id}). Queueing judge with {engine}...")
                    dispatcher = JudgeDispatcher(submission.id, problem.id)
                    dispatcher.judge()
                    
                    # Poll for final status (max 60 seconds)
                    status = None
                    for _ in range(30):
                        submission.refresh_from_db()
                        status = submission.result
                        if status not in [6, 7]: # PENDING (6) or JUDGING (7)
                            break
                        time.sleep(2)
                    
                    if status == 0:
                        self.stdout.write(self.style.SUCCESS(f"LC-{pid} [{lang_name}] Verified: Accepted!"))
                    else:
                        err_info = submission.statistic_info.get("err_info", "")
                        self.stdout.write(self.style.ERROR(f"LC-{pid} [{lang_name}] Failed: Status code {status}"))
                        if err_info:
                            self.stdout.write(self.style.WARNING(f"Error Info: {err_info[:500]}..."))
                        failures.append(f"LC-{pid} [{lang_name}] (Status: {status})")

        if failures:
            self.stdout.write(self.style.ERROR("\nValidation Summary: FAILURES"))
            for fail in failures:
                self.stdout.write(self.style.ERROR(f"  - {fail}"))
        else:
            self.stdout.write(self.style.SUCCESS("\nValidation Summary: ALL PASSED!"))
