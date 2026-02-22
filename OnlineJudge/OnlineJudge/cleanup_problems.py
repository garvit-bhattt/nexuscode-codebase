"""
Cleanup and rephrase problem titles/descriptions in the NexusCode database.
Removes contest prefixes, DMOJ-specific HTML, and cleans up content.

Usage (inside Docker container):
    python manage.py shell < cleanup_problems.py
"""

import os
import re
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'oj.settings')
django.setup()

from problem.models import Problem


def clean_title(title):
    """Remove contest prefixes and clean up titles."""
    # Common patterns: "CCC '14 J1 - Triangle Times" -> "Triangle Times"
    # "DMOPC '14 Contest 2 P6 - Selective Cutting" -> "Selective Cutting"
    # "ECOO '13 R1 P1 - Take a Number" -> "Take a Number"
    # "Mock ECOO '14 P1 - Do You Want..." -> "Do You Want..."
    # "COCI '14 Contest 2 #5 Šuma" -> "Šuma"
    # "GFSSOC '14 Winter J1 - Flying Plushies" -> "Flying Plushies"
    # "MMCC '14 P2 - Kirito" -> "Kirito"

    patterns = [
        # "CCC '14 J1 - Title" or "CCC '10 S5 - Title"
        r"^(?:CCC|COCI|ECOO|DMOPC|GFSSOC|MMCC|IOI|USACO|BOI|APIO|CEOI|JOI|NOI|Mock\s+\w+)\s*['\u2019]\d+\s*(?:Contest\s*\d+\s*)?(?:R\d+\s*)?(?:[#PSJ]\d+\s*)?(?:Winter\s+)?(?:[PSJ]\d+\s*)?[-\u2013\u2014:]\s*",
        # "DMOPC '14 Contest 3 P1 - Title"
        r"^(?:DMOPC|GFSSOC)\s*['\u2019]\d+\s+(?:Contest\s+\d+\s+)?(?:Winter\s+)?[PSJ]\d+\s*[-\u2013\u2014:]\s*",
    ]

    cleaned = title
    for pattern in patterns:
        cleaned = re.sub(pattern, "", cleaned, flags=re.IGNORECASE)

    # If we stripped everything or got too short, keep original
    if len(cleaned.strip()) < 3:
        cleaned = title

    return cleaned.strip()


def clean_description(desc):
    """Remove DMOJ-specific HTML elements and references."""
    if not desc:
        return desc

    # Remove DMOJ user rating spans: <span class="rating rate-..."><a href="/user/...">Username</a></span>
    desc = re.sub(
        r'<span class="rating[^"]*">\s*<a href="/user/[^"]*">[^<]*</a>\s*</span>',
        lambda m: re.search(r'>([^<]*)</a>', m.group()).group(1) if re.search(r'>([^<]*)</a>', m.group()) else '',
        desc
    )

    # Remove DMOJ internal links but keep text: <a href="/problem/...">text</a> -> text
    desc = re.sub(r'<a href="(?:https?://dmoj\.ca)?/(?:problem|user|contest)/[^"]*">(.*?)</a>', r'\1', desc)

    # Remove hidden tex-text spans (DMOJ math rendering artifacts)
    desc = re.sub(r'<span class="tex-text"[^>]*>.*?</span>', '', desc, flags=re.DOTALL)

    # Clean up DMOJ-specific code blocks with tex rendering
    # Keep the <code> content but remove the duplicated tex spans
    desc = re.sub(r'<code>([^<]*)</code>\s*<span class="tex-text"[^>]*>[^<]*</span>', r'<code>\1</code>', desc)

    # Remove empty paragraphs
    desc = re.sub(r'<p>\s*</p>', '', desc)

    # Clean up excessive whitespace
    desc = re.sub(r'\n{3,}', '\n\n', desc)

    return desc.strip()


def main():
    problems = Problem.objects.filter(_id__startswith='NC-').order_by('_id')
    total = problems.count()
    updated = 0

    print(f"\n{'='*60}")
    print(f"  Problem Content Cleanup - NexusCode")
    print(f"  Processing {total} problems")
    print(f"{'='*60}\n")

    for i, problem in enumerate(problems):
        original_title = problem.title
        new_title = clean_title(original_title)
        new_desc = clean_description(problem.description)
        new_hint = clean_description(problem.hint) if problem.hint else problem.hint
        new_input = clean_description(problem.input_description) if problem.input_description else problem.input_description
        new_output = clean_description(problem.output_description) if problem.output_description else problem.output_description

        changed = False
        if new_title != original_title:
            problem.title = new_title
            changed = True
        if new_desc != problem.description:
            problem.description = new_desc
            changed = True
        if new_hint != problem.hint:
            problem.hint = new_hint
            changed = True
        if new_input != problem.input_description:
            problem.input_description = new_input
            changed = True
        if new_output != problem.output_description:
            problem.output_description = new_output
            changed = True

        if changed:
            problem.save()
            updated += 1
            if new_title != original_title:
                print(f"  [{i+1}/{total}] {problem._id}: \"{original_title}\" -> \"{new_title}\"")
            else:
                print(f"  [{i+1}/{total}] {problem._id}: description cleaned")
        else:
            print(f"  [{i+1}/{total}] {problem._id}: no changes needed")

    print(f"\n{'='*60}")
    print(f"  Cleanup Complete!")
    print(f"  Updated: {updated}/{total} problems")
    print(f"{'='*60}\n")


if __name__ == "__main__":
    main()

# Also runnable via: exec(open('cleanup_problems.py').read())
main()
