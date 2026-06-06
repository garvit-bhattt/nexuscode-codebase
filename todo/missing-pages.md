# React Admin: Missing Legacy Pages TODO List

This checklist tracks the legacy Vue admin pages (`OnlineJudgeFE/src/pages/admin/views/`) that have not yet been ported to the React admin app (`OnlineJudgeFE-next/src/pages/admin/`).

## Summary

- **Legacy admin pages**: 32 Vue files
- **React admin pages**: 23 jsx files
- **Missing**: 9 pages
  - **5 truly missing & should be ported** (marked below)
  - **3 already covered by existing React pages** (no action needed)
  - **1 intentionally skipped** (no action needed)

---

## Truly Missing — To Port

- [ ] **1. `VivaAdmin.vue` → `AdminVivaAdmin.jsx`** (HIGH PRIORITY)
  * **Source**: `OnlineJudgeFE/src/pages/admin/views/viva/VivaAdmin.vue` (609 lines)
  * **Action**: Port the comprehensive AI Viva System admin panel.
  * **Details**: 5-tab interface — Dashboard (stats + sessions), Schedule Viva, Mentors, Open Sessions, Question Bank, Configuration (API keys, prompts, rubric).
  * **Note**: Heavily overlaps with `VivaDashboard.jsx`, `VivaCreate.jsx`, and `VivaMentors.jsx`. May be partially built already.

- [ ] **2. `PruneTestCase.vue` → `AdminPruneTestCase.jsx`**
  * **Source**: `OnlineJudgeFE/src/pages/admin/views/general/PruneTestCase.vue` (73 lines)
  * **Action**: Port the orphaned test-case cleanup utility.
  * **Details**: Simple table listing test cases not owned by any problem; supports individual delete + "Delete All" bulk action.
  * **API**: `api.getInvalidTestCaseList()`, `api.deleteInvalidTestCase(id)`.

- [ ] **3. `Conf.vue` → `AdminConf.jsx`**
  * **Source**: `OnlineJudgeFE/src/pages/admin/views/general/Conf.vue` (160 lines)
  * **Action**: Port the system configuration page.
  * **Details**: Two panels — SMTP Config (server, port, email, password, TLS, test email) and Website Config (base URL, name, footer, etc.).
  * **API**: `api.getSMTPConfig()`, `api.saveSMTPConfig()`, `api.testSMTPConfig()`, `api.getWebsiteConfig()`, `api.editWebsiteConfig()`.

- [ ] **4. `ImportAndExport.vue` → `AdminProblemImportExport.jsx`**
  * **Source**: `OnlineJudgeFE/src/pages/admin/views/problem/ImportAndExport.vue` (175 lines)
  * **Action**: Port the bulk problem import/export page.
  * **Details**: Search/select problems → download as JSON; upload JSON file → bulk-create problems.
  * **API**: `api.getProblemList()`, `api.exportProblems(problems)`, `api.importProblems(data)`.

- [ ] **5. `AdminIDEWorkspace.vue` → `AdminIDEWorkspace.jsx`** (LOW PRIORITY — very large)
  * **Source**: `OnlineJudgeFE/src/pages/admin/views/problem/AdminIDEWorkspace.vue` (707 lines)
  * **Action**: Port the full VSCode-style IDE for editing Node.js/WebContainer problems.
  * **Details**: File explorer, code editor, system terminal, and live preview panels. Toggleable panel layout. Sync to cloud, reset, close actions.
  * **API**: File CRUD on problem's WebContainer project, terminal command execution.

---

## Already Covered — No Action Needed

- [x] **`JudgeServer.vue`** → covered by `AdminServerMonitor.jsx`
  * Both show judge server list with status, CPU usage, task number, last heartbeat. Verify React version has the same functionality.

- [x] **`AddPublicProblem.vue`** → already integrated as dialog in `AdminContestProblems.jsx`
  * The "Add from Public Problem" button in the contest problems page uses `api.addAdminProblemFromPublic`.

- [x] **`ProblemTypePicker.vue`** → already integrated in `AdminProblemEditor.jsx`
  * The editor handles DSA / SQL / Project types via `problem_type` field (lines 51, 107–121, 296, 493).

---

## Intentionally Skipped — No Action Needed

- [x] **`Login.vue`** — uses existing app-wide login flow (no separate admin login needed).

---

## Verification Checklist After Porting

- [ ] All 5 new pages render correctly with live API data
- [ ] All CRUD operations (create, read, update, delete) work end-to-end
- [ ] Build passes with no errors
- [ ] Pages are routed correctly in `App.jsx`
- [ ] Sidebar/navigation links updated to point to new pages
- [ ] No console errors or 404s on the new pages
- [ ] Page count: React goes from 23 → 28 pages (5 added)
