# React Problems Lobby Enhancements TODO List

Here is the checklist of enhancements to implement for the modern React Problems Lobby dashboard (`ProblemsLobbyWorkspace.jsx`):

- [ ] **1. Dynamic Tag Cloud Pill Bar**
  * **Action**: Fetch problem tags using `api.getProblemTagList()` and group them dynamically by prefix (e.g. `Step: ` vs. `Topic: `).
  * **Details**: Render a horizontal scrollable bar of glassmorphic tag pills below the main topic bar, with click-to-filter capability and a "Clear Filter" action.
  * **Benefit**: Enables users to filter by specific data structures or algorithms directly.

- [ ] **2. Dual View Mode (List vs. Card Grid)**
  * **Action**: Implement a view-toggle button matching the terracotta theme.
  * **Details**: Toggle between the current Problems Matrix list table and a new grid layout rendering each problem as a glassmorphic card.
  * **Benefit**: Enhances usability across varied device sizes.

- [ ] **3. Live Quest Progress Ring**
  * **Action**: Bind the daily quest progress ring (`2/3 solved today`) to count the user's actual accepted submissions for the current date.
  * **Details**: Query user submission counts from store/state and update the circular SVG progress dashoffset.
  * **Benefit**: Provides dynamic, accurate feedback for user activity.

- [ ] **4. Company Filtering Widget**
  * **Action**: Re-integrate the "Trending Companies" widget in the sidebar.
  * **Details**: Renders trending company tags (e.g., Google, Meta, Microsoft). Clicking a tag filters the Problems Matrix to show only that company's problems. Includes a company search input.
  * **Benefit**: Aids targeted preparation for company interviews.

- [ ] **5. Auto-Scrolling Pathway Carousel**
  * **Action**: Animate the study path cards at the top.
  * **Details**: Convert the grid cards into a smooth, horizontal sliding carousel that auto-scrolls and pauses on mouse hover.
  * **Benefit**: Modernizes visual hierarchy and saves vertical screen space.

- [ ] **6. Real-Time Submission Websocket / Polling Feeds**
  * **Action**: Replace mock submission feed logs in the sidebar.
  * **Details**: Wire the logs feed to the real public submissions websocket route (`/ws/submissions/`) or poll the public submissions list API.
  * **Benefit**: Makes the community activity feed fully live and functional.

- [ ] **7. Upcoming Contest Email Reminder Service**
  * **Action**: Implement a background worker or email microservice that queries registered user emails from the `contest_registration` table.
  * **Details**: When a contest is within a certain threshold of starting (e.g. 15 minutes before start time), send an automated email to all registered participants with a link to the arena.
  * **Benefit**: Enhances tournament participation rates and user retention.

- [ ] **8. SQL Custom Input Sandbox**
  * **Action**: Implement a workspace UI and execution engine matching DSA's custom input testing features.
  * **Details**: Let users input custom dataset snippets to verify intermediate SQL query outputs in the Console.
  * **Benefit**: Improves test debugging capabilities for database challenges.

- [ ] **9. SQL Run vs. Submit Isolation**
  * **Action**: Separate the query execution sandbox (Run) from the testcase evaluation/contest scoring (Submit) on the backend.
  * **Details**: Run should execute against a developer database instance sandbox, while Submit executes against the actual validation grading datasets and records scores.
  * **Benefit**: Insulates the main grading database from potential high-frequency sandbox runs.

- [ ] **10. Accidental Navigation Protection (beforeunload)**
  * **Action**: Implement window.onbeforeunload checks during active contest attempts.
  * **Details**: Alert the user when they try to refresh or navigate away from the active contest lobby or problem workspace to prevent progress loss.
  * **Benefit**: Insulates users against accidental tab closures or lost session state.

- [ ] **11. Robust SQL Schema Extraction**
  * **Action**: Create a clean backend endpoint for database table schemas.
  * **Details**: Replace fragile client-side HTML regex description parsers with structured API data for schema trees.
  * **Benefit**: Guarantees schema trees render reliably for custom SQL problems.


