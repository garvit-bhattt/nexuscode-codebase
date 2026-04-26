import json
import re

def extract_data(file_path):
    with open(file_path, 'r') as f:
        lines = f.readlines()
    
    problems = []
    current_step = "Unknown Step"
    current_topic = "Unknown Topic"
    
    # regex patterns
    step_re = re.compile(r"contentHeading:\s*['\"]([^'\"]*)['\"]")
    topic_re = re.compile(r"categoryName:\s*['\"]([^'\"]*)['\"]")
    heading_re = re.compile(r"questionHeading:\s*['\"]([^'\"]*)['\"]")
    
    current_heading = ""
    heading_started = False

    for line in lines:
        line = line.strip()
        
        # Step
        m = step_re.search(line)
        if m:
            current_step = m.group(1)
            continue
            
        # Topic
        m = topic_re.search(line)
        if m:
            current_topic = m.group(1)
            continue
            
        # Heading
        if "questionHeading:" in line:
            m = heading_re.search(line)
            if m:
                current_heading = m.group(1)
                # Found a problem
                problems.append({
                    "title": current_heading,
                    "step": current_step,
                    "topic": current_topic,
                    "line": line
                })
            else:
                heading_started = True
            continue
        elif heading_started:
            m = re.search(r"['\"]([^'\"]*)['\"]", line)
            if m:
                current_heading = m.group(1)
                heading_started = False
                problems.append({
                    "title": current_heading,
                    "step": current_step,
                    "topic": current_topic,
                    "line": line
                })
            continue

    return problems

if __name__ == "__main__":
    file_path = "/Users/anantvardhanpandey/.gemini/antigravity/brain/38bb4928-4575-4875-abd5-5c2114823735/.system_generated/steps/11910/content.md"
    problems = extract_data(file_path)
    print(f"Extracted {len(problems)} total problems.")
    
    # Check for other links in the next few lines of each problem
    with open(file_path, 'r') as f:
        all_lines = f.readlines()
        
    for p in problems[:20]: # Show first 20
        print(f"Problem: {p['title']} ({p['step']} -> {p['topic']})")
