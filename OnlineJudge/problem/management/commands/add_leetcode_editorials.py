import os
import re
import json
import requests
import time
from django.core.management.base import BaseCommand
from problem.models import Problem

class Command(BaseCommand):
    help = 'Automatically add multi-language editorials for LeetCode problems from doocs/leetcode'

    def add_arguments(self, parser):
        parser.add_argument('--limit', type=int, help='Limit number of problems to process')
        parser.add_argument('--id', type=int, help='Process a specific LeetCode ID')
        parser.add_argument('--force', action='store_true', help='Overwrite existing editorials')

    def handle(self, *args, **options):
        limit = options.get('limit')
        target_id = options.get('id')
        force = options.get('force')

        query = Problem.objects.filter(source__startswith='LeetCode ')
        if target_id:
            query = query.filter(source=f'LeetCode {target_id}')
        
        if not force:
            query = query.filter(editorial__isnull=True) | query.filter(editorial='')

        problems = query.order_by('id')
        if limit:
            problems = problems[:limit]

        total = problems.count()
        self.stdout.write(f"Found {total} problems to process.")

        # Load folder cache
        local_cache = {}
        cache_paths = [
            os.path.join(os.getcwd(), 'leetcode_folders.json'),
            os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'leetcode_folders.json')
        ]
        for cp in cache_paths:
            if os.path.exists(cp):
                try:
                    with open(cp, 'r') as f:
                        local_cache = json.load(f)
                    self.stdout.write(self.style.SUCCESS(f"Loaded folder cache from {cp}"))
                    break
                except Exception:
                    continue

        success = 0
        failed = 0
        skipped = 0

        languages = {
            'Java': r'```java\n(.*?)\n```',
            'C++': r'```cpp\n(.*?)\n```',
            'Python': r'```python\n(.*?)\n```',
            'Go': r'```go\n(.*?)\n```',
            'TypeScript': r'```ts\n(.*?)\n```',
            'Rust': r'```rust\n(.*?)\n```',
            'JavaScript': r'```js\n(.*?)\n```',
        }

        for i, p in enumerate(problems):
            pid_str = p.source.replace("LeetCode ", "").strip()
            if not pid_str.isdigit():
                skipped += 1
                continue
            
            pid = int(pid_str)
            folder_name = local_cache.get(pid_str) or local_cache.get(str(pid))
            
            if not folder_name:
                range_start = (pid // 100) * 100
                range_str = f"{range_start:04d}-{range_start+99:04d}"
                repo_url = f"https://api.github.com/repos/doocs/leetcode/contents/solution/{range_str}"
                try:
                    resp = requests.get(repo_url, timeout=10)
                    if resp.status_code == 200:
                        folders = resp.json()
                        for f in folders:
                            if f['name'].startswith(f"{pid:04d}.") or f['name'].startswith(f"{pid}."):
                                folder_name = f['name']
                                break
                    time.sleep(0.5)
                except Exception:
                    pass

            if not folder_name:
                self.stdout.write(self.style.WARNING(f"[{i+1}/{total}] No folder found for LC-{pid}"))
                skipped += 1
                continue

            range_start = (pid // 100) * 100
            range_str = f"{range_start:04d}-{range_start+99:04d}"
            
            urls = [
                f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README_EN.md",
                f"https://raw.githubusercontent.com/doocs/leetcode/main/solution/{range_str}/{folder_name.replace(' ', '%20')}/README.md"
            ]

            content = None
            for url in urls:
                try:
                    resp = requests.get(url, timeout=10)
                    if resp.status_code == 200:
                        content = resp.text
                        break
                except Exception:
                    continue
            
            if content:
                editorial_html = '<div class="leetcode-editorials">\n'
                found_any = False
                
                for lang_name, pattern in languages.items():
                    match = re.search(pattern, content, re.DOTALL | re.IGNORECASE)
                    if match:
                        code = match.group(1).strip()
                        lang_class = lang_name.lower().replace('++', 'cpp').replace('typescript', 'typescript').replace('javascript', 'javascript')
                        editorial_html += f'  <div class="editorial-section" data-language="{lang_name}">\n'
                        editorial_html += f'    <h4>{lang_name} Solution</h4>\n'
                        editorial_html += f'    <pre class="language-{lang_class}"><code>{code}</code></pre>\n'
                        editorial_html += f'  </div>\n'
                        found_any = True
                
                editorial_html += '</div>'
                
                if found_any:
                    p.editorial = editorial_html
                    p.save()
                    success += 1
                    self.stdout.write(self.style.SUCCESS(f"[{i+1}/{total}] Updated LC-{pid} with multi-language solutions"))
                else:
                    self.stdout.write(self.style.WARNING(f"[{i+1}/{total}] No code blocks found for LC-{pid}"))
                    failed += 1
            else:
                self.stdout.write(self.style.WARNING(f"[{i+1}/{total}] No README found for LC-{pid}"))
                failed += 1
            
            time.sleep(0.2)

        self.stdout.write(self.style.SUCCESS(f"\nTask Complete!"))
        self.stdout.write(f"Updated: {success}")
        self.stdout.write(f"Failed: {failed}")
        self.stdout.write(f"Skipped: {skipped}")
