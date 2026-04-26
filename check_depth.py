import re

with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'r') as f:
    lines = f.readlines()

depth = 0
for i, line in enumerate(lines):
    if "<template>" in line and i == 0:
        continue
    if "</template>" in line and i == len(lines) - 1:
        continue
    
    # We only care about the template block
    if i > 300: # script starts around 292
        break
        
    div_opens = len(re.findall(r'<div\b[^>]*>', line))
    # Some divs might be self-closing, but usually not in Vue template for divs
    div_closes = len(re.findall(r'</div>', line))
    
    depth += div_opens
    depth -= div_closes
    
    if depth == 0 and div_opens == 0 and div_closes > 0:
        print(f"ROOT DIV CLOSED EARLY at line {i+1}: {line.strip()}")
    
    if depth < 0:
        print(f"NEGATIVE DEPTH at line {i+1}: {line.strip()}")
