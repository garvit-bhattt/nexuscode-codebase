import json
import requests
import sys

def get_leetcode_mapping():
    url = "https://leetcode.com/api/problems/all/"
    try:
        resp = requests.get(url, timeout=30)
        data = resp.json()
        mapping = {}
        for pair in data['stat_status_pairs']:
            stat = pair['stat']
            slug = stat['question__title_slug']
            qid = stat['frontend_question_id']
            mapping[slug] = qid
        return mapping
    except Exception as e:
        print(f"Error fetching LC mapping: {e}")
        return None

def process_problems(input_file, output_file):
    with open(input_file, 'r') as f:
        problems = json.load(f)
    
    mapping = get_leetcode_mapping()
    if not mapping:
        print("Failed to get mapping. Exiting.")
        return
    
    final_problems = []
    for p in problems:
        slug = p['slug']
        if slug in mapping:
            p['leetcode_id'] = mapping[slug]
            final_problems.append(p)
        else:
            # Try to handle cases where slug might be slightly different
            print(f"Warning: Slug '{slug}' not found in LeetCode mapping.")
    
    with open(output_file, 'w') as f:
        json.dump(final_problems, f, indent=4)
    
    print(f"Processed {len(final_problems)} problems with IDs.")

if __name__ == "__main__":
    process_problems("strivers_a2z_problems.json", "strivers_a2z_with_ids.json")
