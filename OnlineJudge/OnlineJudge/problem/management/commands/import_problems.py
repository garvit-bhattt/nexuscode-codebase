"""
Django management command to bulk-import problems from a JSON file.

Usage:
    python manage.py import_problems /path/to/problems.json
    python manage.py import_problems problems.json --dry-run
    python manage.py import_problems problems.json --visible
"""

import json
import os
import hashlib

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import connection, transaction

from problem.models import Problem, ProblemTag, ProblemRuleType
from account.models import User
from utils.constants import Difficulty
from utils.shortcuts import rand_str


class Command(BaseCommand):
    help = "Bulk import problems from a scraped JSON file (e.g., from DMOJ scraper)"

    def add_arguments(self, parser):
        parser.add_argument("json_file", type=str, help="Path to the JSON file containing problems")
        parser.add_argument("--dry-run", action="store_true", help="Preview without creating records")
        parser.add_argument("--visible", action="store_true", default=True,
                            help="Make problems visible (default: True)")
        parser.add_argument("--creator", type=str, default="root",
                            help="Username of the problem creator (default: root)")
        parser.add_argument("--skip-existing", action="store_true", default=True,
                            help="Skip problems with existing display_id (default: True)")

    def handle(self, *args, **options):
        json_file = options["json_file"]
        dry_run = options["dry_run"]
        visible = options["visible"]
        creator_name = options["creator"]
        skip_existing = options["skip_existing"]

        if not os.path.exists(json_file):
            self.stderr.write(self.style.ERROR(f"File not found: {json_file}"))
            return

        with open(json_file, "r", encoding="utf-8") as f:
            problems = json.load(f)

        self.stdout.write(f"\n{'=' * 60}")
        self.stdout.write(f"  Bulk Problem Importer - NexusCode")
        self.stdout.write(f"{'=' * 60}")
        self.stdout.write(f"  File:      {json_file}")
        self.stdout.write(f"  Problems:  {len(problems)}")
        self.stdout.write(f"  Visible:   {visible}")
        self.stdout.write(f"  Creator:   {creator_name}")
        self.stdout.write(f"  Dry Run:   {dry_run}")
        self.stdout.write(f"{'=' * 60}\n")

        if dry_run:
            self._dry_run(problems)
            return

        try:
            creator = User.objects.get(username=creator_name)
        except User.DoesNotExist:
            creator = User.objects.filter(admin_type="Super Admin").first()
            if not creator:
                creator = User.objects.first()
            if not creator:
                self.stderr.write(self.style.ERROR("No user found. Create an admin user first."))
                return
            self.stdout.write(f"  Using creator: {creator.username}")

        # Reset PostgreSQL sequence to avoid primary key conflicts
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT setval('problem_id_seq', COALESCE((SELECT MAX(id) FROM problem), 0) + 1, false)"
            )
        self.stdout.write("  Auto-increment sequence reset.\n")

        created = 0
        skipped = 0
        errors = 0

        for i, p in enumerate(problems):
            display_id = p.get("display_id", f"NC-{i+1:04d}")
            title = p.get("title", "Untitled")

            if skip_existing and Problem.objects.filter(_id=display_id).exists():
                skipped += 1
                self.stdout.write(f"  [{i+1}/{len(problems)}] SKIP {display_id}: {title}")
                continue

            try:
                with transaction.atomic():
                    difficulty = p.get("difficulty", "Mid")
                    if difficulty not in [Difficulty.LOW, Difficulty.MID, Difficulty.HIGH]:
                        difficulty = Difficulty.MID

                    samples = p.get("samples", [])
                    if not samples:
                        samples = p.get("test_cases", [])

                    # Create test case directory
                    test_case_id = rand_str()
                    test_case_dir = os.path.join(settings.TEST_CASE_DIR, test_case_id)
                    os.makedirs(test_case_dir, exist_ok=True)

                    test_case_score = []
                    for j, sample in enumerate(samples):
                        with open(os.path.join(test_case_dir, f"{j+1}.in"), "w", encoding="utf-8") as f:
                            f.write(sample.get("input", ""))
                        with open(os.path.join(test_case_dir, f"{j+1}.out"), "w", encoding="utf-8") as f:
                            f.write(sample.get("output", ""))
                        test_case_score.append({
                            "input_name": f"{j+1}.in",
                            "output_name": f"{j+1}.out",
                            "score": 100 // max(len(samples), 1),
                        })

                    # Create judge info file
                    info = {"spj": False, "test_cases": {}}
                    for j, sample in enumerate(samples):
                        output_content = sample.get("output", "")
                        input_content = sample.get("input", "")
                        info["test_cases"][str(j+1)] = {
                            "stripped_output_md5": hashlib.md5(output_content.strip().encode("utf-8")).hexdigest(),
                            "input_size": len(input_content.encode("utf-8")),
                            "output_size": len(output_content.encode("utf-8")),
                            "input_name": f"{j+1}.in",
                            "output_name": f"{j+1}.out",
                        }
                    with open(os.path.join(test_case_dir, "info"), "w") as f:
                        json.dump(info, f, indent=2)

                    # Create problem object
                    problem_obj = Problem.objects.create(
                        _id=display_id,
                        title=title,
                        description=p.get("description", "") or "<p>No description available.</p>",
                        input_description=p.get("input_description", "") or "",
                        output_description=p.get("output_description", "") or "",
                        hint=p.get("hint", "") or "",
                        samples=samples,
                        test_case_id=test_case_id,
                        test_case_score=test_case_score,
                        time_limit=p.get("time_limit", 2000),
                        memory_limit=p.get("memory_limit", 256),
                        difficulty=difficulty,
                        rule_type=p.get("rule_type", ProblemRuleType.ACM),
                        source=p.get("source", ""),
                        visible=visible,
                        created_by=creator,
                        languages=p.get("languages", ["C", "C++", "Java", "Python3"]),
                        template={},
                    )

                    for tag_name in p.get("tags", []):
                        tag_obj, _ = ProblemTag.objects.get_or_create(name=tag_name)
                        problem_obj.tags.add(tag_obj)

                    created += 1
                    self.stdout.write(
                        f"  [{i+1}/{len(problems)}] OK {display_id}: {title} "
                        f"({difficulty}, {len(samples)} samples)"
                    )

            except Exception as e:
                errors += 1
                self.stderr.write(self.style.ERROR(f"  [{i+1}/{len(problems)}] FAIL {display_id}: {e}"))

        self.stdout.write(f"\n{'=' * 60}")
        self.stdout.write(self.style.SUCCESS(f"  Import Complete!"))
        self.stdout.write(f"  Created:  {created}")
        self.stdout.write(f"  Skipped:  {skipped}")
        self.stdout.write(f"  Errors:   {errors}")
        self.stdout.write(f"  Total DB: {Problem.objects.count()} problems")
        self.stdout.write(f"{'=' * 60}\n")

    def _dry_run(self, problems):
        diffs = {}
        tags = set()
        for p in problems:
            d = p.get("difficulty", "Mid")
            diffs[d] = diffs.get(d, 0) + 1
            for t in p.get("tags", []):
                tags.add(t)

        self.stdout.write(f"  [DRY RUN] Would import {len(problems)} problems:")
        for d, c in sorted(diffs.items()):
            self.stdout.write(f"    {d}: {c}")
        self.stdout.write(f"  Tags: {', '.join(sorted(tags))}")
        self.stdout.write(f"  Total test cases: {sum(len(p.get('samples', [])) for p in problems)}")

        self.stdout.write(f"\n  First 5 problems:")
        for p in problems[:5]:
            self.stdout.write(
                f"    {p['display_id']}: {p['title']} ({p['difficulty']}, "
                f"{len(p.get('samples', []))} samples)"
            )
