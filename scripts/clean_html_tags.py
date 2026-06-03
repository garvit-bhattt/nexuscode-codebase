import os
import re

TEST_CASE_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "OnlineJudge", "data", "test_case"
)

def clean_file(file_path):
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        
        # Replace HTML tags: <strong>, </strong>, <b>, </b>, etc.
        cleaned = re.sub(r'</?(strong|b|p|code|span|div|i|em)[^>]*>', '', content)
        cleaned_stripped = cleaned.strip()
        
        # Keep trailing newline if original had one, but avoid excessive spacing
        if content.endswith("\n") and not cleaned_stripped.endswith("\n"):
            cleaned_stripped += "\n"
            
        if content != cleaned_stripped:
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(cleaned_stripped)
            return True
    except Exception as e:
        print(f"Error cleaning {file_path}: {e}")
    return False

def main():
    if not os.path.isdir(TEST_CASE_DIR):
        print(f"Directory not found: {TEST_CASE_DIR}")
        return
        
    print(f"Starting HTML tags cleanup in {TEST_CASE_DIR}...")
    cleaned_count = 0
    file_count = 0
    
    for root, dirs, files in os.walk(TEST_CASE_DIR):
        for file in files:
            if file.endswith((".in", ".out")):
                file_count += 1
                file_path = os.path.join(root, file)
                if clean_file(file_path):
                    cleaned_count += 1
                    
    print(f"Cleanup finished. Scanned {file_count} files, cleaned {cleaned_count} files.")

if __name__ == "__main__":
    main()
