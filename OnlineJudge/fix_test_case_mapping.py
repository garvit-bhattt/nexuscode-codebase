#!/usr/bin/env python
"""
Fix test_case_id mapping in database to use slug-based directories
instead of hashed directories.
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from problem.models import Problem

# Get all available test case directories
test_case_dir = '/test_case'
available_dirs = set(os.listdir(test_case_dir))

print(f"Found {len(available_dirs)} test case directories")

# Pattern matching for different problem types
def get_test_case_dir_for_problem(problem_id):
    """
    Map problem _id to test case directory name.
    
    Examples:
    - LC-1 -> leetcode_1_test_cases
    - LC-100 -> leetcode_100_test_cases
    - CB101 -> cb101_test_cases or CB101_test_cases
    - NC-0001 -> nc_0001_test_cases
    """
    pid = problem_id.strip()
    
    # LeetCode problems: LC-1, LC-100, etc.
    if pid.startswith('LC-'):
        num = pid.replace('LC-', '')
        candidates = [
            f'leetcode_{num}_test_cases',
            f'LC-{num}_test_cases',
            f'LC{num}_test_cases',
        ]
        for candidate in candidates:
            if candidate in available_dirs:
                return candidate
    
    # Codebase problems: CB101, CB102, etc.
    elif pid.startswith('CB') or pid.startswith('cb'):
        candidates = [
            f'{pid.lower()}_test_cases',
            f'{pid.upper()}_test_cases',
            f'{pid}_test_cases',
            pid.lower(),
            pid.upper(),
            pid,
        ]
        for candidate in candidates:
            if candidate in available_dirs:
                return candidate
    
    # NexusCode problems: NC-0001, etc.
    elif pid.startswith('NC-') or pid.startswith('nc-'):
        num = pid.replace('NC-', '').replace('nc-', '')
        candidates = [
            f'nc_{num}_test_cases',
            f'NC_{num}_test_cases',
            f'nc-{num}_test_cases',
            f'NC-{num}_test_cases',
        ]
        for candidate in candidates:
            if candidate in available_dirs:
                return candidate
    
    # SQL problems
    elif 'SQL' in pid.upper():
        candidates = [
            f'{pid.lower()}_test_cases',
            f'{pid.upper()}_test_cases',
            f'{pid}_test_cases',
        ]
        for candidate in candidates:
            if candidate in available_dirs:
                return candidate
    
    # Generic fallback
    candidates = [
        f'{pid}_test_cases',
        pid,
        pid.lower(),
        pid.upper(),
    ]
    for candidate in candidates:
        if candidate in available_dirs:
            return candidate
    
    return None

# Update all problems
problems = Problem.objects.all()
updated = 0
not_found = 0
already_correct = 0

print(f"\nProcessing {problems.count()} problems...")

for problem in problems:
    correct_dir = get_test_case_dir_for_problem(problem._id)
    
    if correct_dir:
        if problem.test_case_id != correct_dir:
            old_id = problem.test_case_id
            problem.test_case_id = correct_dir
            problem.save(update_fields=['test_case_id'])
            print(f"✅ {problem._id}: {old_id} -> {correct_dir}")
            updated += 1
        else:
            already_correct += 1
    else:
        print(f"❌ {problem._id}: No matching test case directory found")
        not_found += 1

print(f"\n{'='*60}")
print(f"Summary:")
print(f"  Updated: {updated}")
print(f"  Already correct: {already_correct}")
print(f"  Not found: {not_found}")
print(f"{'='*60}")
