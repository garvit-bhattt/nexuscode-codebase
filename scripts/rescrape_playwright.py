"""
Headless browser scraper for DMOJ problem descriptions.
Uses Playwright to render JS-heavy DMOJ pages and extract problem content.

Usage:
    python3 scripts/rescrape_playwright.py
"""

import json
import os
import sys
import time
import traceback

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROBLEMS_FILE = os.path.join(SCRIPT_DIR, "problems.json")
PATCH_FILE = os.path.join(SCRIPT_DIR, "description_patches.json")


def main():
    from playwright.sync_api import sync_playwright

    with open(PROBLEMS_FILE, "r", encoding="utf-8") as f:
        problems = json.load(f)

    # Load existing patches to resume progress
    if os.path.exists(PATCH_FILE):
        with open(PATCH_FILE, "r", encoding="utf-8") as f:
            patches = json.load(f)
    else:
        patches = {}

    # Find problems needing descriptions
    missing = []
    for i, p in enumerate(problems):
        display_id = p.get("display_id", "?")
        desc = p.get("description", "")
        # If it has a placeholder or is empty, it needs a re-scrape
        if not desc or len(desc.strip()) < 30 or "No description available" in desc:
            # Skip if already in patches
            if display_id not in patches:
                missing.append((i, p))

    print(f"\nTotal problems: {len(problems)}")
    print(f"Already patched: {len(patches)}")
    print(f"Missing descriptions to fetch: {len(missing)}")
    if not missing:
        print("No missing descriptions to fetch. Done!")
        return

    print(f"Starting headless browser scrape...\n")

    with sync_playwright() as pw:
        # Using larger timeout for slow assets
        browser = pw.chromium.launch(headless=True)
        context = browser.new_context(
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        page = context.new_page()
        page.set_default_timeout(60000) # 60s default timeout

        for idx, (prob_idx, p) in enumerate(missing):
            code = p.get("dmoj_code", "")
            display_id = p.get("display_id", "?")

            if not code:
                print(f"  [{idx+1}/{len(missing)}] SKIP {display_id}: no dmoj_code")
                continue

            url = f"https://dmoj.ca/problem/{code}"
            print(f"  [{idx+1}/{len(missing)}] {display_id} ({code})...", end=" ", flush=True)

            retries = 2
            success = False
            while retries >= 0 and not success:
                try:
                    # Clear session/cache-like behavior by using a fresh tab if needed? 
                    # For now just goto.
                    page.goto(url, wait_until="domcontentloaded", timeout=45000)
                    
                    # DMOJ mathjax and other things can take time, but the text is usually there.
                    # Wait for the main body
                    page.wait_for_selector(".problem-content, #problem-body, .content-panel", timeout=15000)

                    # Extract the problem content HTML
                    data = page.evaluate("""() => {
                        const el = document.querySelector('.problem-content') ||
                                   document.querySelector('#problem-body') ||
                                   document.querySelector('.content-panel');
                        if (!el) return null;
                        
                        // Extract sections
                        const result = {description: el.innerHTML, input: '', output: '', hint: ''};
                        const headers = el.querySelectorAll('h4, h3');
                        for (const h of headers) {
                            const text = h.textContent.toLowerCase();
                            let content = '';
                            let sibling = h.nextElementSibling;
                            while (sibling && !['H3','H4','H2'].includes(sibling.tagName)) {
                                content += sibling.outerHTML;
                                sibling = sibling.nextElementSibling;
                            }
                            if (text.includes('input') && !text.includes('sample')) {
                                result.input = content;
                            } else if (text.includes('output') && !text.includes('sample')) {
                                result.output = content;
                            } else if (text.includes('hint') || text.includes('note') || text.includes('explanation')) {
                                result.hint = content;
                            }
                        }
                        return result;
                    }""")

                    if data and data['description'] and len(data['description'].strip()) > 50:
                        patches[display_id] = {
                            "description": data["description"].strip(),
                            "input_description": data.get("input", "").strip(),
                            "output_description": data.get("output", "").strip(),
                            "hint": data.get("hint", "").strip(),
                            "prob_index": prob_idx,
                            "timestamp": time.time()
                        }
                        success = True
                        print(f"OK ({len(data['description'])} chars)")
                        
                        # Save progress incrementally
                        with open(PATCH_FILE, "w", encoding="utf-8") as f:
                            json.dump(patches, f, indent=2, ensure_ascii=False)
                    else:
                        retries -= 1
                        if retries >= 0:
                            print(f"RETRY...", end=" ", flush=True)
                            time.sleep(2)
                        else:
                            print("EMPTY/FAIL")

                except Exception as e:
                    retries -= 1
                    if retries >= 0:
                        print(f"RETRY({type(e).__name__})...", end=" ", flush=True)
                        time.sleep(2)
                    else:
                        print(f"ERROR: {str(e)[:50]}")

            # Small delay to be nice to DMOJ
            time.sleep(0.5)

        browser.close()

    # Final sync of problems.json
    for display_id, patch in patches.items():
        # Match by display_id instead of index since indices might vary if file changed
        for p in problems:
            if p.get("display_id") == display_id:
                p["description"] = patch["description"]
                if patch.get("input_description"):
                    p["input_description"] = patch["input_description"]
                if patch.get("output_description"):
                    p["output_description"] = patch["output_description"]
                if patch.get("hint"):
                    p["hint"] = patch["hint"]
                break

    with open(PROBLEMS_FILE, "w", encoding="utf-8") as f:
        json.dump(problems, f, indent=2, ensure_ascii=False)

    print(f"\n{'='*60}")
    print(f"  Scrape Complete!")
    print(f"  Total Patched: {len(patches)}")
    print(f"  Updated: {PROBLEMS_FILE}")
    print(f"{'='*60}\n")


if __name__ == "__main__":
    main()
