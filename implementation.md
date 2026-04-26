# NexusCode Bots — Implementation

Practical implementation guide. Full plan: [docs/CHAT-DISCUSSION.md](docs/CHAT-DISCUSSION.md).

---

## How it runs

- **Fully automatic:** One long-running Node process with an **hourly scheduler** (IST). You run it once on a server (VPS, Railway, Render, etc.); bots create accounts and submit solutions every hour without you doing anything daily.
- **Manual:** Run a script when you want (e.g. `npm run bots:run`) to do one batch of work; for daily activity you’d need to run it daily or use a cron job.

We implement for **automatic** by default; the same code can be triggered manually if needed.

---

## Prerequisites (from you)

1. **NexusCode codebase** — In this repo or a path we can read, so we can implement signup, login, questions, and submission.
2. **Correct solutions** — All 350 answers in one of:
   - `data/solutions/{questionId}.py` (or `.js`, `.cpp`, etc.), or
   - `data/solutions/correct.json`: `[{ "questionId", "language", "code" }, ...]`

---

## Implementation order

| Phase | What                           | Output                                                                                                                                                         |
| ----- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | NexusCode client               | `src/nexuscode/client.ts`: `signup()`, `login()`, `getQuestions()`, `submit(questionId, code, language?)` + pass/fail. From your codebase (API or Playwright). |
| **2** | Solutions                      | `src/solutions/store.ts` (load correct from files/JSON), `src/solutions/wrong-generator.ts` (twist correct → wrong variants).                                  |
| **3** | Bot accounts + Indian profiles | `src/bots/account-store.ts` (create/list bots, track progress), `src/bots/indian-profiles.ts` (names + cities by region).                                      |
| **4** | Runner                         | `src/bots/runner.ts`: for one (bot, question), do 2–3 wrong submissions then correct, with random delays.                                                      |
| **5** | Scheduler                      | `src/bots/scheduler.ts`: every hour (IST), 5–7 new users + 4–5 submissions; spread within hour.                                                                |
| **6** | Config + entrypoint            | `src/config.ts`, `.env.example` (base URL, etc.), `npm run start` or `npm run bots:start` to run 24/7.                                                         |

---

## Config (env)

- `NEXUSCODE_BASE_URL` — Deployed or staging NexusCode URL.
- Optional: proxy URL(s) for Indian IP diversity later.
- Optional: feature flags (e.g. disable signup in prod until tested).

---

## File structure (target)

```
nexus-bots/
├── implementation.md          # this file
├── docs/
│   └── NEXUSCODE-BOTS-IMPLEMENTATION-PLAN.md
├── data/
│   └── solutions/             # your correct solutions (folder or correct.json)
├── src/
│   ├── nexuscode/
│   │   ├── client.ts
│   │   └── types.ts
│   ├── solutions/
│   │   ├── store.ts
│   │   └── wrong-generator.ts
│   ├── bots/
│   │   ├── account-store.ts
│   │   ├── indian-profiles.ts
│   │   ├── runner.ts
│   │   └── scheduler.ts
│   ├── config.ts
│   └── index.ts               # start scheduler (run 24/7)
└── package.json
```

---

## After implementation

1. Add NexusCode codebase and correct solutions.
2. Set env (e.g. `NEXUSCODE_BASE_URL`).
3. Run once: `npm run start` (or `bots:start`) on a server so it runs 24/7 — bots will work on their own daily.
4. Optionally run a single batch manually for testing.
