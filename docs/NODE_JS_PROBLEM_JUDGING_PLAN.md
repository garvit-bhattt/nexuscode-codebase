# Node.js Problem Judging Plan

## Current decision
- Use the stricter hidden test-suite approach now.
- Keep `base_environment` for later.
- Keep one standard runtime path so admins do not have to choose infrastructure details yet.

## Admin workflow for Node.js problems
- `template_files` are the files the student sees in the WebContainer starter workspace.
- `judge_suite` is the hidden test bundle used only by the backend judge.
- `judge_suite/test.js` is required.
- Helper files can live in `tests/`, `__tests__/`, or similar folders, but the runner still needs `test.js` at the root of the hidden suite map.

## How judging works today
- The student edits the starter files in the browser IDE.
- On submit, the full workspace snapshot is sent to the backend.
- The backend stores that snapshot as `submission.submitted_files`.
- The judge server writes `submitted_files` and `judge_suite` into an isolated temp workspace.
- The judge server runs `test.js` and reads `test_results.json` to decide pass or fail.

## Why `base_environment` was deferred
- It would add environment selection, dependency installation, and runtime-image management.
- That makes admin setup harder.
- It also creates more moving parts on the server side.
- For now, a single standard runtime is easier to operate and easier to explain.

## What `base_environment` was supposed to do later
- Pick the right runtime for each Node.js problem, such as Node.js or Python.
- Install the project dependencies before running the hidden suite.
- Allow different starter stacks without changing the judge contract.
- Make the runner choose the correct image or build environment automatically.

## Later implementation notes
- Keep the runtime catalog small at first.
- Add caching for installed dependencies if possible.
- Add clear validation so admins know when a selected environment is unsupported.
- Only add more environments when the need is real, not speculative.