import os
import re
import json
import requests
from django.core.management.base import BaseCommand
from django.utils.timezone import now
from problem.models import Problem, ProblemRuleType
from account.models import User, AdminType
from utils.constants import Difficulty

class Command(BaseCommand):
    help = 'Import LeetCode problems from doocs/leetcode'

    def add_arguments(self, parser):
        parser.add_argument('--start', type=int, default=1, help='Start problem ID')
        parser.add_argument('--end', type=int, default=50, help='End problem ID')

    def handle(self, *args, **options):
        start_id = options['start']
        end_id = options['end']

        creator = User.objects.filter(admin_type=AdminType.SUPER_ADMIN).first()
        if not creator:
            creator = User.objects.first()

        # Group problem IDs by range (e.g., 0000-0099, 0100-0199)
        id_ranges = {}
        for pid in range(start_id, end_id + 1):
            range_start = (pid // 100) * 100
            range_end = range_start + 99
            range_str = f"{range_start:04d}-{range_end:04d}"
            if range_str not in id_ranges:
                id_ranges[range_str] = []
            id_ranges[range_str].append(pid)

        for range_str, pids in id_ranges.items():
            self.stdout.write(f"\nProcessing range {range_str}...")
            
            repo_url = f"https://api.github.com/repos/doocs/leetcode/contents/solution/{range_str}"
            try:
                response = requests.get(repo_url)
                response.raise_for_status()
                folders = response.json()
            except Exception as e:
                self.stderr.write(f"Error fetching directory listing for {range_str}: {e}")
                continue

            # Map ID to folder name
            id_to_folder = {}
            for folder in folders:
                if folder['type'] == 'dir':
                    match = re.match(r"^(\d+)\.", folder['name'])
                    if match:
                        id_to_folder[int(match.group(1))] = folder['name']

            for pid in pids:
                if pid not in id_to_folder:
                    self.stdout.write(self.style.WARNING(f"Problem {pid} not found in folder mapping. Skipping."))
                    continue

                folder_name = id_to_folder[pid]
                readme_url = f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md"
                
                self.stdout.write(f"Importing LeetCode-{pid}: {folder_name}...")
                
                try:
                    resp = requests.get(readme_url)
                    resp.raise_for_status()
                    content = resp.text
                except Exception as e:
                    self.stdout.write(self.style.ERROR(f"Failed to fetch {readme_url}: {e}"))
                    continue

                # Parse Metadata from frontmatter
                difficulty_str = "Easy"
                tags = []
                title = folder_name.split('.', 1)[1] if '.' in folder_name else folder_name
                
                frontmatter_match = re.search(r"^---\n(.*?)\n---", content, re.DOTALL)
                if frontmatter_match:
                    fm_text = frontmatter_match.group(1)
                    diff_match = re.search(r"difficulty:\s*(\w+)", fm_text)
                    if diff_match:
                        difficulty_str = diff_match.group(1)
                    
                    tags_match = re.search(r"tags:\n(.*?)\n--", fm_text, re.DOTALL)
                    if tags_match:
                        tags = [t.strip('- ').strip() for t in tags_match.group(1).split('\n') if t.strip()]

                # Parse Description
                # Extract content between <!-- description:start --> and <!-- description:end -->
                desc_match = re.search(r"<!-- description:start -->(.*?)<!-- description:end -->", content, re.DOTALL)
                if desc_match:
                    description_html = desc_match.group(1).strip()
                else:
                    # Fallback to older format or use regex
                    description_html = "No description found."

                # Parse Constraints
                constraints_html = ""
                constraints_match = re.search(r"<p><strong>Constraints:</strong></p>(.*?)($|<!--|###)", description_html, re.DOTALL | re.IGNORECASE)
                if constraints_match:
                    constraints_html = constraints_match.group(1).strip()
                    # Remove constraints from description
                    description_html = description_html.replace(constraints_match.group(0), "").strip()
                elif "<ul>" in description_html and "length" in description_html:
                    # Fallback for some formats
                    match = re.search(r"<ul>.*?length.*?</ul>", description_html, re.DOTALL)
                    if match:
                        constraints_html = match.group(0)
                        description_html = description_html.replace(match.group(0), "").strip()

                # Extract Samples
                samples = []
                # doocs uses <p><strong class="example">Example X:</strong></p> <pre> ... </pre>
                # Or simplified markdown
                example_blocks = re.findall(r"(?:Example \d+:|<strong>Example \d+:</strong>).*?<pre>(.*?)</pre>", content, re.DOTALL | re.IGNORECASE)
                for block in example_blocks:
                    # Parse Input: ... Output: ...
                    block_stripped = re.sub('<[^<]+?>', '', block).strip()
                    input_match = re.search(r"Input:\s*(.*?)(?=\nOutput:|$)", block_stripped, re.S)
                    output_match = re.search(r"Output:\s*(.*?)(?=\nExplanation:|(?:\n)*\n|$)", block_stripped, re.S)
                    if input_match and output_match:
                        samples.append({
                            "input": input_match.group(1).strip(),
                            "output": output_match.group(1).strip()
                        })

                # Create Problem
                display_id = f"LC-{pid}"
                difficulty = Difficulty.LOW if difficulty_str == "Easy" else (Difficulty.MID if difficulty_str == "Medium" else Difficulty.HIGH)
                
                # Remove samples from description HTML to avoid "double display" and formatting issues
                # We want them in the dedicated samples field
                description_html = re.sub(r"<p><strong class=\"example\">Example.*?<\/pre>", "", description_html, flags=re.DOTALL | re.IGNORECASE)

                # Generate default test case info
                test_case_id = f"leetcode_{pid}_test_cases"
                test_case_score = [{"score": 100 // len(samples) if samples else 100, "input_name": f"{i+1}.in", "output_name": f"{i+1}.out"} for i in range(len(samples))] if samples else []
                
                # Create test case files on filesystem
                test_case_dir = f"/app/data/test_case/{test_case_id}"
                os.makedirs(test_case_dir, exist_ok=True)
                for i, sample in enumerate(samples):
                    with open(os.path.join(test_case_dir, f"{i+1}.in"), "w") as f:
                        f.write(sample["input"])
                    with open(os.path.join(test_case_dir, f"{i+1}.out"), "w") as f:
                        f.write(sample["output"])
                
                # Create info file for the judge
                info = {
                    "test_case_number": len(samples),
                    "test_cases": {str(i+1): {"stripped_output_md5": "", "input_size": len(sample["input"]), "output_size": len(sample["output"]), "input_name": f"{i+1}.in", "output_name": f"{i+1}.out"} for i, sample in enumerate(samples)}
                }
                with open(os.path.join(test_case_dir, "info"), "w") as f:
                    json.dump(info, f)

                problem_obj, created = Problem.objects.update_or_create(
                    _id=display_id,
                    defaults={
                        "title": title,
                        "description": description_html,
                        "input_description": "",
                        "output_description": "",
                        "constraints": constraints_html,
                        "samples": samples,
                        "difficulty": difficulty,
                        "created_by": creator,
                        "visible": True,
                        "languages": ["C", "C++", "Java", "Python3", "Go", "JavaScript"],
                        "template": {}, 
                        "time_limit": 2000,
                        "memory_limit": 256,
                        "rule_type": ProblemRuleType.ACM,
                        "test_case_id": test_case_id,
                        "test_case_score": test_case_score,
                    }
                )

                self.stdout.write(self.style.SUCCESS(f"Successfully {'created' if created else 'updated'} {display_id}"))
