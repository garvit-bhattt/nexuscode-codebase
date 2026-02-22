"""
Re-scrape DMOJ problem descriptions locally using the PDF raw endpoint.
DMOJ provides problem descriptions via /problem/{code}/raw which returns plain text/HTML
without JavaScript rendering.

This script:
1. Reads problems.json
2. Identifies problems with empty descriptions
3. Fetches from DMOJ raw endpoint
4. Updates problems.json with the new descriptions

Usage:
    python3 scripts/rescrape_local.py
"""

import json
import os
import re
import time
import requests

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROBLEMS_FILE = os.path.join(SCRIPT_DIR, "problems.json")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

# DMOJ provides a raw HTML endpoint
RAW_URL = "https://dmoj.ca/problem/{code}/raw"


def fetch_description(dmoj_code):
    """Fetch problem description from DMOJ raw endpoint."""
    url = RAW_URL.format(code=dmoj_code)
    try:
        resp = requests.get(url, headers=HEADERS, timeout=15, allow_redirects=True)
        if resp.status_code != 200:
            return None
        
        html = resp.text.strip()
        if not html or len(html) < 30:
            return None
        
        return html
    except Exception as e:
        print(f"    Error: {e}")
        return None


def main():
    with open(PROBLEMS_FILE, "r", encoding="utf-8") as f:
        problems = json.load(f)

    empty_count = sum(1 for p in problems if not p.get("description") or len(p.get("description", "").strip()) < 30)
    print(f"\nTotal problems: {len(problems)}")
    print(f"Missing descriptions: {empty_count}")
    print(f"Already have descriptions: {len(problems) - empty_count}\n")

    updated = 0
    failed = 0

    for i, p in enumerate(problems):
        desc = p.get("description", "")
        if desc and len(desc.strip()) >= 30:
            continue  # Already has description

        dmoj_code = p.get("dmoj_code", "")
        if not dmoj_code:
            print(f"  SKIP {p['display_id']}: no dmoj_code")
            failed += 1
            continue

        print(f"  [{updated + failed + 1}/{empty_count}] Fetching {p['display_id']} ({dmoj_code})...", end=" ", flush=True)

        html = fetch_description(dmoj_code)
        if html:
            p["description"] = html
            updated += 1
            print(f"OK ({len(html)} chars)")
        else:
            failed += 1
            print("FAILED")

        time.sleep(0.3)  # Rate limit

    # Save updated problems.json
    with open(PROBLEMS_FILE, "w", encoding="utf-8") as f:
        json.dump(problems, f, indent=2, ensure_ascii=False)

    print(f"\n{'='*60}")
    print(f"  Updated: {updated}/{empty_count}")
    print(f"  Failed:  {failed}/{empty_count}")
    print(f"  Saved to: {PROBLEMS_FILE}")
    print(f"{'='*60}\n")


if __name__ == "__main__":
    main()
