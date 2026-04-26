import re
import requests
import json
import urllib.parse

def fetch_leetcode_folders():
    url = "https://raw.githubusercontent.com/doocs/leetcode/main/solution/README.md"
    print(f"Fetching {url}...")
    resp = requests.get(url, timeout=30)
    if resp.status_code != 200:
        print(f"Failed to fetch README: {resp.status_code}")
        return {}
    
    content = resp.text
    # Pattern to match rows like:
    # |  0082  |  [删除排序链表中的重复元素 II](/solution/0000-0099/0082.Remove%20Duplicates%20from%20Sorted%20List%20II/README.md)  |
    pattern = r"\|\s*(\d+)\s*\|\s*\[.*?\]\(/solution/\d{4}-\d{4}/(.*?)/README\.md\)"
    
    matches = re.findall(pattern, content)
    mapping = {}
    for qid_str, folder_encoded in matches:
        qid = str(int(qid_str)) # Remove leading zeros for the key
        folder_name = urllib.parse.unquote(folder_encoded)
        mapping[qid] = folder_name
        
    return mapping

if __name__ == "__main__":
    mapping = fetch_leetcode_folders()
    print(f"Extracted {len(mapping)} mappings.")
    
    if mapping:
        with open("leetcode_folders.json", "w") as f:
            json.dump(mapping, f, indent=2)
        print("Updated leetcode_folders.json")
    else:
        print("No mappings found. Check the regex pattern.")
