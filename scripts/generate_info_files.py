#!/usr/bin/env python3
"""
Generate missing 'info' files for test case directories.

Each test case directory should contain an 'info' JSON file describing
the test cases (input/output files). Some directories were imported
without this file, causing the judge server to fall back to a slower
runtime reconstruction or fail with System Error.

This script scans all test case directories and generates the 'info' file
for any that are missing it, matching the exact format the judge expects.
"""

import hashlib
import json
import os
import sys

TEST_CASE_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "OnlineJudge", "data", "test_case"
)


def sort_key(file_name):
    """Natural sort key: numeric stems first, then alphabetical."""
    stem = os.path.splitext(file_name)[0]
    try:
        return (0, int(stem))
    except ValueError:
        return (1, stem)


def build_info(case_dir):
    """Build the test case info dict from .in/.out files in the directory."""
    # Only look at direct children (not subdirectories like leetcode_*_test_cases)
    all_files = [f for f in os.listdir(case_dir) if os.path.isfile(os.path.join(case_dir, f))]
    
    input_files = sorted(
        [f for f in all_files if f.endswith(".in")],
        key=sort_key
    )

    if not input_files:
        return None  # No test cases to build

    test_cases = {}
    for input_name in input_files:
        case_id = os.path.splitext(input_name)[0]
        input_path = os.path.join(case_dir, input_name)
        output_name = case_id + ".out"
        output_path = os.path.join(case_dir, output_name)

        item = {
            "input_name": input_name,
            "input_size": os.path.getsize(input_path),
        }

        if os.path.exists(output_path):
            with open(output_path, "rb") as f:
                output_data = f.read()
            item["output_name"] = output_name
            item["output_size"] = len(output_data)
            item["output_md5"] = hashlib.md5(output_data).hexdigest()
            item["stripped_output_md5"] = hashlib.md5(output_data.rstrip()).hexdigest()
        else:
            # No output file — skip this test case
            continue

        test_cases[str(case_id)] = item

    if not test_cases:
        return None

    return {
        "spj": False,
        "test_cases": test_cases
    }


def main():
    if not os.path.isdir(TEST_CASE_DIR):
        print(f"ERROR: Test case directory not found: {TEST_CASE_DIR}", file=sys.stderr)
        sys.exit(1)

    dirs = sorted(os.listdir(TEST_CASE_DIR))
    generated = 0
    skipped = 0
    errors = 0

    for name in dirs:
        case_dir = os.path.join(TEST_CASE_DIR, name)
        if not os.path.isdir(case_dir):
            continue

        info_path = os.path.join(case_dir, "info")
        if os.path.exists(info_path):
            skipped += 1
            continue

        try:
            info = build_info(case_dir)
            if info is None:
                # No valid .in/.out pairs found
                skipped += 1
                continue

            with open(info_path, "w") as f:
                json.dump(info, f)
            generated += 1
        except Exception as e:
            print(f"ERROR generating info for {name}: {e}", file=sys.stderr)
            errors += 1

    print(f"\nDone!")
    print(f"  Generated: {generated}")
    print(f"  Skipped (already exists or no test files): {skipped}")
    print(f"  Errors: {errors}")
    print(f"  Total dirs scanned: {generated + skipped + errors}")


if __name__ == "__main__":
    main()
