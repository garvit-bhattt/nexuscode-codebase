# Course Platform V1 Plan

## Current decision
- Use self-hosted Jitsi Meet for live class delivery in v1.
- Keep payment manual for v1.
- Support one coupon per enrollment.
- Make coupons course-specific.
- Require superadmin approval before a course is published.
- Keep the course builder template-based.
- Default to fixed cohort batches, but allow evergreen/self-paced courses too.
- Keep class notes editable by mentor and TAs only.
- Tie assignments to each class session.
- Give each class one hub page with all learning material in one place.

## Why Jitsi for v1
- It gives a native classroom feel without building a conferencing stack from scratch.
- It is open source and can be self-hosted, which fits the platform better than external-only links.
- It keeps the learning experience inside NexusCode while still letting us control branding, access, and course workflow.
- It leaves room to add stronger automation later, such as room creation, attendance syncing, and recording hooks.

## Product scope for v1
### Mentor / admin side
- Create a course from a template.
- Configure course title, level, price, staff, batch type, and schedule.
- Create class sessions and attach a Jitsi room to each session.
- Upload notes, publish assignments, and manage recordings.
- Review student submissions and leave feedback.
- Moderate class discussion and Q&A.
- Create course-specific coupon codes.
- Monitor attendance and learning progress.
- Submit the course for approval.

### Student side
- View enrolled courses and progress.
- Open a class hub with tabs for overview, live session, recording, notes, assignment, and discussion.
- Join live classes inside the course experience.
- Watch recordings after class.
- Read/download class notes.
- Submit class assignments.
- Ask questions in discussion or live chat.
- Receive reminders and recap notifications.

### Superadmin side
- Review and approve new courses.
- Manage global course publishing rules.
- Create and control course-specific coupons.
- Override course access if needed.
- Monitor platform-wide course performance.

## Recommended class flow
1. Mentor creates a course from a template.
2. Mentor defines the batch, pricing, staff, and live schedule.
3. Mentor creates class sessions.
4. Each class session gets a Jitsi room, notes section, assignment slot, and discussion thread.
5. Mentor submits the course for superadmin approval.
6. Superadmin approves the course.
7. Students enroll.
8. Students can apply one coupon, if available for that course.
9. Payment is handled manually for v1.
10. The live class runs inside the Jitsi room.
11. After class ends, the recording is uploaded, notes are published, the assignment opens, and recap notifications are sent.
12. Students submit assignments and ask questions.
13. Mentor and TAs review work and keep the class moving.

## Required screens
### Mentor dashboard
- Course list
- Course builder
- Batch scheduler
- Class session editor
- Attendance view
- Recording manager
- Notes editor
- Assignment manager
- Discussion moderation
- Coupon manager
- Analytics view
- Approval status panel

### Student course area
- Course home
- Upcoming class card
- Current class hub
- Recording archive
- Notes tab
- Assignment tab
- Discussion tab
- Progress summary
- Notifications panel

### Superadmin tools
- Approval queue
- Coupon control
- Course publish controls
- Staff access controls
- Audit trail

## Jitsi implementation notes
- Store Jitsi room metadata in the database for each class session.
- Store join link, host info, session time, attendance state, and recording references in DB.
- Keep the actual recording file in storage and store the playback URL in DB.
- Add attendance tracking based on join/leave events.
- Add moderator controls for mentor and TA roles.
- Add class-level join restrictions so only enrolled students can access a room.
- Keep the live room embedded or linked from the class hub so it feels like part of the course.

## Data objects to plan for
- `courses`
- `course_batches`
- `course_sessions`
- `session_rooms`
- `session_recordings`
- `session_notes`
- `session_assignments`
- `submissions`
- `session_discussions`
- `enrollments`
- `attendance_records`
- `coupons`
- `announcements`
- `approvals`

## V1 milestones
### Phase 1: Product structure
- Finalize roles, permissions, and the course workflow.
- Lock the information architecture for mentor, student, and superadmin.
- Define the course/session data model.

### Phase 2: Mentor workspace
- Build the course template flow.
- Build class session creation.
- Add notes, assignments, and announcements management.
- Add coupon creation and approval submission.

### Phase 3: Student class hub
- Build the one-page class hub.
- Add Jitsi live session access.
- Add recording, notes, assignment, and discussion tabs.
- Add reminders and recap notifications.

### Phase 4: Learning operations
- Add attendance tracking.
- Add submission review and feedback.
- Add analytics for class progress and engagement.
- Add moderation and audit logs.

### Phase 5: Release hardening
- Test permissions and approval flow.
- Test coupon application and manual payment flow.
- Test live class join, recording upload, and replay access.
- Polish the UI and tighten mobile/desktop behavior.

## Step-by-step implementation order
### Step 1: Course hub shell
- Turn the current Course page into the main class hub shell.
- Add the live session area, recording area, notes area, assignment area, and discussion area.
- Add course status, coupon, and payment summary cards.
- Keep the first version data-driven with local mock data so the UI is stable before backend wiring.

### Step 2: Mentor admin surfaces
- Build mentor-only course creation and session planning screens.
- Add note publishing, assignment publishing, recording management, and coupon tools.
- Add approval submission and status tracking.

### Step 3: Jitsi room integration
- Add a Jitsi room URL field per class session.
- Store room metadata in the backend.
- Add the join action, host controls, and room access rules.

### Step 4: Student learning loop
- Add recording playback, notes download, assignment submission, and discussion replies.
- Add notifications for class start, recording upload, and assignment unlock.

### Step 5: Operations and reporting
- Add attendance tracking.
- Add submission review and feedback history.
- Add analytics, moderation logs, and audit trails.

### Step 6: Payment and discounts
- Add manual payment handling for enrollment.
- Add course-specific coupon creation and validation for admins and superadmins.
- Keep one coupon per enrollment and no stacking.

## Success criteria for v1
- A mentor can create and publish a course without engineering help.
- A student can join a class, read notes, watch the recording, and submit the assignment from one place.
- A superadmin can approve the course and manage discounts.
- Every live class has a clear recording, attendance trail, and follow-up workflow.
- The system feels like one cohesive learning product, not separate tools glued together.
