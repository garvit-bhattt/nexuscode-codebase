"""
Re-scrape descriptions for problems that have placeholder content.
Fetches from DMOJ web pages and updates the database directly.

Usage (inside Docker container):
    python /app/rescrape_descriptions.py
"""

import os
import re
import sys
import json
import time
import django
import requests
from bs4 import BeautifulSoup

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from problem.models import Problem

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}


def scrape_problem_page(dmoj_code):
    """Fetch and parse a DMOJ problem page to extract description."""
    url = f"https://dmoj.ca/problem/{dmoj_code}"
    try:
        resp = requests.get(url, headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            return None, None, None, None, []

        soup = BeautifulSoup(resp.text, "html.parser")

        # Find the problem content div
        content_div = soup.find("div", class_="problem-content")
        if not content_div:
            # Try alternate selector
            content_div = soup.find("div", id="problem-body")
        if not content_div:
            return None, None, None, None, []

        # Get the full HTML content
        full_html = str(content_div)

        # Try to split into sections
        description = ""
        input_desc = ""
        output_desc = ""
        hint = ""
        samples = []

        # Look for section headers
        sections = {}
        current_section = "description"
        current_content = []

        for child in content_div.children:
            if hasattr(child, 'name'):
                text = child.get_text(strip=True).lower()
                if any(k in text for k in ['input specification', 'input']):
                    if current_content:
                        sections[current_section] = ''.join(str(c) for c in current_content)
                    current_section = "input"
                    current_content = []
                    continue
                elif any(k in text for k in ['output specification', 'output']):
                    if current_content:
                        sections[current_section] = ''.join(str(c) for c in current_content)
                    current_section = "output"
                    current_content = []
                    continue
                elif any(k in text for k in ['sample', 'example']):
                    if current_content:
                        sections[current_section] = ''.join(str(c) for c in current_content)
                    current_section = "samples"
                    current_content = []
                    continue
                elif any(k in text for k in ['hint', 'note', 'explanation']):
                    if current_content:
                        sections[current_section] = ''.join(str(c) for c in current_content)
                    current_section = "hint"
                    current_content = []
                    continue
            current_content.append(child)

        if current_content:
            sections[current_section] = ''.join(str(c) for c in current_content)

        description = sections.get("description", full_html)
        input_desc = sections.get("input", "")
        output_desc = sections.get("output", "")
        hint = sections.get("hint", "")

        # Extract sample test cases from <pre> blocks
        pre_blocks = content_div.find_all("pre")
        for i in range(0, len(pre_blocks) - 1, 2):
            inp = pre_blocks[i].get_text()
            out = pre_blocks[i + 1].get_text()
            samples.append({"input": inp.strip(), "output": out.strip()})

        # If description is too short, use full HTML
        if len(description.strip()) < 20:
            description = full_html

        # Clean up the description
        description = description.strip()

        return description, input_desc, output_desc, hint, samples

    except Exception as e:
        print(f"    Error scraping {dmoj_code}: {e}")
        return None, None, None, None, []


def main():
    placeholder = "<p>No description available.</p>"
    problems = Problem.objects.filter(
        _id__startswith='NC-',
        description=placeholder
    ).order_by('_id')

    total = problems.count()
    print(f"\n{'='*60}")
    print(f"  Re-scraping descriptions for {total} problems")
    print(f"{'='*60}\n")

    updated = 0
    failed = 0

    for i, problem in enumerate(problems):
        # Extract DMOJ code from source field (e.g., "DMOJ - aplusb")
        dmoj_code = problem.source.replace("DMOJ - ", "").strip() if problem.source else None

        if not dmoj_code:
            print(f"  [{i+1}/{total}] SKIP {problem._id}: no DMOJ code")
            failed += 1
            continue

        print(f"  [{i+1}/{total}] Scraping {problem._id} ({dmoj_code})...", end=" ", flush=True)

        desc, inp_desc, out_desc, hint, samples = scrape_problem_page(dmoj_code)

        if desc and len(desc.strip()) > 30:
            problem.description = desc
            if inp_desc:
                problem.input_description = inp_desc
            if out_desc:
                problem.output_description = out_desc
            if hint and not problem.hint:
                problem.hint = hint
            # Update samples if we found better ones
            if samples and (not problem.samples or len(samples) > len(problem.samples)):
                problem.samples = samples
            problem.save()
            updated += 1
            print(f"OK ({len(desc)} chars)")
        else:
            failed += 1
            print(f"FAILED (no content)")

        # Rate limit
        time.sleep(0.5)

    print(f"\n{'='*60}")
    print(f"  Re-scrape Complete!")
    print(f"  Updated: {updated}/{total}")
    print(f"  Failed:  {failed}/{total}")
    print(f"{'='*60}\n")


if __name__ == "__main__":
    main()
