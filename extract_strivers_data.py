import json
import re

def extract_data(file_path):
    with open(file_path, 'r') as f:
        content = f.read()
    
    # Use re.DOTALL to match across lines
    # We look for blocks that contain questionHeading, categoryName, etc.
    # But contentHeading is at a higher level.
    
    # Actually, a simpler way is to find all contentHeadings and then all categoryNames within them, etc.
    # But let's try a flatter approach first.
    
    problems = []
    
    # Extract Steps
    steps = re.split(r"contentHeading:\s*['\"]", content)
    for i in range(1, len(steps)):
        step_block = steps[i]
        step_name = re.match(r"([^'\"]*)", step_block).group(1)
        
        # Extract Topics within Step
        topics = re.split(r"categoryName:\s*", step_block)
        for j in range(1, len(topics)):
            topic_block = topics[j]
            topic_match = re.match(r"['\"]([^'\"]*)['\"]", topic_block)
            topic_name = topic_match.group(1) if topic_match else "Unknown Topic"
            
            # Extract Questions within Topic
            questions = re.split(r"questionHeading:\s*", topic_block)
            for k in range(1, len(questions)):
                q_block = questions[k]
                q_match = re.match(r"['\"]([^'\"]*)['\"]", q_block)
                if not q_match: continue
                q_name = q_match.group(1)
                
                # Find LeetCode link in this question block
                lc_match = re.search(r"leetCodeLink:\s*['\"]([^'\"]*)['\"]", q_block)
                if lc_match:
                    lc_link = lc_match.group(1)
                    if lc_link and 'leetcode.com/problems/' in lc_link:
                        slug_match = re.search(r'problems/([^/]+)/?', lc_link)
                        if slug_match:
                            problems.append({
                                "title": q_name,
                                "slug": slug_match.group(1),
                                "step": step_name,
                                "topic": topic_name
                            })
    
    return problems

if __name__ == "__main__":
    file_path = "/Users/anantvardhanpandey/.gemini/antigravity/brain/38bb4928-4575-4875-abd5-5c2114823735/.system_generated/steps/11910/content.md"
    problems = extract_data(file_path)
    
    # Deduplicate by slug
    seen_slugs = set()
    unique_problems = []
    for p in problems:
        if p["slug"] not in seen_slugs:
            unique_problems.append(p)
            seen_slugs.add(p["slug"])
    
    with open("strivers_a2z_problems.json", "w") as f:
        json.dump(unique_problems, f, indent=4)
    
    print(f"Extracted {len(unique_problems)} unique problems.")
