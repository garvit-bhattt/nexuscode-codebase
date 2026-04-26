import re

with open('OnlineJudgeFE/src/pages/oj/views/problem/Problem.vue', 'r') as f:
    content = f.read()

# Grab the <template> ... </template>
template_match = re.search(r'<template>(.*?)</template>', content, re.DOTALL)
if template_match:
    template_str = template_match.group(1)
    # Save it to a file for easier inspection
    with open('/Users/anantvardhanpandey/Desktop/codebase-judge-system-v1/.agent/problem_template.html', 'w') as out:
        out.write(template_str)
    print("Saved template to problem_template.html")
else:
    print("Could not find <template>")
