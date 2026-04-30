import os
import django
import re

# Setup Django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "oj.settings")
django.setup()

from problem.models import Problem

def strip_html(text):
    if not text:
        return ""
    # Remove HTML tags
    text = re.sub(r'<[^>]+>', '', text)
    # Decode common HTML entities
    text = text.replace('&nbsp;', ' ').replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&').replace('&quot;', '"').replace('&#39;', "'")
    # Clean up whitespace
    return text.strip()

def clean_problems():
    problems = Problem.objects.all()
    count = 0
    for p in problems:
        modified = False
        
        # Clean samples
        new_samples = []
        for sample in p.samples:
            old_input = sample.get("input", "")
            old_output = sample.get("output", "")
            
            new_input = strip_html(old_input)
            new_output = strip_html(old_output)
            
            if new_input != old_input or new_output != old_output:
                modified = True
            
            new_samples.append({"input": new_input, "output": new_output})
        
        if modified:
            p.samples = new_samples
            p.save()
            count += 1
            if count % 50 == 0:
                print(f"Cleaned {count} problems...")

    print(f"Finished! Total problems cleaned: {count}")

if __name__ == "__main__":
    clean_problems()
