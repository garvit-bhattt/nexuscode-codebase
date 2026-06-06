import os
import sys
import django
from django.utils.timezone import now, timedelta

# Set up Django environment
sys.path.append("/app")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from account.models import User
from contest.models import Contest
from problem.models import Problem, ProblemTag, ProblemType

def create_demo_contests():
    # 1. Fetch root user as creator
    try:
        creator = User.objects.get(username="root")
    except User.DoesNotExist:
        creator = User.objects.first()
        if not creator:
            print("No users found in database.")
            return

    print(f"Using creator user: {creator.username} (ID: {creator.id})")

    # Clean up old demo contests
    deleted_count, _ = Contest.objects.filter(title__startswith="Demo:").delete()
    print(f"Cleaned up {deleted_count} old demo contests.")

    # Helper function to copy a public problem to a contest
    def add_problem_to_contest(public_display_id, contest, contest_display_id):
        try:
            public_prob = Problem.objects.get(contest__isnull=True, _id=public_display_id)
        except Problem.DoesNotExist:
            print(f"Public problem with display ID {public_display_id} not found. Skipping.")
            return None

        # Check if a problem with same display ID and contest already exists
        if Problem.objects.filter(contest=contest, _id=contest_display_id).exists():
            print(f"Problem {contest_display_id} already exists in contest {contest.id}. Skipping.")
            return None

        # Copy fields
        new_prob = Problem(
            _id=contest_display_id,
            contest=contest,
            is_public=False,
            title=public_prob.title,
            description=public_prob.description,
            input_description=public_prob.input_description,
            output_description=public_prob.output_description,
            constraints=public_prob.constraints,
            samples=public_prob.samples,
            test_case_id=public_prob.test_case_id,
            test_case_score=public_prob.test_case_score,
            hint=public_prob.hint,
            languages=public_prob.languages,
            template=public_prob.template,
            created_by=creator,
            time_limit=public_prob.time_limit,
            memory_limit=public_prob.memory_limit,
            io_mode=public_prob.io_mode,
            spj=public_prob.spj,
            spj_language=public_prob.spj_language,
            spj_code=public_prob.spj_code,
            spj_version=public_prob.spj_version,
            spj_compile_ok=public_prob.spj_compile_ok,
            rule_type=contest.rule_type,
            visible=True,
            difficulty=public_prob.difficulty,
            source=public_prob.source or f"Contest {contest.id}",
            total_score=public_prob.total_score or 100,
            problem_type=public_prob.problem_type
        )
        new_prob.save()
        
        # Copy tags
        new_prob.tags.set(public_prob.tags.all())
        print(f"  Added problem {contest_display_id}: '{new_prob.title}' to contest '{contest.title}'")
        return new_prob

    # 2. Create Contest 1: Running ACM Contest
    c1 = Contest.objects.create(
        title="Demo: Weekly Speedrun #14",
        description="A live weekly speedrun featuring core algorithms and data structures. ACM rules apply.",
        real_time_rank=True,
        rule_type="ACM",
        start_time=now() - timedelta(hours=1),
        end_time=now() + timedelta(hours=2),
        created_by=creator,
        visible=True,
        platform_type="Web"
    )
    print(f"Created running contest: {c1.title} (ID: {c1.id})")
    add_problem_to_contest("CB105", c1, "A")
    add_problem_to_contest("CB106", c1, "B")
    add_problem_to_contest("CB107", c1, "C")

    # 3. Create Contest 2: Upcoming OI Contest
    c2 = Contest.objects.create(
        title="Demo: System Design & Algorithms Cup",
        description="A major upcoming contest focusing on system designs and complex math. OI rules apply.",
        real_time_rank=True,
        rule_type="OI",
        start_time=now() + timedelta(days=1),
        end_time=now() + timedelta(days=1, hours=3),
        created_by=creator,
        visible=True,
        platform_type="Web"
    )
    print(f"Created upcoming contest: {c2.title} (ID: {c2.id})")
    add_problem_to_contest("CB103", c2, "A")
    add_problem_to_contest("CB104", c2, "B")

    # 4. Create Contest 3: Upcoming SQL Contest (OI)
    c3 = Contest.objects.create(
        title="Demo: SQL Query Optimization Blitz",
        description="A focused tournament for database query construction, nested joins, and window functions.",
        real_time_rank=True,
        rule_type="OI",
        start_time=now() + timedelta(days=2),
        end_time=now() + timedelta(days=2, hours=2),
        created_by=creator,
        visible=True,
        platform_type="Web"
    )
    print(f"Created upcoming contest: {c3.title} (ID: {c3.id})")
    add_problem_to_contest("SQL-001", c3, "A")
    add_problem_to_contest("SQL-002", c3, "B")
    add_problem_to_contest("SQL-003", c3, "C")

    # 5. Create Contest 4: Ended ACM Contest
    c4 = Contest.objects.create(
        title="Demo: Advanced Data Structures Match",
        description="An ended archive contest containing stack and tree parsing questions.",
        real_time_rank=True,
        rule_type="ACM",
        start_time=now() - timedelta(days=5),
        end_time=now() - timedelta(days=5, hours=3),
        created_by=creator,
        visible=True,
        platform_type="Web"
    )
    print(f"Created ended contest: {c4.title} (ID: {c4.id})")
    add_problem_to_contest("CB105", c4, "A")
    add_problem_to_contest("CB106", c4, "B")

    print("Successfully populated all demo contests!")

if __name__ == "__main__":
    create_demo_contests()
