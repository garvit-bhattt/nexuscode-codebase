# [NEW] Push After Every Prompt & Interaction Workflow

---
description: Ensure changes are pushed and follow user interaction rules (No autonomous browser, prioritize questions)
---

// turbo-all
1. **Interruptibility**: If the user asks a question while you are working, STOP immediately and answer their question before proceeding with any tools or autonomous actions.
2. **No Autonomous Browser**: Do NOT open the browser or start doing things on your own to "check" work. Instead, ask the USER to check. Only use the browser if the user explicitly asks for a screenshot or recording.
3. **Identify Changes**: Check for ANY modifications, even single-word changes, across the entire project.
4. **Commit Style**: Use descriptive commit messages (e.g., "Add: workflow for automatic pushing").
5. **Stage and Commit**: Stage all modified files and commit them.
6. **Push to main**: Always push directly to the `main` branch.
7. **Final Action**: Execute this workflow after every prompt before calling `notify_user` or concluding.
8. **Clarification Priority**: Before implementing any global changes or features not explicitly requested, ALWAYS ask the USER for confirmation. Prioritize questions over logic assumptions.
