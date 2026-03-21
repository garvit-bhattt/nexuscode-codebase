# [NEW] Push After Every Prompt Workflow

---
description: Ensure all changes are pushed to remote after every prompt
---

// turbo-all
1. **Identify Changes**: Check for ANY modifications, even single-word changes, across the entire project.
2. **Commit Style**: Use descriptive commit messages (e.g., "Add: workflow for automatic pushing").
3. **Stage and Commit**: Stage all modified files and commit them.
4. **Push to main**: Always push directly to the `main` branch.
5. **Final Action**: Execute this workflow after every prompt before calling `notify_user` or concluding.
