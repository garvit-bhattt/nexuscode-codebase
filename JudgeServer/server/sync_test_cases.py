import os
import shutil
import subprocess
import time
import sys

SRC = "/test_case"
DST = "/test_case_local"

def _test_case_sort_key(file_name):
    # Sort files naturally
    try:
        return int(os.path.splitext(file_name)[0])
    except ValueError:
        return file_name

def safe_copy(src_path, dst_path):
    # Try reading first
    for i in range(10):
        try:
            with open(src_path, "rb") as f:
                content = f.read()
            with open(dst_path, "wb") as f:
                f.write(content)
            return True
        except OSError as e:
            if getattr(e, "errno", None) == 35: # Deadlock
                time.sleep(0.1 * (i + 1))
                continue
            raise e
            
    # Try cat fallback
    try:
        res = subprocess.run(["cat", src_path], capture_output=True, check=True)
        with open(dst_path, "wb") as f:
            f.write(res.stdout)
        return True
    except Exception:
        pass
        
    return False

def sync_dir(src, dst):
    if not os.path.exists(dst):
        try:
            os.makedirs(dst)
        except OSError:
            pass
    
    try:
        items = os.listdir(src)
    except Exception as e:
        print(f"Error listing {src}: {e}", file=sys.stderr)
        return

    for item in items:
        src_item = os.path.join(src, item)
        dst_item = os.path.join(dst, item)
        
        if os.path.isdir(src_item):
            sync_dir(src_item, dst_item)
        else:
            if not os.path.exists(dst_item):
                if not safe_copy(src_item, dst_item):
                    print(f"FAILED to copy {src_item}", file=sys.stderr)

if __name__ == "__main__":
    if os.path.exists(SRC):
        print(f"Starting test case sync from {SRC} to {DST}...")
        sync_dir(SRC, DST)
        print("Test case sync completed.")
