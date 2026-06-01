import os
import sys
import django

# Add the current directory to sys.path
sys.path.append(os.getcwd())

# Setup Django environment
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from problem.models import Problem

def cleanup_duplicates():
    # Find all _id values that have more than one entry
    all_problems = Problem.objects.all()
    id_map = {}
    for p in all_problems:
        if p._id not in id_map:
            id_map[p._id] = []
        id_map[p._id].append(p)
    
    duplicates = {k: v for k, v in id_map.items() if len(v) > 1}
    
    if not duplicates:
        print("No duplicates found.")
        return

    print(f"Found {len(duplicates)} duplicate _id groups.")
    
    for _id, group in duplicates.items():
        print(f"Processing _id: {_id}")
        # Keep the one with the smallest ID (usually the original)
        # or the one that looks most complete.
        # For simplicity, we keep the first one and delete others.
        keep = group[0]
        to_delete = group[1:]
        
        print(f"  Keeping ID: {keep.id} ({keep.title})")
        
        for p in to_delete:
            print(f"  Deleting ID: {p.id} ({p.title})")
            # Problem model likely has cascade or we handle manual cleanup if needed
            # In Django, standard delete() will handle related ProblemTag through a through table if it's m2m
            try:
                p.delete()
            except Exception as e:
                print(f"    Failed to delete {p.id}: {e}")

    # Final check: Ensure templates are cleared for problems that shouldn't have them
    # For now, let's just clear templates for anything that doesn't explicitly need it
    # (Or just the ones we know are problematic)
    pb = Problem.objects.filter(_id='CB102').first()
    if pb:
        pb.template = {}
        pb.save()
        print(f"Reset template for {pb._id}")

if __name__ == "__main__":
    cleanup_duplicates()
