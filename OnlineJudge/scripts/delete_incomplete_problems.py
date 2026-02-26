import os
import shutil
from django.conf import settings
from problem.models import Problem

def delete_incomplete_problems():
    # Filter problems by ID prefix
    problems = Problem.objects.filter(_id__startswith="NC-")
    count = problems.count()
    print(f"Found {count} problems to delete.")
    
    deleted_count = 0
    for problem in problems:
        # 1. Path to test cases
        test_case_id = problem.test_case_id
        if test_case_id:
            test_case_dir = os.path.join(settings.TEST_CASE_DIR, test_case_id)
            if os.path.exists(test_case_dir):
                print(f"Deleting test cases for {problem._id} (ID: {test_case_id})...")
                shutil.rmtree(test_case_dir)
            else:
                print(f"Test case directory not found for {problem._id}: {test_case_dir}")
        
        # 2. Delete problem from DB
        problem_id = problem._id
        problem.delete()
        print(f"Deleted problem {problem_id} from database.")
        deleted_count += 1

    print(f"\nCleanup finished. Successfully deleted {deleted_count}/{count} problems.")

if __name__ == "__main__":
    delete_incomplete_problems()
