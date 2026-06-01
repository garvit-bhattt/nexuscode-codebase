import csv
import os
import hashlib
import json
import re

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import connection, transaction

from problem.models import Problem, ProblemTag, ProblemRuleType, ProblemType
from account.models import User
from utils.constants import Difficulty
from utils.shortcuts import rand_str


def _unescape_sql(raw):
    """Convert literal \\n from CSV into real newlines and clean up."""
    return raw.replace("\\n", "\n").replace("\\r", "\r").strip()


def _run_sqlite_test(setup_sql, solution_sql):
    """
    Execute setup DDL/DML + user query in an in-memory SQLite database.
    Returns JSON string of the result rows, or None on failure.
    """
    import sqlite3

    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        # Execute setup (CREATE TABLE + INSERTs)
        # SQLite doesn't support ENUM — rewrite to TEXT
        setup_clean = re.sub(r"ENUM\s*\([^)]*\)", "TEXT", setup_sql, flags=re.IGNORECASE)
        # Remove TRUNCATE (not supported in SQLite)
        setup_clean = re.sub(r"TRUNCATE\s+TABLE\s+\w+\s*;?", "", setup_clean, flags=re.IGNORECASE)
        cursor.executescript(setup_clean)

        # Execute user query
        solution_clean = solution_sql.strip().rstrip(";").strip()
        cursor.execute(solution_clean)
        rows = cursor.fetchall()
        result = [dict(row) for row in rows]
        return json.dumps(result)
    except Exception as e:
        return None
    finally:
        conn.close()


class Command(BaseCommand):
    help = "Bulk import SQL problems from a scraped CSV file"

    def add_arguments(self, parser):
        parser.add_argument("csv_file", type=str, help="Path to the CSV file containing SQL problems")
        parser.add_argument("--creator", type=str, default="root", help="Username of the problem creator")
        parser.add_argument("--visible", action="store_true", default=True, help="Make problems visible")
        parser.add_argument("--force", action="store_true", default=False, help="Delete existing SQL problems before import")

    def handle(self, *args, **options):
        csv_file = options["csv_file"]
        visible = options["visible"]
        creator_name = options["creator"]
        force = options["force"]

        if not os.path.exists(csv_file):
            self.stderr.write(self.style.ERROR(f"File not found: {csv_file}"))
            return

        try:
            creator = User.objects.get(username=creator_name)
        except User.DoesNotExist:
            creator = User.objects.filter(admin_type="Super Admin").first()
            if not creator:
                self.stderr.write(self.style.ERROR("No admin user found to attribute problems to."))
                return

        # Optionally wipe existing SQL problems
        if force:
            deleted_count, _ = Problem.objects.filter(problem_type=ProblemType.sql).delete()
            self.stdout.write(self.style.WARNING(f"Deleted {deleted_count} existing SQL problems."))

        # Fetch or create SQL Tag
        sql_tag, _ = ProblemTag.objects.get_or_create(name="Databases")

        created = 0
        errors = 0

        with open(csv_file, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)

            for i, row in enumerate(reader):
                display_id = f"SQL-{i+1:03d}"
                title = row.get("Title", f"SQL Problem {i}")
                description = row.get("Description", "")

                # Skip if already exists (unless --force was used)
                if Problem.objects.filter(_id=display_id, contest__isnull=True).exists():
                    self.stdout.write(f"[{i+1}] Skipping {display_id} - already exists")
                    continue

                # Difficulty Mapping
                diff_str = row.get("Difficulty", "Medium").upper()
                difficulty = Difficulty.MID
                if diff_str == "EASY":
                    difficulty = Difficulty.LOW
                elif diff_str == "HARD":
                    difficulty = Difficulty.HIGH

                try:
                    with transaction.atomic():
                        # Create test case directory
                        test_case_id = rand_str()
                        test_case_dir = os.path.join(settings.TEST_CASE_DIR, test_case_id)
                        os.makedirs(test_case_dir, exist_ok=True)

                        # Get the raw SQL setup from CSV and unescape
                        raw_setup = row.get("Backend_Test_Input", "")
                        setup_sql = _unescape_sql(raw_setup)

                        # Write 1.in — the setup SQL with real newlines
                        input_data = setup_sql
                        with open(os.path.join(test_case_dir, "1.in"), "w", encoding="utf-8") as tc_in:
                            tc_in.write(input_data)

                        # Attempt to generate expected output by running the starter code
                        starter_code = row.get("Starter_Code", "").strip()
                        expected_json = None
                        if starter_code and setup_sql:
                            expected_json = _run_sqlite_test(setup_sql, starter_code)

                        # Fallback to Backend_Test_Output from CSV
                        if not expected_json:
                            raw_output = row.get("Backend_Test_Output", "[]")
                            # Remove wrapping quotes if present
                            if raw_output.startswith("'") and raw_output.endswith("'"):
                                raw_output = raw_output[1:-1]
                            expected_json = raw_output if raw_output else "[]"

                        # Write 1.out — the expected JSON output
                        output_data = expected_json
                        with open(os.path.join(test_case_dir, "1.out"), "w", encoding="utf-8") as tc_out:
                            tc_out.write(output_data)

                        # Build test case metadata
                        output_bytes = output_data.encode("utf-8")
                        input_bytes = input_data.encode("utf-8")

                        test_case_score = [{
                            "input_name": "1.in",
                            "output_name": "1.out",
                            "score": 100
                        }]

                        info = {
                            "spj": False,
                            "test_cases": {
                                "1": {
                                    "input_name": "1.in",
                                    "output_name": "1.out",
                                    "input_size": len(input_bytes),
                                    "output_size": len(output_bytes),
                                    "output_md5": hashlib.md5(output_bytes).hexdigest(),
                                    "stripped_output_md5": hashlib.md5(output_bytes.rstrip()).hexdigest(),
                                }
                            }
                        }

                        with open(os.path.join(test_case_dir, "info"), "w") as info_file:
                            json.dump(info, info_file, indent=2)

                        # Create Problem Object
                        problem_obj = Problem.objects.create(
                            _id=display_id,
                            title=title,
                            description=description,
                            problem_type=ProblemType.sql,
                            languages=["SQL"],
                            template={"SQL": starter_code},
                            test_case_id=test_case_id,
                            test_case_score=test_case_score,
                            time_limit=int(row.get("Time_Limit", 5000)),
                            memory_limit=int(row.get("Memory_Limit", 256)),
                            difficulty=difficulty,
                            rule_type=ProblemRuleType.ACM,
                            visible=visible,
                            created_by=creator,
                            samples=[]
                        )

                        problem_obj.tags.add(sql_tag)
                        created += 1
                        self.stdout.write(self.style.SUCCESS(
                            f"[{i+1}] Created: {display_id} - {title} (output: {len(output_data)} bytes)"
                        ))

                except Exception as e:
                    errors += 1
                    self.stderr.write(self.style.ERROR(f"[{i+1}] Failed to create {title}: {e}"))

        self.stdout.write(f"\nImport Complete! Created: {created}, Errors: {errors}")
