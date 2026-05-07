<template>
  <div class="course-page">
    <div class="course-shell">
      <section class="course-hero panel-surface">
        <div class="hero-copy">
          <span class="eyebrow">Nexus course hub</span>
          <h1>{{ course.title }}</h1>
          <p class="hero-copy-text">
            One class hub for live Jitsi sessions, recordings, mentor notes, assignments, and discussion.
          </p>

          <div class="hero-actions" v-if="course.is_enrolled">
            <button class="action action-primary" type="button" disabled title="Live classes are temporarily disabled">
              Live classes paused
            </button>
            <button class="action" type="button" @click="scrollToHubTabs">Open class hub</button>
            <button class="action" type="button" @click="scrollToSchedule">View schedule</button>
          </div>
          <div class="hero-actions" v-else>
            <button class="action action-primary" type="button" @click="enrollCourse" :disabled="enrollmentLoading">
              {{ enrollmentLoading ? 'Processing...' : (course.price === 'Free' ? 'Enroll Free' : 'Enroll (' + course.price + ')') }}
            </button>
            <div class="coupon-section">
              <input type="text" v-model="couponInput" placeholder="Enter coupon code" class="coupon-input" />
              <button class="action action-secondary" type="button" @click="applyCoupon">Apply</button>
            </div>
            <p v-if="couponMessage" class="coupon-msg">{{ couponMessage }}</p>
          </div>

          <div v-if="heroTags.length" class="hero-tags">
            <span v-for="tag in heroTags" :key="tag">{{ tag }}</span>
          </div>
        </div>

        <aside class="hero-panel">
          <div class="hero-card">
            <span class="panel-label">Next live session</span>
            <h2>{{ nextSession.title }}</h2>
            <p class="panel-copy">
              {{ nextSession.time }} · {{ nextSession.format }}
            </p>

            <div class="hero-metrics">
              <div>
                <span>Room</span>
                <strong>{{ nextSession.room }}</strong>
              </div>
              <div>
                <span>Mentor</span>
                <strong>{{ course.mentor }}</strong>
              </div>
            </div>
          </div>
        </aside>
      </section>

      <section class="stats-grid">
        <article v-for="stat in stats" :key="stat.label" class="stat-card panel-surface">
          <span class="stat-label">{{ stat.label }}</span>
          <strong>{{ stat.value }}</strong>
          <span class="stat-note">{{ stat.note }}</span>
        </article>
      </section>

      <section class="course-section-tabs panel-surface" ref="courseSectionTabs">
        <button
          v-for="section in courseSections"
          :key="section.key"
          type="button"
          class="course-section-tab"
          :class="{ active: activeSectionTab === section.key }"
          @click="setCourseSection(section.key)"
        >
          <span>
            <i class="el-icon-lock" v-if="!course.is_enrolled && section.key !== 'overview'"></i>
            {{ section.label }}
          </span>
          <small>{{ section.meta }}</small>
        </button>
      </section>

      <section v-show="activeSectionTab === 'discussion'" class="section-tab-panel">
        <article class="panel-surface side-card side-card--standalone discussion-section">
          <div class="section-head section-head--compact">
            <h2>Discussion Q&amp;A</h2>
            <span>Class doubts</span>
          </div>

          <div class="discussion-list">
            <article v-for="thread in discussionThreads" :key="thread.question" class="discussion-item">
              <div class="discussion-question">
                <span class="card-kicker">{{ thread.author }}</span>
                <h3>{{ thread.question }}</h3>
              </div>
              <div class="discussion-answer">
                <span>Answer</span>
                <p>{{ thread.answer }}</p>
              </div>
            </article>
          </div>
        </article>
      </section>

      <section v-show="activeSectionTab === 'overview'" class="overview-section">
        <article class="panel-surface hub-main" ref="hubMain">
          <div class="section-head section-head--tight">
            <div>
              <h2>Course overview</h2>
              <span>Summaries, progress, and enrollment status.</span>
            </div>
            <button class="text-link" type="button" @click="scrollToSchedule">Open schedule</button>
          </div>

          <div class="hub-overview">
            <div class="overview-grid">
              <article class="overview-card">
                <span class="card-kicker">Course summary</span>
                <h3>{{ course.batch }} · {{ course.level }}</h3>
                <p>
                  {{ course.subtitle }}
                </p>

                <div class="overview-meta-grid">
                  <div>
                    <span>Price</span>
                    <strong>{{ course.price }}</strong>
                  </div>
                  <div>
                    <span>Progress</span>
                    <strong>{{ course.progress }}%</strong>
                  </div>
                  <div>
                    <span>Students</span>
                    <strong>{{ course.students }}</strong>
                  </div>
                  <div>
                    <span>Approval</span>
                    <strong>{{ course.approvalStatus }}</strong>
                  </div>
                </div>
              </article>

              <article class="overview-card overview-card--accent">
                <span class="card-kicker">Next action</span>
                <h3>Join the live room or review the previous recording.</h3>
                <p>
                  The class hub keeps the live session, notes, assignment, and discussion tied to the same weekly class.
                </p>

                <div class="overview-actions" v-if="course.is_enrolled">
                  <button class="action action-primary" type="button" @click="openLiveRoom">Open live session</button>
                  <button class="action" type="button" @click="navigateToSection('recording', 'recordingSection')">Watch recordings</button>
                </div>
                <div class="overview-actions" v-else>
                  <p class="lock-message"><i class="el-icon-lock"></i> Enroll to access live sessions and recordings.</p>
                </div>
              </article>
            </div>

            <div class="mini-summary-grid">
              <article v-for="item in overviewHighlights" :key="item.label" class="mini-summary-card">
                <span>{{ item.label }}</span>
                <strong>{{ item.value }}</strong>
                <small>{{ item.note }}</small>
              </article>
            </div>

            <article class="overview-card">
              <div class="section-head section-head--compact">
                <h3>Enrollment</h3>
                <span>Coupon + payment</span>
              </div>

              <div class="key-value-grid">
                <div>
                  <span>Coupon</span>
                  <strong>{{ coupon.code }}</strong>
                </div>
                <div>
                  <span>Discount</span>
                  <strong>{{ coupon.discount }}</strong>
                </div>
                <div>
                  <span>Scope</span>
                  <strong>{{ coupon.scope }}</strong>
                </div>
                <div>
                  <span>Usage</span>
                  <strong>{{ coupon.usage }}</strong>
                </div>
                <div>
                  <span>Payment</span>
                  <strong>{{ course.paymentStatus }}</strong>
                </div>
              </div>
            </article>
          </div>
          </article>
      </section>

      <section v-show="activeSectionTab === 'live'" class="section-tab-panel" ref="liveSection">
        <article class="panel-surface side-card side-card--standalone">
          <div class="section-head section-head--compact">
            <h2>Live session</h2>
          </div>

          <div class="live-room">
            <div class="room-card room-card--join" v-if="nextSession.status === 'Live'">
              <button class="action action-primary room-join-button" type="button" @click="openLiveRoom">Join Live Class</button>
            </div>
            <div class="room-card room-card--wait" v-else>
              <p>The next session is currently <strong>{{ nextSession.status }}</strong> and not ready to join yet.</p>
            </div>

            <div class="agenda-card">
              <div class="section-head section-head--compact">
                <h3>Session agenda</h3>
                <span>Today</span>
              </div>

              <div class="agenda-list">
                <article v-for="item in liveAgenda" :key="item.title" class="agenda-item">
                  <strong>{{ item.title }}</strong>
                  <p>{{ item.detail }}</p>
                </article>
              </div>
            </div>
          </div>

          <section class="panel-surface schedule-panel" ref="liveSchedule">
            <div class="section-head section-head--compact">
              <h2>Class schedule</h2>
              <span>Template-based cohort</span>
            </div>

            <div class="session-list">
              <article v-for="session in scheduleSessions" :key="session.title" class="session-card" :class="session.tone">
                <div class="session-card-head">
                  <div>
                    <span>{{ session.day }}</span>
                    <h3>{{ session.title }}</h3>
                  </div>
                  <strong>{{ session.time }}</strong>
                </div>
                <p>{{ session.detail }}</p>
                <div class="session-card-foot">
                  <span>{{ session.mode }}</span>
                  <span>{{ session.status }}</span>
                </div>
              </article>
            </div>
          </section>
        </article>
      </section>

      <section v-show="activeSectionTab === 'recording'" class="section-tab-panel" ref="recordingSection">
        <article class="panel-surface side-card side-card--standalone">
          <div class="section-head section-head--compact">
            <h2>Recording</h2>
            <span>Archive</span>
          </div>

          <div v-if="recordings.length === 0" class="empty-state">
            <p>No recordings available yet. Check back after the live class.</p>
          </div>
          <div class="recording-list">
            <article v-for="rec in recordings" :key="rec.title" class="content-row content-row--recording">
              <div class="recording-embed-wrap" v-if="rec.embedUrl">
                <iframe
                  :src="rec.embedUrl"
                  frameborder="0"
                  allowfullscreen
                  class="recording-iframe"
                ></iframe>
              </div>
              <div class="recording-body">
                <span class="card-kicker">📹 Recording</span>
                <h3>{{ rec.title }}</h3>
                <div class="recording-meta-row">
                  <span class="rec-badge" v-if="rec.duration">{{ rec.duration }}</span>
                  <span class="rec-badge rec-badge--available">Available</span>
                  <a v-if="rec.videoUrl" :href="rec.videoUrl" target="_blank" rel="noopener" class="action action-secondary rec-watch-btn">
                    Watch Video ↗
                  </a>
                </div>
              </div>
            </article>
          </div>
        </article>
      </section>

      <section v-show="activeSectionTab === 'notes'" class="section-tab-panel" ref="notesSection">
        <article class="panel-surface side-card side-card--standalone">
          <div class="section-head section-head--compact">
            <h2>Notes</h2>
            <span>Mentor + TA</span>
          </div>

          <div v-if="notes.length === 0" class="empty-state">
            <p>No notes published yet. The mentor will share notes after class.</p>
          </div>
          <div class="notes-list">
            <article v-for="note in notes" :key="note.title" class="content-row content-row--note">
              <div class="note-header">
                <span class="card-kicker">📝 {{ note.sessionLabel }}</span>
                <span class="note-owner-badge">by {{ note.owner }}</span>
              </div>
              <h3>{{ note.title }}</h3>
              <div v-html="note.detail" class="note-rich-text note-rich-text--full"></div>
            </article>
          </div>
        </article>
      </section>

      <section v-show="activeSectionTab === 'assignment'" class="section-tab-panel" ref="assignmentSection">
        <article class="panel-surface side-card side-card--standalone">
          <div class="section-head section-head--compact">
            <h2>Assignment</h2>
            <span>Session tasks</span>
          </div>

          <div v-if="assignments.length === 0" class="empty-state">
            <p>No assignments attached yet. Check back after the session.</p>
          </div>
          <div class="assignment-list">
            <article v-for="assignment in assignments" :key="assignment.id || assignment.title" class="content-row content-row--assignment">
              <div class="assignment-body">
                <span class="card-kicker">📌 Assignment · {{ assignment.sessionLabel }}</span>
                <h3>{{ assignment.title }}</h3>
                <p v-if="assignment.description">{{ assignment.description }}</p>
              </div>
              <div class="assignment-actions">
                <span class="status-badge" :class="assignment.solved ? 'badge--solved' : 'badge--pending'">
                  {{ assignment.solved ? '✓ Solved' : 'Pending' }}
                </span>
                <router-link
                  v-if="assignment.problemId"
                  :to="{ name: 'problem-details', params: { problemID: assignment.problemId } }"
                  class="action action-primary solve-btn"
                >
                  Solve Problem →
                </router-link>
              </div>
            </article>
          </div>
        </article>
      </section>

      <section v-show="activeSectionTab === 'discussion'" class="section-tab-panel" ref="discussionSection">
        <article class="panel-surface side-card side-card--standalone">
          <div class="section-head section-head--compact">
            <h2>Doubts &amp; Discussion</h2>
            <span>Ask questions, get answers</span>
          </div>

          <div class="discussion-controls">
            <select v-model="selectedDiscussionSessionId" @change="loadDiscussionThreads" class="session-select">
              <option value="">All Sessions</option>
              <option v-for="session in scheduleSessions" :key="session.id" :value="session.id">
                {{ session.day }} — {{ session.title }}
              </option>
            </select>
          </div>

          <div class="discussion-compose">
            <input v-model="newDoubt.title" type="text" placeholder="Title of your doubt..." class="doubt-input" />
            <textarea v-model="newDoubt.content" placeholder="Describe your doubt in detail..." rows="3" class="doubt-textarea"></textarea>
            <button class="action action-primary" @click="postDoubt" :disabled="!newDoubt.title || !newDoubt.content">Post Doubt</button>
          </div>

          <div class="discussion-thread-list" v-if="discussionThreads.length > 0">
            <article v-for="thread in discussionThreads" :key="thread.id" class="discussion-thread-card">
              <div class="thread-votes">
                <span class="vote-count">▲ {{ thread.upvote_count || 0 }}</span>
              </div>
              <div class="thread-body">
                <h3>{{ thread.title }}</h3>
                <p class="thread-meta">
                  by <strong>{{ thread.author }}</strong> · {{ thread.reply_count || 0 }} replies · {{ thread.view_count || 0 }} views
                </p>
              </div>
            </article>
          </div>
          <div v-else class="discussion-empty">
            <p>No doubts posted yet. Be the first to ask a question!</p>
          </div>
        </article>
      </section>

      <section v-show="activeSectionTab === 'announcements'" class="section-tab-panel">
        <article class="panel-surface side-card side-card--standalone">
          <div class="section-head section-head--compact">
            <h2>📢 Announcements</h2>
            <span>Course updates from the mentor</span>
          </div>

          <div v-if="announcements.length === 0" class="empty-state">
            <p>No announcements yet. Check back after class.</p>
          </div>
          <div class="ann-list">
            <article v-for="ann in announcements" :key="ann.id" class="ann-card">
              <div class="ann-header">
                <h3>{{ ann.title }}</h3>
                <span class="ann-meta">{{ ann.author }} · {{ ann.create_time }}</span>
              </div>
              <div class="ann-body" v-html="ann.content"></div>
            </article>
          </div>
        </article>
      </section>

      <section v-show="activeSectionTab === 'staff'" class="section-tab-panel">
        <article class="panel-surface side-card side-card--standalone">
          <div class="section-head section-head--compact">
            <h2>Staff</h2>
            <span>Mentor + TAs</span>
          </div>

          <div class="staff-list">
            <div>
              <span>Lead instructor</span>
              <strong>{{ course.mentor }}</strong>
            </div>
            <div v-for="member in staff" :key="member.name">
              <span>{{ member.role }}</span>
              <strong>{{ member.name }}</strong>
            </div>
          </div>
        </article>
      </section>

    </div>
  </div>
</template>

<script>
import api from '../../api.js'

export default {
  name: 'Course',
  data() {
    return {
      activeSectionTab: 'overview',
      courseSections: [
        { key: 'overview', label: 'Course Overview', meta: 'Hub + live content' },
        { key: 'live', label: 'Live session', meta: 'Room + agenda' },
        { key: 'recording', label: 'Recording', meta: 'Archive' },
        { key: 'notes', label: 'Notes', meta: 'Mentor + TA' },
        { key: 'assignment', label: 'Assignment', meta: 'Session tasks' },
        { key: 'announcements', label: '📢 Announcements', meta: 'Course news' },
        { key: 'staff', label: 'Staff', meta: 'Mentor + TAs' },
        { key: 'discussion', label: 'Discussion', meta: 'Class doubts' }
      ],
      course: {
        title: 'Loading...',
        subtitle: 'Fetching details...',
        price: '...',
        batch: '...',
        level: '...',
        progress: 0,
        students: 0,
        approvalStatus: 'Pending',
        is_enrolled: false
      },
      nextSession: { title: 'TBD', time: 'TBD', format: 'TBA', room: 'TBA' },
      heroTags: [],
      stats: [],
      overviewHighlights: [],
      liveAgenda: [],
      recordings: [],
      notes: [],
      assignments: [],
      discussionThreads: [],
      selectedDiscussionSessionId: '',
      announcements: [],
      newDoubt: { title: '', content: '' },
      scheduleSessions: [],
      staff: [],
      coupon: { code: 'N/A', discount: 'N/A', scope: 'N/A', usage: 'N/A' },
      couponInput: '',
      couponMessage: '',
      enrollmentLoading: false,
      approvalChecklist: []
    }
  },
  mounted() {
    this.loadCourseConfig()
  },
  methods: {
    setCourseSection(sectionKey) {
      if (!this.course.is_enrolled && sectionKey !== 'overview') {
        if (!this._lastErrorTime || Date.now() - this._lastErrorTime > 2000) {
          this.$message.warning('Please enroll in the course to access this section.')
          this._lastErrorTime = Date.now()
        }
        return
      }
      this.activeSectionTab = sectionKey
      if (sectionKey === 'doubts') {
        this.loadDiscussionThreads()
      }
    },
    navigateToSection(sectionKey, refName) {
      this.setCourseSection(sectionKey)

      this.$nextTick(() => {
        if (refName && this.$refs[refName]) {
          this.$refs[refName].scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    },
    loadCourseConfig() {
      let courseId = this.$route.params.courseId
      if (!courseId) {
        this.$router.push({ name: 'course-list' })
        return
      }

      api.getCourse(courseId).then((response) => {
        const rawCourse = response.data.data
        this.applyCourseData(rawCourse)
      }).catch(() => {
        this.$error('Failed to load course details')
      })

      // Fetch Announcements
      api.getCourseAnnouncements(courseId).then(res => {
         this.announcements = res.data.data || []
      }).catch(() => {})

      // Fetch Staff
      api.getCourseStaff(courseId).then(res => {
         this.staff = res.data.data.map(s => ({
            name: s.user.username,
            role: s.role
         }))
      }).catch(() => {})
    },
    applyCourseData(rawCourse) {
      if (!rawCourse) return;
      this.course = {
         id: rawCourse.id,
         title: rawCourse.title,
         subtitle: rawCourse.short_description || rawCourse.description,
         batch: rawCourse.level,
         level: rawCourse.level,
         mentor: rawCourse.mentor ? rawCourse.mentor.username : 'TBA',
         price: (rawCourse.price === '0.00' || rawCourse.price === 0 || rawCourse.price === '0') ? 'Free' : `₹${rawCourse.price}`,
         rawPrice: rawCourse.price || 0,
         progress: 0,
         students: 0,
         approvalStatus: 'Approved',
         paymentStatus: 'Completed',
         is_enrolled: rawCourse.is_enrolled || false
      }

      if (rawCourse.category) {
        this.heroTags = [rawCourse.category];
      }

      // Real Dynamic Syllabus Arrays from backend
      if (rawCourse.sessions && rawCourse.sessions.length > 0) {
         this.scheduleSessions = rawCourse.sessions.map(s => ({
            day: s.day_label || `Session ${s.order}`,
            title: s.title,
            time: s.schedule_time || 'TBD',
            detail: s.description || '',
            mode: s.format_mode || 'Format TBA',
            status: s.status,
            tone: s.status === 'Live' ? 'accent' : 'secondary',
            id: s.id
         }))
         
         // Update nextSession to point to the first Live or upcoming session
         let upcomingSession = rawCourse.sessions.find(s => s.status !== 'Closed') || rawCourse.sessions[0];
         if (upcomingSession) {
            this.nextSession = {
               title: upcomingSession.title,
               time: upcomingSession.schedule_time || 'TBD',
               format: upcomingSession.format_mode || 'Format TBA',
               room: upcomingSession.room ? upcomingSession.room.room_name : 'live-room',
               id: upcomingSession.id,
               status: upcomingSession.status || 'Draft'
            };
            
            if (upcomingSession.agenda) {
               try {
                  const agendaArr = typeof upcomingSession.agenda === 'string' ? JSON.parse(upcomingSession.agenda) : upcomingSession.agenda;
                  if (Array.isArray(agendaArr)) {
                     this.liveAgenda = agendaArr.map(a => ({
                        title: a.title || 'Agenda Item',
                        detail: a.detail || a.description || ''
                     }));
                  }
               } catch(e) {
                  this.liveAgenda = [];
               }
            }
         }
         
         let allRecordings = [];
         let allNotes = [];
         let allAssignments = [];
         
         rawCourse.sessions.forEach(s => {
             const sessionLabel = `Session ${s.order}: ${s.title}`
             if (s.recording && s.recording.video_url) {
                 const url = s.recording.video_url
                 let embedUrl = null
                 // Build embed URL for YouTube and Vimeo
                 const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/)
                 const vimeoMatch = url.match(/vimeo\.com\/(\d+)/)
                 if (ytMatch) embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}`
                 else if (vimeoMatch) embedUrl = `https://player.vimeo.com/video/${vimeoMatch[1]}`
                 allRecordings.push({
                     title: sessionLabel,
                     videoUrl: url,
                     embedUrl: embedUrl,
                     duration: s.recording.duration || null,
                     sessionId: s.id
                 })
             }
             if (s.note && s.note.content) {
                 allNotes.push({
                     sessionLabel: sessionLabel,
                     title: `${sessionLabel} — Notes`,
                     detail: s.note.content,
                     owner: rawCourse.mentor ? rawCourse.mentor.username : 'Mentor'
                 })
             }
             if (s.assignments && s.assignments.length > 0) {
                 s.assignments.forEach(a => {
                     allAssignments.push({
                         id: a.id,
                         sessionLabel: sessionLabel,
                         title: a.title,
                         description: a.description || '',
                         problemId: a.problem || null,
                         solved: false
                     })
                 })
             }
         })
         this.recordings = allRecordings;
         this.notes = allNotes;
         this.assignments = allAssignments;

         // Check solved status from real submission data (non-blocking)
         allAssignments.forEach((assignment, index) => {
           if (assignment.problemId) {
             api.submissionExists(assignment.problemId).then(res => {
               if (res && res.data && res.data.data) {
                 this.$set(this.assignments, index, Object.assign({}, this.assignments[index], { solved: true }))
               }
             }).catch(() => {})
           }
         })
      
      this.stats = [
         { label: 'Sessions', value: rawCourse.sessions ? rawCourse.sessions.length : 0, note: 'Total classes' },
         { label: 'Assignments', value: this.assignments.length, note: 'Tasks assigned' },
         { label: 'Level', value: rawCourse.level || 'Everyone', note: 'Difficulty' }
      ]
      
      this.overviewHighlights = [
         { label: 'Format', value: rawCourse.sessions && rawCourse.sessions.length ? rawCourse.sessions[0].format_mode : 'Live', note: 'Mode of delivery' },
         { label: 'Duration', value: `${rawCourse.sessions ? rawCourse.sessions.length : 0} Weeks`, note: 'Estimated length' },
         { label: 'Access', value: 'Lifetime', note: 'Recordings access' }
      ]
    }
  },
    openLiveRoom() {
      if (this.$message && this.$message.warning) {
        this.$message.warning('Course live sessions are temporarily disabled.')
      }

      return
    },
    scrollToHubTabs() {
      this.navigateToSection('overview', 'hubMain')
    },
    scrollToSchedule() {
      this.navigateToSection('live', 'liveSchedule')
    },
    loadDiscussionThreads() {
      let params = { limit: 50, offset: 0 }
      if (this.selectedDiscussionSessionId) {
        params.class_session_id = this.selectedDiscussionSessionId
      }
      api.getDiscussionThreads(params).then(res => {
        const results = res.data.data.results || []
        this.discussionThreads = results.map(t => ({
          id: t.id,
          title: t.title,
          author: t.author ? (t.author.username || t.author) : 'Anonymous',
          upvote_count: t.upvote_count || 0,
          reply_count: t.reply_count || 0,
          view_count: t.view_count || 0
        }))
      }).catch(() => {
        this.discussionThreads = []
      })
    },
    postDoubt() {
      if (!this.newDoubt.title || !this.newDoubt.content) return
      let data = {
        title: this.newDoubt.title,
        content: this.newDoubt.content,
        discussion_type: 'question'
      }
      if (this.selectedDiscussionSessionId) {
        data.class_session_id = this.selectedDiscussionSessionId
      }
      api.createDiscussionThread(data).then(() => {
        this.newDoubt = { title: '', content: '' }
        this.loadDiscussionThreads()
        this.$success('Doubt posted successfully!')
      }).catch(() => {})
    },
    applyCoupon() {
      if (!this.couponInput) return
      api.validateCourseCoupon(this.course.id, this.couponInput).then(res => {
         let data = res.data.data
         // API returns { discount_text, scope, usage_policy } — not final_price
         this.couponMessage = `✅ Coupon valid! ${data.discount_text} · ${data.scope}`
         this.coupon = {
           code: this.couponInput.toUpperCase(),
           discount: data.discount_text,
           scope: data.scope,
           usage: data.usage_policy || 'N/A'
         }
      }).catch(() => {
         this.couponMessage = '\u274c Invalid or expired coupon'
      })
    },
    enrollCourse() {
      this.enrollmentLoading = true
      api.enrollCourse(this.course.id, this.couponInput || null).then(res => {
         this.$success('Successfully enrolled!')
         this.course.is_enrolled = true
         this.loadCourseConfig()
      }).catch(err => {
         this.$error(err.response ? err.response.data.data : 'Failed to enroll')
      }).finally(() => {
         this.enrollmentLoading = false
      })
    }
  }
}
</script>

<style scoped>
.course-page {
  min-height: 100vh;
  padding: 100px 20px 56px;
  background: var(--nexus-bg);
  color: var(--nexus-text-primary);
}

.note-rich-text {
  color: var(--nexus-text-secondary);
  line-height: 1.65;
  margin-top: 10px;
}

.course-shell {
  max-width: 1280px;
  margin: 0 auto;
  display: grid;
  gap: 16px;
}

.panel-surface {
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border);
  border-radius: var(--nexus-radius-lg);
  transition: var(--nexus-transition);
}

.panel-surface:hover {
  border-color: var(--nexus-border-hover);
  background: var(--nexus-surface-hover);
}

.course-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(280px, 0.9fr);
  gap: 16px;
  padding: 24px;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.eyebrow,
.panel-label,
.stat-label,
.card-kicker {
  display: inline-flex;
  align-items: center;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.eyebrow,
.panel-label,
.card-kicker {
  color: var(--nexus-primary);
}

.hero-copy h1 {
  margin: 12px 0 10px;
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1.05;
  letter-spacing: -0.04em;
  color: var(--nexus-text-primary);
}

.hero-copy-text,
.panel-copy,
.overview-card p,
.room-card p,
.agenda-item p,
.content-row p,
.discussion-answer p,
.session-card p,
.hero-status-row,
.mini-summary-card small,
.key-value-grid span,
.staff-list span,
.checklist-item p,
.session-card-foot span {
  color: var(--nexus-text-secondary);
  line-height: 1.65;
}

.hero-actions,
.overview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: transparent;
  color: var(--nexus-text-primary);
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: var(--nexus-transition);
}

.action:hover,
.text-link:hover {
  border-color: var(--nexus-border-hover);
  background: rgba(255, 255, 255, 0.03);
}

.action-primary {
  background: var(--nexus-primary);
  border-color: var(--nexus-primary);
  color: #000;
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.hero-tags span,
.hub-tab small,
.mini-summary-card span,
.overview-meta-grid span,
.room-state-grid span,
.key-value-grid strong,
.staff-list strong,
.session-card-head span,
.session-card-foot span,
.content-row-meta span,
.content-row-meta strong,
.discussion-answer span,
.agenda-item strong {
  display: block;
}

.hero-tags span {
  padding: 8px 12px;
  border-radius: 999px;
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.02);
  color: var(--nexus-text-secondary);
  font-size: 12px;
}

.hero-panel {
  display: flex;
  align-items: stretch;
}

.hero-card,
.overview-card,
.room-card,
.agenda-card,
.side-card {
  width: 100%;
  padding: 20px;
  border-radius: var(--nexus-radius-lg);
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.015);
}

.room-card--join {
  display: flex;
  align-items: center;
  justify-content: center;
}

.room-join-button {
  min-width: 160px;
}

.hero-card h2,
.overview-card h3,
.room-card h3,
.agenda-item strong,
.content-row h3,
.discussion-question h3,
.session-card h3 {
  margin: 8px 0 10px;
  color: var(--nexus-text-primary);
}

.hero-metrics,
.overview-meta-grid,
.room-state-grid,
.key-value-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.hero-metrics div,
.overview-meta-grid div,
.room-state-grid div,
.key-value-grid div {
  padding: 12px 14px;
  border-radius: var(--nexus-radius);
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.02);
}

.hero-metrics span,
.overview-meta-grid span,
.room-state-grid span,
.key-value-grid span,
.staff-list span,
.mini-summary-card span,
.session-card-head span,
.discussion-answer span,
.checklist-item p {
  color: var(--nexus-text-muted);
  font-size: 12px;
}

.hero-metrics strong,
.overview-meta-grid strong,
.room-state-grid strong,
.key-value-grid strong,
.staff-list strong,
.session-card-head strong,
.content-row-meta strong {
  color: var(--nexus-text-primary);
  margin-top: 6px;
}

.hero-status-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: var(--nexus-border-width) solid var(--nexus-border);
  font-size: 13px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  padding: 18px 20px;
}

.stat-card strong {
  display: block;
  margin-top: 10px;
  font-size: 1.9rem;
  color: var(--nexus-text-primary);
}

.stat-note,
.mini-summary-card small,
.overview-card p,
.content-row p,
.discussion-answer p,
.agenda-item p,
.session-card p,
.checklist-item p {
  display: block;
  margin: 0;
  color: var(--nexus-text-secondary);
}

.hub-tabs {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  padding: 12px;
}

.course-section-tabs {
  position: sticky;
  top: 96px;
  z-index: 35;
  display: flex;
  gap: 10px;
  padding: 12px;
  overflow-x: auto;
}

.course-section-tab {
  flex: 1 0 180px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
  padding: 14px 16px;
  border-radius: var(--nexus-radius-lg);
  border: var(--nexus-border-width) solid transparent;
  background: transparent;
  color: var(--nexus-text-secondary);
  cursor: pointer;
  transition: var(--nexus-transition);
  text-align: left;
}

.course-section-tab:hover,
.course-section-tab.active {
  border-color: var(--nexus-border-hover);
  background: rgba(255, 255, 255, 0.03);
  color: var(--nexus-text-primary);
}

.course-section-tab span {
  font-weight: 800;
}

.course-section-tab small {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.discussion-section {
  max-width: 100%;
}

.hub-tab {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
  padding: 14px 16px;
  border-radius: var(--nexus-radius-lg);
  border: var(--nexus-border-width) solid transparent;
  background: transparent;
  color: var(--nexus-text-secondary);
  cursor: pointer;
  transition: var(--nexus-transition);
  text-align: left;
}

.hub-tab:hover,
.hub-tab.active {
  border-color: var(--nexus-border-hover);
  background: rgba(255, 255, 255, 0.03);
  color: var(--nexus-text-primary);
}

.hub-tab span {
  font-weight: 800;
}

.hub-tab small {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hub-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(300px, 0.8fr);
  gap: 16px;
}

.hub-layout--overview {
  grid-template-columns: minmax(0, 1fr);
}

.overview-section,
.section-tab-panel {
  display: grid;
  gap: 16px;
}

.section-tab-panel {
  width: 100%;
}

.hub-main {
  padding: 24px;
}

.hub-side {
  display: grid;
  gap: 16px;
  align-content: start;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: baseline;
  padding-bottom: 14px;
  margin-bottom: 16px;
  border-bottom: var(--nexus-border-width) solid var(--nexus-border);
}

.section-head--tight {
  margin-bottom: 18px;
}

.section-head--compact {
  margin-bottom: 14px;
  padding-bottom: 12px;
}

.section-head h2,
.section-head h3 {
  margin: 0;
  font-size: 18px;
  color: var(--nexus-text-primary);
}

.section-head span {
  color: var(--nexus-text-muted);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

.text-link {
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: transparent;
  color: var(--nexus-text-primary);
  cursor: pointer;
  transition: var(--nexus-transition);
}

.hub-overview,
.tab-panel {
  display: grid;
  gap: 16px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.overview-card--accent {
  border-color: rgba(255, 255, 255, 0.18);
}

.mini-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.mini-summary-card {
  padding: 14px;
  border-radius: var(--nexus-radius-lg);
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.02);
}

.mini-summary-card strong {
  display: block;
  margin: 8px 0 4px;
  color: var(--nexus-text-primary);
}

.live-room {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr);
  gap: 16px;
}

.agenda-list,
.recording-list,
.notes-list,
.assignment-list,
.discussion-list,
.session-list {
  display: grid;
  gap: 12px;
}

.agenda-item,
.content-row,
.discussion-item,
.session-card {
  padding: 16px;
  border-radius: var(--nexus-radius-lg);
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.02);
}

.agenda-item strong,
.content-row h3,
.session-card h3 {
  font-size: 16px;
}

.content-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.content-row-meta {
  min-width: 132px;
  text-align: right;
}

.discussion-item {
  display: grid;
  gap: 12px;
}

.discussion-answer {
  padding-top: 12px;
  border-top: var(--nexus-border-width) solid var(--nexus-border);
}

.discussion-answer span {
  margin-bottom: 4px;
}

.room-state-grid,
.overview-meta-grid,
.key-value-grid,
.hero-metrics {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.session-card-head,
.session-card-foot {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.session-card-foot {
  margin-top: 12px;
  padding-top: 12px;
  border-top: var(--nexus-border-width) solid var(--nexus-border);
}

.session-card.live {
  border-color: rgba(99, 102, 241, 0.24);
}

.session-card.queued {
  border-color: rgba(255, 255, 255, 0.12);
}

.session-card.review {
  border-color: rgba(245, 158, 11, 0.22);
}

.session-card.support {
  border-color: rgba(16, 185, 129, 0.22);
}

.staff-list,
.checklist {
  display: grid;
  gap: 12px;
}

.staff-list > div,
.checklist-item {
  padding: 12px 14px;
  border-radius: var(--nexus-radius);
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: rgba(255, 255, 255, 0.02);
}

.checklist-item {
  display: grid;
  grid-template-columns: 12px 1fr;
  gap: 12px;
  align-items: start;
}

.check-dot {
  width: 12px;
  height: 12px;
  margin-top: 5px;
  border-radius: 50%;
  background: var(--nexus-primary);
}

.schedule-panel {
  padding: 24px;
}

@media (max-width: 1180px) {
  .course-hero,
  .hub-layout,
  .live-room,
  .overview-grid {
    grid-template-columns: 1fr;
  }

  .course-section-tabs {
    flex-wrap: wrap;
  }

  .course-section-tab {
    flex-basis: calc(50% - 5px);
  }

  .hub-tabs {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .hub-layout--overview {
    grid-template-columns: 1fr;
  }

  .mini-summary-grid,
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .course-page {
    padding: 18px 14px 48px;
  }

  .course-hero,
  .hub-main,
  .schedule-panel,
  .hero-card,
  .overview-card,
  .room-card,
  .agenda-card,
  .side-card,
  .stat-card {
    padding: 18px;
  }

  .hero-actions,
  .overview-actions,
  .hero-status-row,
  .session-card-head,
  .session-card-foot,
  .content-row {
    flex-direction: column;
  }

  .stats-grid,
  .mini-summary-grid,
  .hub-tabs {
    grid-template-columns: 1fr;
  }

  .course-section-tabs {
    flex-direction: column;
  }

  .course-section-tab {
    flex-basis: auto;
    width: 100%;
  }

  .content-row-meta {
    min-width: 0;
    text-align: left;
  }

  .hero-metrics,
  .overview-meta-grid,
  .room-state-grid,
  .key-value-grid {
    grid-template-columns: 1fr;
  }
}

/* ── Discussion / Doubts Tab ───────────────────────────────── */
.discussion-controls {
  margin-bottom: 18px;
}

.session-select {
  width: 100%;
  padding: 10px 14px;
  border-radius: 8px;
  border: var(--nexus-border-width) solid hsla(220, 20%, 50%, 0.25);
  background: hsla(220, 15%, 15%, 0.5);
  color: var(--nexus-text-primary);
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s ease;
}
.session-select:focus {
  outline: none;
  border-color: var(--nexus-accent);
}

.discussion-compose {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
  padding: 16px;
  background: hsla(220, 15%, 12%, 0.6);
  border-radius: 10px;
  border: var(--nexus-border-width) solid hsla(220, 20%, 50%, 0.12);
}

.doubt-input,
.doubt-textarea {
  width: 100%;
  padding: 10px 14px;
  border-radius: 8px;
  border: var(--nexus-border-width) solid hsla(220, 20%, 50%, 0.2);
  background: hsla(220, 15%, 10%, 0.5);
  color: var(--nexus-text-primary);
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  transition: border-color 0.2s ease;
}
.doubt-input:focus,
.doubt-textarea:focus {
  outline: none;
  border-color: var(--nexus-accent);
}
.doubt-input::placeholder,
.doubt-textarea::placeholder {
  color: var(--nexus-text-muted, hsla(220, 10%, 60%, 0.6));
}

.discussion-compose .action {
  align-self: flex-end;
  padding: 8px 22px;
}

.discussion-thread-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.discussion-thread-card {
  display: flex;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 10px;
  background: hsla(220, 15%, 14%, 0.55);
  border: var(--nexus-border-width) solid hsla(220, 20%, 50%, 0.1);
  transition: border-color 0.2s ease, background 0.2s ease;
  cursor: pointer;
}
.discussion-thread-card:hover {
  border-color: hsla(220, 80%, 60%, 0.3);
  background: hsla(220, 15%, 16%, 0.65);
}

.thread-votes {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 40px;
}

.vote-count {
  font-size: 13px;
  font-weight: 600;
  color: var(--nexus-accent);
}

.thread-body h3 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
}

.thread-meta {
  font-size: 12px;
  color: var(--nexus-text-secondary);
}
.thread-meta strong {
  color: var(--nexus-text-primary);
}

.discussion-empty {
  text-align: center;
  padding: 32px 16px;
  color: var(--nexus-text-muted, hsla(220, 10%, 60%, 0.5));
  font-size: 14px;
}

/* ── Empty states ───────────────────────────────────────── */
.empty-state {
  padding: 28px 20px;
  text-align: center;
  color: var(--nexus-text-secondary);
  font-size: 14px;
  border-radius: 10px;
  border: 1px dashed var(--nexus-border);
  margin-bottom: 16px;
}

/* ── Recording tab ──────────────────────────────────────── */
.content-row--recording {
  flex-direction: column;
  gap: 12px;
  align-items: stretch;
}
.recording-embed-wrap {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  overflow: hidden;
  background: #000;
}
.recording-iframe {
  width: 100%;
  height: 100%;
  border: none;
}
.recording-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.recording-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}
.rec-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: hsla(220, 20%, 22%, 0.8);
  color: var(--nexus-text-secondary);
  border: var(--nexus-border-width) solid var(--nexus-border);
}
.rec-badge--available {
  color: #4ade80;
  border-color: #4ade8040;
  background: #4ade8010;
}
.rec-watch-btn {
  font-size: 13px;
  min-height: 34px;
  padding: 0 14px;
  text-decoration: none;
}

/* ── Notes tab ──────────────────────────────────────────── */
.content-row--note {
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
}
.note-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.note-owner-badge {
  font-size: 11px;
  color: var(--nexus-text-secondary);
  font-style: italic;
}
.note-rich-text--full {
  font-size: 14px;
  line-height: 1.75;
  color: var(--nexus-text-secondary);
  margin-top: 6px;
  padding-top: 12px;
  border-top: var(--nexus-border-width) solid var(--nexus-border);
}
.note-rich-text--full h1,
.note-rich-text--full h2,
.note-rich-text--full h3 {
  color: var(--nexus-text-primary);
  margin: 16px 0 8px;
}
.note-rich-text--full code {
  background: hsla(220, 20%, 16%, 0.9);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
  font-family: 'Fira Code', monospace;
}
.note-rich-text--full pre {
  background: hsla(220, 20%, 12%, 0.95);
  border: var(--nexus-border-width) solid var(--nexus-border);
  border-radius: 8px;
  padding: 14px;
  overflow-x: auto;
}

/* ── Assignment tab ─────────────────────────────────────── */
.content-row--assignment {
  align-items: center;
  gap: 16px;
}
.assignment-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.assignment-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  border: var(--nexus-border-width) solid var(--nexus-border);
}
.badge--pending {
  color: #f59e0b;
  border-color: #f59e0b40;
  background: #f59e0b10;
}
.badge--solved {
  color: #4ade80;
  border-color: #4ade8040;
  background: #4ade8010;
}
.solve-btn {
  font-size: 13px;
  min-height: 36px;
  padding: 0 16px;
  text-decoration: none;
  white-space: nowrap;
}

/* ── Announcements tab ──────────────────────────────────── */
.ann-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ann-card {
  padding: 16px 20px;
  border-radius: 10px;
  border: var(--nexus-border-width) solid var(--nexus-border);
  background: hsla(220, 15%, 14%, 0.55);
}
.ann-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.ann-header h3 {
  font-size: 15px;
  font-weight: 700;
  color: var(--nexus-text-primary);
  margin: 0;
}
.ann-meta {
  font-size: 11px;
  color: var(--nexus-text-secondary);
  white-space: nowrap;
}
.ann-body {
  font-size: 14px;
  line-height: 1.7;
  color: var(--nexus-text-secondary);
}

</style>