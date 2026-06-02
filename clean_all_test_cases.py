import os
import re
import json

def clean_html(text):
    # Remove HTML tags
    text = re.sub(r'<[^>]+>', '', text)
    # Remove &nbsp; and other common entities
    text = text.replace('&nbsp;', ' ')
    text = text.replace('\xa0', ' ')
    # Strip leading/trailing whitespace
    return text.strip()

def process_test_cases(base_dir):
    stats = {
        'total_dirs': 0,
        'cleaned_files': 0,
        'errors': 0,
        'missing_info': 0
    }
    
    if not os.path.exists(base_dir):
        print(f"Directory {base_dir} does not exist.")
        return stats

    for root_dir in os.listdir(base_dir):
        full_path = os.path.join(base_dir, root_dir)
        if not os.path.isdir(full_path):
            continue
            
        stats['total_dirs'] += 1
        
        # Check for info file
        info_path = os.path.join(full_path, 'info')
        if not os.path.exists(info_path):
            stats['missing_info'] += 1
            # print(f"Missing info in {root_dir}")
            
        # Clean .in and .out files
        for filename in os.listdir(full_path):
            if filename.endswith('.in') or filename.endswith('.out'):
                file_path = os.path.join(full_path, filename)
                try:
                    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                        content = f.read()
                    
                    cleaned = clean_html(content)
                    
                    # Special fix for prefixes like "nums = ", "target = " if they are double-cleaned
                    # Actually, just cleaning HTML should be enough for the template parser.
                    
                    if cleaned != content:
                        with open(file_path, 'w', encoding='utf-8') as f:
                            f.write(cleaned)
                        stats['cleaned_files'] += 1
                except Exception as e:
                    print(f"Error cleaning {file_path}: {e}")
                    stats['errors'] += 1
                    
    return stats

if __name__ == "__main__":
    BASE_PATH = './data/backend/test_case'
    print(f"Starting cleanup in {BASE_PATH}...")
    results = process_test_cases(BASE_PATH)
    print("\nCleanup Complete!")
    print(f"Total directories scanned: {results['total_dirs']}")
    print(f"Total files cleaned: {results['cleaned_files']}")
    print(f"Missing info files: {results['missing_info']}")
    print(f"Errors encountered: {results['errors']}")
