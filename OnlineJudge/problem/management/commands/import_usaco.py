import os
import json
import zipfile
import requests
from bs4 import BeautifulSoup
from django.core.management.base import BaseCommand
from django.db import transaction, connection
from problem.models import Problem, ProblemTag
from utils.constants import Difficulty
from django.conf import settings
from account.models import User, AdminType
import hashlib

class Command(BaseCommand):
    help = 'Import a single USACO problem from its CPID and a test case ZIP file'

    def add_arguments(self, parser):
        parser.add_argument('cpid', type=int, help='USACO CPID (e.g., 1353)')
        parser.add_argument('zip_path', type=str, help='Path to test case zip file')
        parser.add_argument('--display-id', type=str, default=None, help='Custom display ID (e.g. NC-1000)')
        parser.add_argument('--difficulty', type=str, default='Mid', help='Low, Mid, or High')

    def handle(self, *args, **options):
        cpid = options['cpid']
        zip_path = options['zip_path']
        difficulty_str = options['difficulty']
        
        # 1. Fetch Problem Page
        url = f"https://usaco.org/index.php?page=viewproblem2&cpid={cpid}"
        self.stdout.write(f"Fetching problem page: {url}")
        resp = requests.get(url)
        if resp.status_code != 200:
            self.stderr.write(f"Failed to fetch problem page (status: {resp.status_code})")
            return

        soup = BeautifulSoup(resp.content, 'html.parser')
        
        # 2. Extract Title
        # Title is usually in the second h2
        h2s = soup.find_all('h2')
        title = "USACO Problem"
        if len(h2s) >= 2:
            title = h2s[1].get_text().replace("Problem 1. ", "").replace("Problem 2. ", "").replace("Problem 3. ", "").strip()
        
        # 3. Extract Description
        prob_text_div = soup.find('div', class_='problem-text')
        if not prob_text_div:
            self.stderr.write("Could not find problem-text div")
            return

        # Extract sections
        # USACO structure: description text, then a div.prob-in-spec, then div.prob-out-spec, then Samples
        description = ""
        input_description = ""
        output_description = ""
        hint = ""
        samples = []

        in_spec = prob_text_div.find('div', class_='prob-in-spec')
        if in_spec:
            input_description = str(in_spec)
        
        out_spec = prob_text_div.find('div', class_='prob-out-spec')
        if out_spec:
            output_description = str(out_spec)

        # Get main description (everything before in_spec)
        main_desc_parts = []
        for child in prob_text_div.children:
            if child == in_spec:
                break
            if hasattr(child, 'get_text'):
                main_desc_parts.append(str(child))
        description = "".join(main_desc_parts).strip()

        # Samples
        in_pres = prob_text_div.find_all('pre', class_='in')
        out_pres = prob_text_div.find_all('pre', class_='out')
        for i in range(min(len(in_pres), len(out_pres))):
            samples.append({
                "input": in_pres[i].get_text().strip(),
                "output": out_pres[i].get_text().strip()
            })

        # 4. Handle Test Cases from ZIP
        if not os.path.exists(zip_path):
            self.stderr.write(f"Zip file not found: {zip_path}")
            return

        import_id = options['display_id']
        if not import_id:
            # Generate one if not provided
            import_id = f"USACO-{cpid}"

        # 5. Database Transaction
        try:
            with transaction.atomic():
                # Get creator
                creator = User.objects.filter(admin_type=AdminType.SUPER_ADMIN).first()
                if not creator:
                    creator = User.objects.first()
                
                # Check if exists
                problem = Problem.objects.filter(_id=import_id).first()
                if problem:
                    self.stdout.write(f"Problem {import_id} already exists. Updating...")
                else:
                    problem = Problem(_id=import_id)

                problem.title = title
                problem.description = description
                problem.input_description = input_description
                problem.output_description = output_description
                problem.hint = hint
                problem.samples = samples
                problem.difficulty = difficulty_str
                problem.source = f"USACO CPID {cpid}"
                problem.created_by = creator
                problem.visible = True
                problem.rule_type = "ACM"
                problem.languages = ["C", "C++", "Java", "Python3"]
                problem.template = {}
                problem.io_mode = {"input": "input.txt", "output": "output.txt", "io_mode": "Standard IO"}
                problem.time_limit = 2000
                problem.memory_limit = 256
                
                # Test Case Directory
                test_case_id = hashlib.md5(import_id.encode()).hexdigest()
                test_case_dir = os.path.join(settings.TEST_CASE_DIR, test_case_id)
                os.makedirs(test_case_dir, exist_ok=True)
                
                # Process ZIP
                test_case_info = {"test_cases": {}}
                with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                    # Get list of .in files
                    in_files = [f for f in zip_ref.namelist() if f.endswith('.in')]
                    count = 1
                    for in_file in sorted(in_files):
                        out_file = in_file.replace('.in', '.out')
                        if out_file in zip_ref.namelist():
                            in_content = zip_ref.read(in_file)
                            out_content = zip_ref.read(out_file)
                            
                            in_filename = f"{count}.in"
                            out_filename = f"{count}.out"
                            
                            with open(os.path.join(test_case_dir, in_filename), "wb") as f:
                                f.write(in_content)
                            with open(os.path.join(test_case_dir, out_filename), "wb") as f:
                                f.write(out_content)
                            
                            test_case_info["test_cases"][str(count)] = {
                                "input_name": in_filename,
                                "input_size": len(in_content),
                                "output_name": out_filename,
                                "output_size": len(out_content),
                                "stripped_output_md5": hashlib.md5(out_content.strip()).hexdigest()
                            }
                            count += 1
                
                # Save info.json for judge
                with open(os.path.join(test_case_dir, "info"), "w") as f:
                    json.dump(test_case_info, f)
                
                problem.test_case_id = test_case_id
                problem.test_case_score = [] # Optional for ACM
                
                # Handle problem table/sequence resets if needed
                if not problem.pk:
                    # Reset sequence for Problem ID
                    with connection.cursor() as cursor:
                        cursor.execute(
                            "SELECT setval('problem_id_seq', COALESCE((SELECT MAX(id) FROM problem), 0) + 1, false)"
                        )
                
                problem.save()
                
                # Tags
                tag, _ = ProblemTag.objects.get_or_create(name="USACO")
                problem.tags.add(tag)
                tag_dsa, _ = ProblemTag.objects.get_or_create(name="DSA")
                problem.tags.add(tag_dsa)

            self.stdout.write(self.style.SUCCESS(f"Successfully imported {title} as {import_id}"))

        except Exception as e:
            self.stderr.write(f"Error during import: {e}")
            import traceback
            traceback.print_exc()
