
import os
import re
import html
import hashlib
import json

def get_md5(file_path):
    with open(file_path, "rb") as f:
        return hashlib.md5(f.read()).hexdigest()

def sanitize_content(content):
    # 1. Remove HTML tags
    content = re.sub(r'<[^>]*>', '', content)
    
    # 2. Unescape HTML entities
    content = html.unescape(content)
    
    # 3. Strip common prefixes like "s = ", "nums = ", etc.
    # We look for something like ^[a-zA-Z0-9_]+ = 
    content = re.sub(r'^[a-zA-Z0-9_]+\s*=\s*', '', content.strip())
    
    # 4. If it's a string like "babad", strip the surrounding quotes
    # But only if it's a single line and starts/ends with same quote
    lines = content.strip().split('\n')
    if len(lines) == 1:
        line = lines[0].strip()
        if (line.startswith('"') and line.endswith('"')) or (line.startswith("'") and line.endswith("'")):
            content = line[1:-1]
    
    return content.strip()

def sanitize_all_tc():
    test_case_dir = "/test_case"
    
    # Iterate through all subdirectories
    for root, dirs, files in os.walk(test_case_dir):
        if "info" in files:
            print(f"Processing: {root}")
            info_path = os.path.join(root, "info")
            
            try:
                with open(info_path, "r") as f:
                    info = json.load(f)
            except Exception as e:
                print(f"  Error reading info in {root}: {e}")
                continue
            
            changed = False
            for tc_id, tc_data in info.get("test_cases", {}).items():
                in_name = tc_data.get("input_name")
                out_name = tc_data.get("output_name")
                
                for f_name in [in_name, out_name]:
                    if not f_name: continue
                    f_path = os.path.join(root, f_name)
                    if not os.path.exists(f_path):
                        print(f"  Warning: {f_path} not found")
                        continue
                    
                    with open(f_path, "r", encoding="utf-8", errors="ignore") as f:
                        original = f.read()
                    
                    sanitized = sanitize_content(original)
                    
                    if original != sanitized:
                        with open(f_path, "w", encoding="utf-8") as f:
                            f.write(sanitized)
                        changed = True
                        print(f"  Sanitized {f_name}")
                
                # Recalculate if changed
                if changed:
                    # Input
                    in_path = os.path.join(root, in_name)
                    if os.path.exists(in_path):
                        tc_data["input_size"] = os.path.getsize(in_path)
                    
                    # Output
                    out_path = os.path.join(root, out_name)
                    if os.path.exists(out_path):
                        tc_data["output_size"] = os.path.getsize(out_path)
                        tc_data["stripped_output_md5"] = get_md5(out_path)

            if changed:
                with open(info_path, "w") as f:
                    json.dump(info, f)
                print(f"  Updated info for {root}")

if __name__ == "__main__":
    sanitize_all_tc()
