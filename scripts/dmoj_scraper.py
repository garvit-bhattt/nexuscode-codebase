#!/usr/bin/env python3
"""
DMOJ Problem Scraper v2 - With AI Rephrasing
Scrapes problems from DMOJ (dmoj.ca), cleans HTML, rephrases with Gemini AI,
and outputs structured JSON for NexusCode import.

Usage:
    python scripts/dmoj_scraper.py --count 100 --difficulty mixed --output problems.json
    python scripts/dmoj_scraper.py --count 10 --difficulty easy --tags "Dynamic Programming" --output easy_dp.json
    python scripts/dmoj_scraper.py --count 3 --dry-run
"""

import argparse
import json
import os
import re
import sys
import time
import html

try:
    import requests
    from bs4 import BeautifulSoup, NavigableString
except ImportError:
    print("ERROR: Missing dependencies. Install them with:")
    print("  pip install requests beautifulsoup4")
    sys.exit(1)

try:
    import google.generativeai as genai
    HAS_GEMINI = True
except ImportError:
    HAS_GEMINI = False


# ──────────────────────────────────────────────
# Configuration
# ──────────────────────────────────────────────

DMOJ_API_BASE = "https://dmoj.ca/api/v2"
DMOJ_PROBLEM_PAGE = "https://dmoj.ca/problem/{code}"
USER_AGENT = "NexusCode-ProblemImporter/2.0"
DEFAULT_DELAY = 1.0

DIFFICULTY_MAP = {
    "easy": {"min": 1, "max": 5, "nexus": "Low"},
    "medium": {"min": 6, "max": 15, "nexus": "Mid"},
    "hard": {"min": 16, "max": 999, "nexus": "High"},
}


# ──────────────────────────────────────────────
# Gemini AI Rephraser
# ──────────────────────────────────────────────

class GeminiRephraser:
    """Uses Gemini AI to rephrase problem titles and descriptions."""

    def __init__(self, api_key):
        if not HAS_GEMINI:
            raise ImportError("google-generativeai not installed. Run: pip install google-generativeai")
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel("gemini-2.0-flash")
        self._call_count = 0

    def rephrase_problem(self, title, description, input_desc, output_desc, hint=""):
        """Rephrase a problem's text content using Gemini AI."""
        self._call_count += 1

        prompt = f"""You are rephrasing a competitive programming problem for a different online judge platform called NexusCode.
Rephrase the following problem to make it original while preserving the exact same logic, constraints, and requirements.

RULES:
- Change the storyline/narrative but keep the algorithmic problem identical
- Use different variable names and character names
- Keep all numerical constraints exactly the same
- Keep mathematical formulas exactly the same
- Output clean HTML (use <p>, <ul>, <li>, <code>, <strong> tags)
- Do NOT include sample I/O in the description
- Do NOT include any nav links, submission links, or editorial links
- Do NOT include solution code
- Keep it concise — no unnecessary filler

ORIGINAL TITLE: {title}

ORIGINAL DESCRIPTION:
{description}

ORIGINAL INPUT SPECIFICATION:
{input_desc}

ORIGINAL OUTPUT SPECIFICATION:
{output_desc}

{"ORIGINAL HINT: " + hint if hint else ""}

Respond in EXACTLY this JSON format (no markdown code fences, just raw JSON):
{{
  "title": "rephrased title here",
  "description": "rephrased description HTML here",
  "input_description": "rephrased input spec HTML here",
  "output_description": "rephrased output spec HTML here",
  "hint": "rephrased hint HTML here or empty string"
}}"""

        try:
            response = self.model.generate_content(prompt)
            text = response.text.strip()

            # Strip markdown code fences if present
            if text.startswith("```"):
                text = re.sub(r"^```(?:json)?\s*", "", text)
                text = re.sub(r"\s*```$", "", text)

            result = json.loads(text)
            return result
        except Exception as e:
            print(f"    ⚠ AI rephrase failed: {e}")
            return None


# ──────────────────────────────────────────────
# API Client
# ──────────────────────────────────────────────

class DMOJClient:
    """Client for DMOJ API v2 and HTML scraping."""

    def __init__(self, delay=DEFAULT_DELAY):
        self.session = requests.Session()
        self.session.headers.update({"User-Agent": USER_AGENT})
        self.delay = delay
        self._last_request_time = 0

    def _rate_limit(self):
        elapsed = time.time() - self._last_request_time
        if elapsed < self.delay:
            time.sleep(self.delay - elapsed)
        self._last_request_time = time.time()

    def _get(self, url):
        self._rate_limit()
        try:
            resp = self.session.get(url, timeout=30)
            resp.raise_for_status()
            return resp
        except requests.RequestException as e:
            print(f"  ⚠ Request failed for {url}: {e}")
            return None

    def fetch_problem_list(self):
        all_problems = []
        page = 1
        while True:
            print(f"  Fetching problem list page {page}...")
            resp = self._get(f"{DMOJ_API_BASE}/problems?page={page}")
            if resp is None:
                break
            data = resp.json().get("data", {})
            problems = data.get("objects", [])
            all_problems.extend(problems)
            if not data.get("has_more", False):
                break
            page += 1
        public = [p for p in all_problems if p.get("is_public", False)]
        print(f"  Found {len(public)} public problems total.")
        return public

    def fetch_problem_detail(self, code):
        resp = self._get(f"{DMOJ_API_BASE}/problem/{code}")
        if resp is None:
            return None
        return resp.json().get("data", {}).get("object", {})

    def scrape_problem_page(self, code):
        resp = self._get(DMOJ_PROBLEM_PAGE.format(code=code))
        if resp is None:
            return None
        return resp.text


# ──────────────────────────────────────────────
# HTML Parser (v2 - Fixed)
# ──────────────────────────────────────────────

class ProblemParser:
    """Parse DMOJ problem HTML — properly splits description, I/O specs, and samples."""

    # Headers that indicate input specification
    INPUT_HEADERS = {"input specification", "input", "input format"}
    # Headers that indicate output specification
    OUTPUT_HEADERS = {"output specification", "output", "output format"}
    # Headers for sample input
    SAMPLE_INPUT_HEADERS = {"sample input", "input for sample", "sample input 1",
                            "sample input 2", "sample input 3", "sample input 4"}
    # Headers for sample output
    SAMPLE_OUTPUT_HEADERS = {"sample output", "output for sample", "output for sample input",
                             "output for sample input 1", "output for sample input 2",
                             "output for sample input 3", "output for sample input 4",
                             "sample output 1", "sample output 2", "sample output 3"}
    # Headers for hints/explanations
    HINT_HEADERS = {"explanation", "hint", "note", "notes", "explanation of output",
                    "explanation of output for sample input 1",
                    "explanation of output for sample input 2"}
    # Headers to skip entirely (noise)
    SKIP_HEADERS = {"example solutions", "python 2", "python 3", "java", "c++",
                    "c", "turing", "algol 68", "scala", "rust", "pascal",
                    "submit solution", "all submissions", "best submissions",
                    "comments", "read editorial"}

    @staticmethod
    def parse(page_html, code):
        """Parse a DMOJ problem page and extract clean sections."""
        soup = BeautifulSoup(page_html, "html.parser")

        # Find the problem content — DMOJ uses class="content-description"
        content_div = soup.find("div", class_="content-description")
        if not content_div:
            content_div = soup.find("div", id="content-body")
        if not content_div:
            print(f"  ⚠ Could not find content div for {code}")
            return ProblemParser._empty_result()

        # Remove nav/action links at the top
        for link_p in content_div.find_all("p"):
            text = link_p.get_text(strip=True)
            if any(x in text for x in ["Submit solution", "View as PDF", "All submissions",
                                        "Best submissions", "Read editorial"]):
                link_p.decompose()

        # Split by all header tags (h2-h6)
        sections = ProblemParser._split_sections(content_div)

        result = {
            "description": "",
            "input_description": "",
            "output_description": "",
            "samples": [],
            "hint": "",
        }

        desc_parts = []
        current_sample_input = None

        for header_text, section_elements in sections:
            h_lower = header_text.lower().strip()
            # Remove trailing colons, numbers
            h_clean = re.sub(r'[\s:]+$', '', h_lower)
            h_clean = re.sub(r'\s*\d+$', '', h_clean).strip()

            section_html = ProblemParser._elements_to_html(section_elements)
            section_text = ProblemParser._elements_to_text(section_elements)

            # Skip noise sections
            if any(skip in h_lower for skip in ProblemParser.SKIP_HEADERS):
                continue

            # Input specification
            if h_clean in ProblemParser.INPUT_HEADERS or h_clean == "input specification":
                result["input_description"] = ProblemParser._clean_html(section_html)

            # Output specification
            elif h_clean in ProblemParser.OUTPUT_HEADERS or h_clean == "output specification":
                result["output_description"] = ProblemParser._clean_html(section_html)

            # Sample input
            elif any(h_lower.startswith(si) for si in ProblemParser.SAMPLE_INPUT_HEADERS) or \
                 ("sample" in h_lower and "input" in h_lower):
                sample_text = ProblemParser._extract_pre_text(section_elements)
                if sample_text:
                    current_sample_input = sample_text

            # Sample output
            elif any(h_lower.startswith(so) for so in ProblemParser.SAMPLE_OUTPUT_HEADERS) or \
                 ("sample" in h_lower and "output" in h_lower) or \
                 ("output" in h_lower and "sample" in h_lower):
                sample_text = ProblemParser._extract_pre_text(section_elements)
                if sample_text and current_sample_input:
                    result["samples"].append({
                        "input": current_sample_input,
                        "output": sample_text,
                    })
                    current_sample_input = None

            # Hints / explanations
            elif any(h_lower.startswith(hh) for hh in ProblemParser.HINT_HEADERS):
                hint_html = ProblemParser._clean_html(section_html)
                if result["hint"]:
                    result["hint"] += "\n" + hint_html
                else:
                    result["hint"] = hint_html

            # Preamble / main description
            elif header_text == "":
                desc_parts.append(ProblemParser._clean_html(section_html))

            # Other headers → include in description
            else:
                # Skip if it looks like a contest name header
                if any(x in h_lower for x in ["canadian computing", "contest", "challenge", "round"]):
                    desc_parts.append(ProblemParser._clean_html(section_html))
                else:
                    desc_parts.append(ProblemParser._clean_html(section_html))

        result["description"] = "\n".join(p for p in desc_parts if p.strip())

        # Fallback: try to extract samples from all <pre> blocks
        if not result["samples"]:
            result["samples"] = ProblemParser._extract_samples_fallback(content_div)

        # Ensure fields have HTML wrapping
        for key in ["description", "input_description", "output_description", "hint"]:
            val = result[key].strip()
            if val and not val.startswith("<"):
                result[key] = f"<p>{val}</p>"
            else:
                result[key] = val

        return result

    @staticmethod
    def _split_sections(content_div):
        """Split content into (header_text, [elements]) pairs based on h2-h6 tags.
        
        DMOJ nests everything inside a child <div> within content-description,
        so we need to find the right container with headers first.
        """
        # Find the actual container with h3/h4 headers
        # DMOJ structure: content-description > div > (h4, p, pre, ...)
        target = content_div
        
        # Check if headers are in a child div rather than direct children
        direct_headers = content_div.find_all(['h3', 'h4', 'h5'], recursive=False)
        if not direct_headers:
            # Look for the first child div that contains headers
            for child_div in content_div.find_all('div', recursive=False):
                nested_headers = child_div.find_all(['h3', 'h4', 'h5'], recursive=False)
                if nested_headers:
                    target = child_div
                    break
        
        sections = []
        current_header = ""
        current_elements = []

        for child in target.children:
            if isinstance(child, NavigableString):
                text = str(child).strip()
                if text:
                    current_elements.append(child)
                continue

            if child.name in ['h2', 'h3', 'h4', 'h5', 'h6']:
                # Save previous section
                if current_elements or current_header:
                    sections.append((current_header, current_elements))
                current_header = child.get_text(strip=True)
                current_elements = []
            else:
                current_elements.append(child)

        # Save last section
        if current_elements or current_header:
            sections.append((current_header, current_elements))

        return sections

    @staticmethod
    def _elements_to_html(elements):
        """Convert a list of BS4 elements to an HTML string."""
        return "".join(str(el) for el in elements).strip()

    @staticmethod
    def _elements_to_text(elements):
        """Convert a list of BS4 elements to plain text."""
        parts = []
        for el in elements:
            if isinstance(el, NavigableString):
                parts.append(str(el))
            else:
                parts.append(el.get_text())
        return "".join(parts).strip()

    @staticmethod
    def _extract_pre_text(elements):
        """Extract text from the first unique <pre> block in elements."""
        seen = set()
        for el in elements:
            if isinstance(el, NavigableString):
                continue
            pres = el.find_all("pre") if el.name != "pre" else [el]
            for pre in pres:
                text = pre.get_text().strip()
                if text and text not in seen:
                    seen.add(text)
                    return text
        return None

    @staticmethod
    def _clean_html(html_str):
        """Clean HTML: remove DMOJ-specific elements, fix image paths, etc."""
        if not html_str:
            return ""

        soup = BeautifulSoup(html_str, "html.parser")

        # Convert DMOJ math images to text representations
        for img in soup.find_all("img", class_="tex-image"):
            alt = img.get("alt", "")
            if alt:
                # Replace img with its alt text in a <code> tag
                code_tag = soup.new_tag("code")
                code_tag.string = alt
                img.replace_with(code_tag)

        # Fix relative image URLs
        for img in soup.find_all("img"):
            src = img.get("src", "")
            if src.startswith("//"):
                img["src"] = "https:" + src

        # Remove DMOJ-specific inline-math wrapper spans (keep content)
        for span in soup.find_all("span", class_="inline-math"):
            span.unwrap()
        for span in soup.find_all("span", class_="display-math"):
            span.unwrap()

        # Remove empty tags
        for tag in soup.find_all():
            if not tag.get_text(strip=True) and tag.name not in ['br', 'hr', 'img']:
                tag.decompose()

        result = str(soup).strip()
        return result

    @staticmethod
    def _extract_samples_fallback(content_div):
        """Fallback: pair consecutive unique <pre> blocks as input/output."""
        samples = []
        pres = content_div.find_all("pre")
        unique = []
        seen = set()
        for pre in pres:
            text = pre.get_text().strip()
            if text and text not in seen:
                unique.append(text)
                seen.add(text)
        for i in range(0, len(unique) - 1, 2):
            samples.append({"input": unique[i], "output": unique[i + 1]})
        return samples

    @staticmethod
    def _empty_result():
        return {
            "description": "",
            "input_description": "",
            "output_description": "",
            "samples": [],
            "hint": "",
        }


# ──────────────────────────────────────────────
# Difficulty Mapping
# ──────────────────────────────────────────────

def map_difficulty(points):
    if points is None:
        return "Mid"
    if points <= 5:
        return "Low"
    elif points <= 15:
        return "Mid"
    else:
        return "High"


def filter_problems(problems, difficulty=None, tags=None):
    filtered = []
    for p in problems:
        points = p.get("points", 0) or 0
        if difficulty and difficulty != "mixed":
            d = DIFFICULTY_MAP.get(difficulty)
            if d and not (d["min"] <= points <= d["max"]):
                continue
        if tags:
            problem_types = [t.lower() for t in p.get("types", [])]
            tag_list = [t.strip().lower() for t in tags.split(",")]
            if not any(tag in problem_types for tag in tag_list):
                continue
        filtered.append(p)
    return filtered


def generate_display_id(index):
    return f"NC-{index:04d}"


# ──────────────────────────────────────────────
# Main Scraper
# ──────────────────────────────────────────────

def scrape_problems(args):
    client = DMOJClient(delay=args.delay)

    # Initialize AI rephraser if key provided
    rephraser = None
    if args.gemini_key and not args.no_ai:
        try:
            rephraser = GeminiRephraser(args.gemini_key)
            print("  ✓ Gemini AI rephraser initialized")
        except Exception as e:
            print(f"  ⚠ Could not initialize Gemini: {e}")
            print("  → Continuing without AI rephrasing")

    # Step 1: Fetch problem list
    print("━" * 60)
    print("Step 1: Fetching problem list from DMOJ API...")
    print("━" * 60)
    all_problems = client.fetch_problem_list()
    if not all_problems:
        print("ERROR: No problems fetched.")
        return []

    # Step 2: Filter
    print(f"\nStep 2: Filtering (difficulty='{args.difficulty}', tags='{args.tags or 'any'}')...")
    filtered = filter_problems(all_problems, args.difficulty, args.tags)
    print(f"  {len(filtered)} problems match filters.")
    selected = filtered[:args.count]
    print(f"  Selected {len(selected)} for scraping.")

    # Step 3: Scrape each problem
    print(f"\nStep 3: Scraping {len(selected)} problems...")
    print("━" * 60)
    results = []
    ai_success = 0
    ai_fail = 0

    for i, prob in enumerate(selected):
        code = prob["code"]
        name = prob["name"]
        print(f"\n[{i + 1}/{len(selected)}] {code}: {name}")

        # API detail
        print(f"  → API detail...")
        detail = client.fetch_problem_detail(code)
        if detail is None:
            print(f"  ⚠ Skipping (API failed)")
            continue

        time_limit = detail.get("time_limit", 2.0)
        memory_limit_kb = detail.get("memory_limit", 262144)
        memory_limit_mb = memory_limit_kb // 1024

        # Scrape HTML
        print(f"  → Scraping HTML...")
        page_html = client.scrape_problem_page(code)
        if page_html is None:
            print(f"  ⚠ Skipping (scrape failed)")
            continue

        parsed = ProblemParser.parse(page_html, code)

        # AI Rephrasing
        title = name
        desc = parsed["description"]
        inp_desc = parsed["input_description"]
        out_desc = parsed["output_description"]
        hint_text = parsed["hint"]

        if rephraser and not args.dry_run:
            print(f"  → AI rephrasing...")
            # Use plain text for AI input
            soup_desc = BeautifulSoup(desc, "html.parser")
            soup_inp = BeautifulSoup(inp_desc, "html.parser")
            soup_out = BeautifulSoup(out_desc, "html.parser")
            soup_hint = BeautifulSoup(hint_text, "html.parser")

            ai_result = rephraser.rephrase_problem(
                title=name,
                description=soup_desc.get_text(),
                input_desc=soup_inp.get_text(),
                output_desc=soup_out.get_text(),
                hint=soup_hint.get_text()
            )

            if ai_result:
                title = ai_result.get("title", name)
                desc = ai_result.get("description", desc)
                inp_desc = ai_result.get("input_description", inp_desc)
                out_desc = ai_result.get("output_description", out_desc)
                hint_text = ai_result.get("hint", hint_text) or ""
                ai_success += 1
                print(f"  ✓ AI: \"{title}\"")
            else:
                ai_fail += 1

        # Build result
        points = prob.get("points", 0) or 0
        difficulty = map_difficulty(points)

        problem_data = {
            "display_id": generate_display_id(i + 1),
            "title": title,
            "original_title": name,
            "description": desc,
            "input_description": inp_desc,
            "output_description": out_desc,
            "samples": parsed["samples"],
            "test_cases": parsed["samples"],
            "hint": hint_text,
            "time_limit": int(time_limit * 1000),
            "memory_limit": max(memory_limit_mb, 256),
            "difficulty": difficulty,
            "tags": prob.get("types", []),
            "source": f"DMOJ - {code}",
            "dmoj_code": code,
            "dmoj_points": points,
            "dmoj_group": prob.get("group", ""),
            "languages": ["C", "C++", "Java", "Python3"],
            "rule_type": "ACM",
        }

        n_samples = len(parsed["samples"])
        has_input = bool(inp_desc.strip())
        has_output = bool(out_desc.strip())
        print(f"  ✓ {difficulty} | {n_samples} samples | input_spec:{'✓' if has_input else '✗'} output_spec:{'✓' if has_output else '✗'}")

        if args.dry_run:
            print(f"  [DRY] Title: \"{title}\"")
            if parsed["samples"]:
                s = parsed["samples"][0]
                print(f"  [DRY] Sample: in={repr(s['input'][:60])} out={repr(s['output'][:60])}")

        results.append(problem_data)

    return results, ai_success, ai_fail


# ──────────────────────────────────────────────
# Entry Point
# ──────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="DMOJ Problem Scraper v2 — with AI rephrasing",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("--count", type=int, default=50)
    parser.add_argument("--difficulty", choices=["easy", "medium", "hard", "mixed"], default="mixed")
    parser.add_argument("--tags", type=str, default=None)
    parser.add_argument("--output", type=str, default="problems.json")
    parser.add_argument("--delay", type=float, default=DEFAULT_DELAY)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--gemini-key", type=str, default=None, help="Gemini API key for AI rephrasing")
    parser.add_argument("--no-ai", action="store_true", help="Disable AI rephrasing even if key is provided")

    args = parser.parse_args()

    print("╔══════════════════════════════════════════════════════════╗")
    print("║       DMOJ Problem Scraper v2 — NexusCode              ║")
    print("╠══════════════════════════════════════════════════════════╣")
    print(f"║  Count:      {args.count:<43}║")
    print(f"║  Difficulty:  {args.difficulty:<42}║")
    print(f"║  Tags:        {(args.tags or 'any'):<42}║")
    print(f"║  AI:          {'Gemini ✓' if (args.gemini_key and not args.no_ai) else 'Disabled':<42}║")
    print(f"║  Output:      {args.output:<42}║")
    print(f"║  Dry Run:     {str(args.dry_run):<42}║")
    print("╚══════════════════════════════════════════════════════════╝\n")

    results, ai_ok, ai_fail = scrape_problems(args)

    # Summary
    print("\n" + "━" * 60)
    print("Summary")
    print("━" * 60)
    print(f"  Total scraped:  {len(results)} problems")

    if results:
        diffs = {}
        total_samples = 0
        has_input = 0
        has_output = 0
        for r in results:
            diffs[r["difficulty"]] = diffs.get(r["difficulty"], 0) + 1
            total_samples += len(r["samples"])
            if r["input_description"].strip():
                has_input += 1
            if r["output_description"].strip():
                has_output += 1

        for d, c in sorted(diffs.items()):
            print(f"    {d}: {c}")
        print(f"  Test cases:     {total_samples} (avg {total_samples / len(results):.1f}/problem)")
        print(f"  Has input spec: {has_input}/{len(results)}")
        print(f"  Has output spec:{has_output}/{len(results)}")
        if args.gemini_key and not args.no_ai:
            print(f"  AI rephrased:   {ai_ok} ✓ / {ai_fail} ✗")

    if not args.dry_run and results:
        os.makedirs(os.path.dirname(args.output) if os.path.dirname(args.output) else ".", exist_ok=True)
        with open(args.output, "w", encoding="utf-8") as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
        print(f"\n  ✓ Written to {args.output} ({os.path.getsize(args.output) / 1024:.1f} KB)")
    elif args.dry_run:
        print("\n  [DRY RUN] No file written.")

    print("\nDone! 🎉")


if __name__ == "__main__":
    main()
