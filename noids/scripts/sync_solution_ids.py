import os
import json
import re
import subprocess

SOLUTIONS_DIR = "/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/noids/data/solutions"
OFFSET = 313

def get_mapping():
    """Get the actual (ID, _id) mapping from the backend via docker exec shell."""
    cmd = [
        "docker", "exec", "v2-oj-backend-1", "python", "manage.py", "shell", "-c",
        "from problem.models import Problem; import json; print(json.dumps({p._id: p.id for p in Problem.objects.all()}))"
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print("Error fetching mapping:", result.stderr)
        return {}
    
    # Extract JSON from output (might have "Django VERSION..." prefix)
    output = result.stdout.strip()
    match = re.search(r'\{.*\}', output)
    if not match:
        print("Could not find JSON in output:", output)
        return {}
    
    return json.loads(match.group())

def main():
    mapping = get_mapping()
    if not mapping:
        print("Failed to get mapping. Exiting.")
        return

    print(f"Found {len(mapping)} problems in DB.")
    
    files = os.listdir(SOLUTIONS_DIR)
    renamed_count = 0
    skipped_count = 0
    
    for filename in files:
        if not filename.endswith(".txt"): continue
        
        # Current format is OLD_ID.lang.txt
        # We know OLD_ID = LC_NUM + OFFSET (313)
        parts = filename.split('.')
        if len(parts) < 3: continue
        
        old_id_str = parts[0]
        lang = parts[1]
        
        if not old_id_str.isdigit():
            # Already renamed or custom ID (like CB101)
            # Try to see if it needs syncing anyway
            # If it's CB101.python3.txt, check if mapping['CB101'] == 'CB101'
            if old_id_str in mapping:
                new_db_id = mapping[old_id_str]
                if str(new_db_id) != old_id_str:
                    new_filename = f"{new_db_id}.{lang}.txt"
                    os.rename(os.path.join(SOLUTIONS_DIR, filename), os.path.join(SOLUTIONS_DIR, new_filename))
                    print(f"  Renamed {filename} -> {new_filename} (Key Match)")
                    renamed_count += 1
                else:
                    skipped_count += 1
            continue

        old_id = int(old_id_str)
        lc_num = old_id - OFFSET
        lc_id_key = f"LC-{lc_num}"
        
        if lc_id_key in mapping:
            new_db_id = mapping[lc_id_key]
            new_filename = f"{new_db_id}.{lang}.txt"
            
            # Avoid overwriting if possible or check if it's the same
            if new_filename == filename:
                skipped_count += 1
                continue
                
            os.rename(os.path.join(SOLUTIONS_DIR, filename), os.path.join(SOLUTIONS_DIR, new_filename))
            # print(f"  Renamed {filename} -> {new_filename} ({lc_id_key})")
            renamed_count += 1
        else:
            # print(f"  No mapping found for {lc_id_key} (File: {filename})")
            skipped_count += 1

    print(f"Sync complete. Renamed: {renamed_count}, Skipped/Correct: {skipped_count}")

if __name__ == "__main__":
    main()
