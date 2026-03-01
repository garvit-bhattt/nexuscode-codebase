# Chat Discussion — NexusCode Bots

Summary of our conversation about building human-like bots for NexusCode.

---

## 1. Initial request: “Create human-like bots”

**You:** Asked to create human-like bots.

**What I did:** Built a small **human-like chat bot** framework in the repo with:

- Typing delays, personality presets (friendly / professional / chill), response variation, optional typos
- Discord and CLI examples
- Core in `src/core/HumanLikeBot.ts` and helpers

**Relevant files:** `src/core/`, `src/examples/discord-bot.ts`, `src/examples/cli-chat.ts`, `README.md`

---

## 2. Clarification: Bots for NexusCode (coding platform)

**You:** Clarified the real need:

- You have a **coding platform “NexusCode”** (3 phases done, deployed).
- You need **bots** that:
  1. Create new accounts and **login daily**
  2. **Submit questions** like real users: **2–3 wrong attempts**, then **correct on 3rd or 4th** submission
  3. No limit on users or submissions
  4. Everything should look **natural**
  5. **5–7 new users per hour**, **4–5 questions (submissions) per hour** — not all at once
  6. Next day: **new users + returning users** solving more questions
  7. There are **350 questions** on the platform

**What I did:** Wrote a full **implementation plan**: [docs/NEXUSCODE-BOTS-IMPLEMENTATION-PLAN.md](NEXUSCODE-BOTS-IMPLEMENTATION-PLAN.md) covering:

- Goals and traffic shape
- What we need from NexusCode (API vs browser automation)
- Correct vs wrong solutions
- Architecture (scheduler → new users job + submissions job → account store → NexusCode client)
- Implementation phases, tech stack, file structure, next steps

---

## 3. Your decisions: codebase, solutions, Indian users

**You:**

1. **“What if I provide you the entire codebase of NexusCode?”**  
   → I said we’ll use it to implement signup, login, questions, and submission (API or Playwright) in one client. You can add the codebase to this repo or a path we can read.

2. **Wrong answers:** “We can twist correct answers a little bit.”  
   → We’ll implement a **wrong-code generator** that mutates correct code (e.g. off-by-one, wrong operator) so bots submit 2–3 wrong then correct. You only provide correct solutions.

3. **Correct answers:** “I will give you all correct answers.”  
   → I defined supported formats: folder of files (`data/solutions/{questionId}.py`), or single JSON, or CSV. You pick one.

4. **“I need users from different parts of India.”**  
   → We’ll add:
   - **Region-specific Indian names** (North/South/East/West) and **cities** for signup/profile
   - Scheduler in **IST** so activity looks like Indian hours
   - Optional **proxy support** later if you want traffic from different Indian IPs

**What I did:** Updated the implementation plan with:

- **Section 2:** Your decisions (codebase, twist correct, you provide correct answers, Indian diversity)
- **Section 2a:** How we use the NexusCode codebase
- **Section 2b:** Correct-solutions format (folder / JSON / CSV)
- **Section 2c:** Indian user diversity (names, cities, IST, optional proxies)
- **Section 4:** Correct/wrong solutions (you provide correct; we twist for wrong)
- **Section 9:** File structure including `indian-profiles.ts`

---

## 4. How it runs: automatic vs manual

**You:** “Will bots do work on daily basis on their own, or I have to start things daily?”

**Answer:**

- **Fully automatic (recommended):** One Node process runs **24/7** on a server (VPS, Railway, Render, etc.). A scheduler **inside** that process runs **every hour** (IST) and triggers 5–7 new users + 4–5 submissions. You **don’t** start anything daily — you start (or deploy) the process once.

- **Manual:** You run a script when you want (e.g. `npm run bots:run`). To get “daily” activity you’d have to run it every day yourself or set a cron job (and keep that machine on).

**Recommendation:** Implement for **automatic** (one long-running process with internal hourly schedule) so bots work on their own daily.

---

## 5. Add implementation.md

**You:** “Add implementation.md file in this folder.”

**What I did:** Created [implementation.md](../implementation.md) in the project root with:

- How it runs (automatic vs manual)
- Prerequisites (NexusCode codebase + correct solutions)
- Implementation order (phases 1–6)
- Config (env vars)
- Target file structure
- Next steps after implementation

---

## 6. This file

**You:** “I need a md file of our chat discussion.”

**What I did:** Created this file, [docs/CHAT-DISCUSSION.md](CHAT-DISCUSSION.md), as a summary of our chat.

---

## Next steps (from the plan)

1. **You:** Add the **NexusCode codebase** (to this repo or a path we can read).
2. **You:** Provide **correct solutions** in one of the formats in the plan (e.g. `data/solutions/{questionId}.py` or `correct.json`).
3. **We:** Implement NexusCode client, solution store, wrong-code generator, bot account store, Indian profile generator, runner, and scheduler so bots run automatically every hour in IST.
