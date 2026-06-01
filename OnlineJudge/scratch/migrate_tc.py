
import os
import shutil
import django
from django.conf import settings
from problem.models import Problem

def migrate_to_slugs():
    test_case_dir = "/test_case"
    problems = Problem.objects.all()
    
    migrated = 0
    errors = []
    already_slug = 0
    missing = 0
    
    for p in problems:
        old_id = p.test_case_id
        new_id = p._id
        
        if old_id == new_id:
            already_slug += 1
            # Still check if it exists
            if not os.path.exists(os.path.join(test_case_dir, new_id)):
                missing += 1
            continue
            
        old_path = os.path.join(test_case_dir, old_id)
        new_path = os.path.join(test_case_dir, new_id)
        
        if os.path.exists(old_path):
            try:
                # If new path already exists (maybe another problem points to it?)
                if os.path.exists(new_path) and old_path != new_path:
                    # If it's a directory, we might want to merge or skip.
                    # Given _id is unique, this shouldn't happen unless there's junk.
                    print(f"Warning: {new_path} already exists. Skipping rename for {p._id}")
                else:
                    os.rename(old_path, new_path)
                
                p.test_case_id = new_id
                p.save(update_fields=["test_case_id"])
                migrated += 1
                print(f"Migrated: {old_id} -> {new_id}")
            except Exception as e:
                errors.append(f"Error migrating {p._id}: {str(e)}")
        else:
            # Check if new path already exists (maybe it was already renamed?)
            if os.path.exists(new_path):
                p.test_case_id = new_id
                p.save(update_fields=["test_case_id"])
                migrated += 1
                print(f"Updated DB only (folder already exists): {new_id}")
            else:
                missing += 1
                print(f"Missing source folder for {p._id}: {old_id}")

    print(f"\nMigration Summary:")
    print(f"Total problems: {len(problems)}")
    print(f"Migrated/Updated: {migrated}")
    print(f"Already slugs: {already_slug}")
    print(f"Missing folders: {missing}")
    print(f"Errors: {len(errors)}")
    
    if errors:
        print("\nErrors:")
        for err in errors:
            print(err)

migrate_to_slugs()
