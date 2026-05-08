<template>
  <div class="dashboard-container">
    <div class="nexus-layout">
      <!-- Left Column: Monolith Sidebar -->
      <div class="nexus-sidebar">
        <div class="sidebar-content">
          <!-- Profile Section -->
          <div class="profile-section">
            <div class="avatar-wrapper">
              <img class="avatar" :src="profile.avatar" />
              <div class="avatar-glow"></div>
            </div>
            <div class="profile-info">
              <h1 class="username">{{ scrambledUsername || (profile.user ? profile.user.username : 'Nexus_User') }}</h1>
              <div class="badge-level">Level {{ level }}</div>
            </div>
          </div>

          <!-- XP Progress -->
          <div class="xp-section">
            <div class="xp-bar-container">
              <div class="xp-bar-fill" :style="{ width: xpPercent + '%' }"></div>
              <!-- Segment lines for 'digital' look -->
              <div class="xp-segments" style="display: none;"></div>
            </div>
            <div class="xp-label">XP PROGRESS</div>
          </div>

          <!-- Navigation Menu -->
          <div class="nav-menu">
            <div class="nav-item clickable" :class="{ active: currentView === 'dashboard' }" @click="goToDashboard">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              <span>OVERVIEW</span>
            </div>
            <div class="nav-item clickable" :class="{ active: currentView === 'profile' }" @click="goToSettings">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>PROFILE</span>
            </div>
            <div class="nav-item clickable" :class="{ active: currentView === 'account' }" @click="goToAccount">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3" />
                <path
                  d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24" />
              </svg>
              <span>ACCOUNT</span>
            </div>
            <div class="nav-item clickable" :class="{ active: currentView === 'security' }" @click="goToSecurity">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>SECURITY</span>
            </div>
            <div class="nav-item clickable" :class="{ active: currentView === 'appearance' }" @click="goToAppearance">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="13.5" cy="6.5" r="2.5" />
                <circle cx="19" cy="13.5" r="2.5" />
                <circle cx="8" cy="5.5" r="2.5" />
                <circle cx="5" cy="11.5" r="2.5" />
                <circle cx="7.5" cy="18" r="2.5" />
                <circle cx="15" cy="19" r="2.5" />
              </svg>
              <span>APPEARANCE</span>
            </div>
            <div class="nav-item clickable" v-if="isAdminRole" @click="goToAdmin">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                <path
                  d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              <span>ADMIN PANEL</span>
            </div>
            <div class="nav-item clickable logout" @click="handleLogout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>LOGOUT</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Command Center Grid -->
      <div class="nexus-main">

        <!-- DASHBOARD VIEW -->
        <div v-if="currentView === 'dashboard'" class="dashboard-animate">
          <!-- Top Row: HERO STATS -->
          <div class="hero-stats-row">
            <div class="stats-row-nexus">
              <!-- Solved Problems Hologram -->
              <div class="nexus-card hud-stat solved-hologram">
                <div class="hud-corners">
                  <div class="corner tl"></div>
                  <div class="corner tr"></div>
                  <div class="corner bl"></div>
                  <div class="corner br"></div>
                </div>
                <div class="stat-label">SOLVED_INDEX <Icon type="pie-graph" class="trend-icon pulse-glow"></Icon>
                </div>
                <div class="hologram-ring-container">
                  <div class="dual-pulse"></div>
                  <svg viewBox="0 0 36 36" class="circular-chart">
                    <path class="circle-bg"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path class="circle main" :stroke-dasharray="solvedPercentage.toFixed(1) + ', 100'"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <div class="ring-data">
                    <span class="percent">{{ solvedPercentage.toFixed(1) }}%</span>
                    <div class="ratio-box">
                      <span class="numerator">{{ profile.accepted_number }}</span>
                      <span class="divider">/</span>
                      <span class="denominator">{{ totalProblems }}</span>
                    </div>
                  </div>
                </div>
                <div class="hud-footer">DATA_ACQUIRED_8x</div>
              </div>

              <!-- Total Submissions -->
              <div class="nexus-card hud-stat sub-card">
                <div class="hud-corners">
                  <div class="corner tl"></div>
                  <div class="corner tr"></div>
                  <div class="corner bl"></div>
                  <div class="corner br"></div>
                </div>
                <div class="stat-label">TOTAL_SUBMISSIONS <Icon type="arrow-up-a" class="trend-icon up neon"></Icon>
                </div>
                <div class="data-stream-bg">
                  <div class="stream-line" v-for="n in 3" :key="n"></div>
                </div>
                <div class="stat-val highlight glow-text">{{ profile.submission_number }}</div>
                <div class="hud-footer">BUFFER_SYSTEM_STATUS_OK</div>
                <div class="stat-technical-bg">SUB_LOG</div>
              </div>

              <!-- Global Rank -->
              <div class="nexus-card hud-stat rank-card">
                <div class="hud-corners">
                  <div class="corner tl"></div>
                  <div class="corner tr"></div>
                  <div class="corner bl"></div>
                  <div class="corner br"></div>
                </div>
                <div class="stat-label">GLOBAL_RANK <Icon type="earth" class="trend-icon globe-spin"></Icon>
                </div>
                <div class="shield-container">
                  <div class="rank-shield">
                    <div class="shield-outline"></div>
                    <div class="rank-number">{{ scrambledRank || 'R#' + (profile.rank || '???') }}</div>
                  </div>
                  <div v-if="profile.rank !== undefined && profile.rank_delta !== undefined && profile.rank_delta !== 0"
                    class="rank-delta" :class="profile.rank_delta > 0 ? 'positive' : 'negative'">
                    {{ profile.rank_delta > 0 ? '+' : '' }}{{ profile.rank_delta }} Δ
                  </div>
                </div>
                <div class="hud-footer">{{ profile.rank ? 'INDEXED_POSITION_LIVE' : 'SYNCING_LEADERBOARD...' }}</div>
                <div class="stat-technical-bg">RNK_POS</div>
              </div>

              <!-- Solved Overview -->
              <div class="nexus-card hud-stat overview-card solved-overview">
                <div class="hud-corners">
                  <div class="corner tl"></div>
                  <div class="corner tr"></div>
                  <div class="corner bl"></div>
                  <div class="corner br"></div>
                </div>
                <div class="stat-label">DIFFICULTY_SPLIT <Icon type="stats-bars" class="trend-icon"></Icon>
                </div>
                <div class="energy-mini-grid">
                  <div class="energy-pill easy">
                    <span class="pill-val">{{ solvedEasy }}</span>
                    <div class="bar-pills">
                      <div class="pill-segment" v-for="n in 8" :key="n"
                        :class="{ filled: (solvedEasy / totalEasy * 8) >= n }"></div>
                    </div>
                    <span class="label">EASY_CELL</span>
                  </div>
                  <div class="energy-pill mid">
                    <span class="pill-val">{{ solvedMid }}</span>
                    <div class="bar-pills">
                      <div class="pill-segment" v-for="n in 8" :key="n"
                        :class="{ filled: (solvedMid / totalMid * 8) >= n }"></div>
                    </div>
                    <span class="label">MID_CELL</span>
                  </div>
                  <div class="energy-pill hard">
                    <span class="pill-val">{{ solvedHard }}</span>
                    <div class="bar-pills">
                      <div class="pill-segment" v-for="n in 8" :key="n"
                        :class="{ filled: (solvedHard / totalHard * 8) >= n }"></div>
                    </div>
                    <span class="label">HARD_CELL</span>
                  </div>
                </div>
                <div class="hud-footer">STATUS_OK_200</div>
              </div>
            </div>
          </div>

          <!-- Bottom Row: RECENT ACTIVITY LOGS -->
          <div class="nexus-card hud-stat recent-activity-section">
            <div class="hud-corners">
              <div class="corner tl"></div>
              <div class="corner tr"></div>
              <div class="corner bl"></div>
              <div class="corner br"></div>
            </div>
            <div class="stat-label">RECENT_ACTIVITY_TRACE <Icon type="ios-pulse" class="trend-icon pulse-glow"></Icon>
            </div>

            <div class="activity-logs">
              <div class="log-item" v-for="(submission, index) in submissions" :key="submission.id"
                @click="showSubmissionCode(submission)" :style="{ '--delay': index * 0.1 + 's' }">

                <div class="trace-guide">
                  <div class="trace-line"></div>
                  <div class="trace-node">
                    <div class="pulse-node"></div>
                  </div>
                  <div class="trace-horizontal"></div>
                </div>

                <div class="log-time">{{ formatTime(submission.create_time).split(' ')[1] }}</div>

                <div class="log-info-node">
                  <div class="log-action">BUFFER_STREAM_{{ index.toString().padStart(2, '0') }}</div>
                  <div class="log-subject">{{ submission.problem_title || submission.problem }}</div>
                </div>

                <div class="log-status-pill" :class="getStatusClass(submission.result)">
                  <span class="status-marker"></span>
                  {{ getStatusText(submission.result).toUpperCase() }}
                </div>

                <div class="log-trace-link">
                  <Icon type="ios-arrow-forward"></Icon>
                </div>
              </div>

              <div v-if="submissions.length === 0" class="empty-logs">NO_ACTIVE_DATA_STREAMS</div>
            </div>

            <div class="hud-footer">ACTIVITY_TRACE_ID_X4096</div>
          </div>
        </div>

        <!-- SETTINGS VIEWS -->
        <div v-if="currentView === 'profile'" class="settings-view">
          <div class="nexus-card settings-card">
            <div class="card-header">PROFILE SETTINGS</div>
            <div class="settings-content">
              <ProfileSetting></ProfileSetting>
            </div>
          </div>
        </div>

        <div v-if="currentView === 'account'" class="settings-view">
          <div class="nexus-card settings-card">
            <div class="card-header">ACCOUNT SETTINGS</div>
            <div class="settings-content">
              <AccountSetting></AccountSetting>
            </div>
          </div>
        </div>

        <div v-if="currentView === 'security'" class="settings-view">
          <div class="nexus-card settings-card">
            <div class="card-header">SECURITY SETTINGS</div>
            <div class="settings-content">
              <SecuritySetting></SecuritySetting>
            </div>
          </div>
        </div>

        <div v-if="currentView === 'appearance'" class="settings-view">
          <div class="nexus-card settings-card">
            <div class="card-header">APPEARANCE</div>
            <div class="settings-content">
              <AppearanceSetting></AppearanceSetting>
            </div>
          </div>
        </div>

      </div>
    </div>


    <!-- Submission Code Modal (SS Aligned Aesthetic) -->
    <Modal v-model="codeModalVisible" :width="1000" class-name="nexus-hud-modal">
      <div slot="header" class="modal-nexus-header">
        <div class="header-left">
          <svg class="dot-grid-icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="4" cy="4" r="2" />
            <circle cx="12" cy="4" r="2" />
            <circle cx="20" cy="4" r="2" />
            <circle cx="4" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="20" cy="12" r="2" />
            <circle cx="4" cy="20" r="2" />
            <circle cx="12" cy="20" r="2" />
            <circle cx="20" cy="20" r="2" />
          </svg>
          <span class="modal-title">SUBMISSION DETAIL</span>
        </div>
        <div class="esc-hint" @click="codeModalVisible = false">ESC</div>
      </div>

      <div class="modal-hud-body">
        <div v-if="loadingSubmission" class="modal-loading-pane">
          <Spin size="large"></Spin>
          <div class="loading-text">INITIALIZING_DATA_STREAM...</div>
        </div>

        <div v-else class="modal-scroll-pane nexus-scrollbar">
          <!-- Meta Grid (4 small boxes in 1 row) -->
          <div class="meta-list horizontal-grid">
            <div class="meta-item box">
              <div class="item-icon verdict" :class="getStatusClass(currentSubmission.result)">
                <Icon :type="currentSubmission.result === 0 ? 'checkmark-circled' : 'close-circled'" />
              </div>
              <div class="item-info">
                <span class="item-name">Verdict</span>
              </div>
              <div class="item-tag" :class="getStatusClass(currentSubmission.result)">
                {{ getStatusText(currentSubmission.result).toUpperCase() }}
              </div>
            </div>

            <div class="meta-item box" v-if="currentSubmission.statistic_info">
              <div class="item-icon performance">
                <Icon type="ios-timer-outline" />
              </div>
              <div class="item-info">
                <span class="item-name">Cycles</span>
              </div>
              <div class="item-tag">
                {{ currentSubmission.algorithm_time !== undefined ?
                  currentSubmission.algorithm_time : currentSubmission.statistic_info.time_cost }}MS
              </div>
            </div>

            <div class="meta-item box" v-if="currentSubmission.statistic_info">
              <div class="item-icon memory">
                <Icon type="cube" />
              </div>
              <div class="item-info">
                <span class="item-name">Memory</span>
              </div>
              <div class="item-tag">{{ formatMemory(currentSubmission.statistic_info.memory_cost) }}</div>
            </div>

            <div class="meta-item box">
              <div class="item-icon environment">
                <Icon type="code-working" />
              </div>
              <div class="item-info">
                <span class="item-name">Language</span>
              </div>
              <div class="item-tag highlight">{{ currentSubmission.language }}</div>
            </div>
          </div>

          <!-- Code Viewer section follows -->
          <div class="code-inquest-frame">
            <div class="frame-header">
              <span class="label">SOURCE_CODE_BLOB</span>
              <div class="shorthand-id">ID_{{ currentSubmission.id ? currentSubmission.id.toString().slice(-8) :
                'X-NULL' }}</div>
            </div>
            <div class="code-viewport-nexus">
              <pre class="code-block"><code>{{ currentSubmission.code || 'NO_DATA_AVAILABLE' }}</code></pre>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="modal-hud-footer">
        <div class="footer-left">ESC <span class="dim">to close</span></div>
        <div class="brand-badge">NEXUS V4.2</div>
      </div>
    </Modal>
  </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
import time from '@/utils/time'
import api from '@oj/api'
import { CalendarHeatmap } from 'vue-calendar-heatmap'
import ProfileSetting from '../setting/children/ProfileSetting.vue'
import AccountSetting from '../setting/children/AccountSetting.vue'
import SecuritySetting from '../setting/children/SecuritySetting.vue'
import AppearanceSetting from '../setting/children/AppearanceSetting.vue'

// Import CSS for heatmap if not auto-injected, usually it is.
// If specific style needed: import 'vue-calendar-heatmap/dist/vue-calendar-heatmap.css'

export default {
  components: {
    CalendarHeatmap,
    ProfileSetting,
    AccountSetting,
    SecuritySetting,
    AppearanceSetting
  },
  data() {
    return {
      currentView: 'dashboard', // dashboard, profile, account, security, appearance
      username: '',
      profile: {},
      scrambledUsername: '',
      scrambledRank: '',
      problems: [],
      submissions: [],
      heatmapData: [],
      heatmapEndDate: '',
      codeModalVisible: false,
      currentSubmission: {},
      loadingSubmission: false,
      totalProblems: 0,
      totalEasy: 0,
      totalMid: 0,
      totalHard: 0,
      solvedEasy: '-',
      solvedMid: '-',
      solvedHard: '-'
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    init() {
      this.username = this.$route.query.username || this.$store.getters.user.username
      api.getUserInfo(this.username).then(res => {
        this.changeDomTitle({ title: res.data.data.user.username })
        this.profile = res.data.data
        this.username = res.data.data.user.username // Ensure username is set from profile

        // Decryption Animation Triggers
        this.scrambleText('scrambledUsername', this.username)
        this.scrambleText('scrambledRank', 'R#' + (this.profile.rank || '???'))

        this.heatmapEndDate = time.utcToLocal(new Date(), 'YYYY-MM-DD')

        this.getSolvedProblems()
        this.getRecentSubmissions()
        this.getProblemStats()
      })
    },
    // View Switchers
    goToDashboard() {
      this.currentView = 'dashboard'
    },
    goToSettings() {
      this.currentView = 'profile'
    },
    goToAccount() {
      this.currentView = 'account'
    },
    goToSecurity() {
      this.currentView = 'security'
    },
    goToAppearance() {
      this.currentView = 'appearance'
    },

    // Decryption Animation Logic
    scrambleText(dataKey, finalString, duration = 800) {
      if (!finalString) return;
      const chars = '01&?$#@!%*^X_';
      let iterations = 0;
      const maxIterations = duration / 50;
      const length = finalString.length;

      const interval = setInterval(() => {
        this[dataKey] = finalString.split('').map((char, index) => {
          if (index < iterations / (maxIterations / length)) return char;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');

        iterations++;
        if (iterations >= maxIterations) {
          clearInterval(interval);
          this[dataKey] = finalString;
        }
      }, 50);
    },
    // ... Preserved methods ...
    getSolvedProblems() {
      let ACMProblems = this.profile.acm_problems_status.problems || {}
      let OIProblems = this.profile.oi_problems_status.problems || {}
      let ACProblems = []
      for (let problems of [ACMProblems, OIProblems]) {
        Object.keys(problems).forEach(problemID => {
          if (problems[problemID]['status'] === 0) {
            ACProblems.push(problems[problemID]['_id'])
          }
        })
      }
      ACProblems = [...new Set(ACProblems)]
      ACProblems.sort()
      this.problems = ACProblems
    },
    getRecentSubmissions() {
      const targetUsername = this.username || this.$store.getters.user.username
      const isOwnProfile = targetUsername === this.$store.getters.user.username
      const params = {
        username: targetUsername
      }
      if (isOwnProfile) {
        params.myself = 1
      }
      api.getSubmissionList(0, 50, params).then(res => {
        this.submissions = res.data.data.results
      })
    },
    getProblemStats() {
      api.getProblemList(0, 10000).then(res => {
        const allProblems = res.data.data.results
        this.totalProblems = res.data.data.total
        let tEasy = 0; let tMid = 0; let tHard = 0
        const difficultyMap = {}
        allProblems.forEach(p => {
          difficultyMap[p._id] = p.difficulty
          if (p.difficulty === 'Low') tEasy++
          else if (p.difficulty === 'Mid') tMid++
          else if (p.difficulty === 'High') tHard++
        })
        this.totalEasy = tEasy; this.totalMid = tMid; this.totalHard = tHard
        let sEasy = 0; let sMid = 0; let sHard = 0
        this.problems.forEach(pid => {
          const diff = difficultyMap[pid]
          if (diff === 'Low') sEasy++
          else if (diff === 'Mid') sMid++
          else if (diff === 'High') sHard++
        })
        this.solvedEasy = sEasy; this.solvedMid = sMid; this.solvedHard = sHard
      })
    },
    goProblem(problemID) {
      this.$router.push({ name: 'problem-details', params: { problemID: problemID } })
    },
    freshProblemDisplayID() {
      api.freshDisplayID().then(res => {
        this.$success('Update successfully')
        this.init()
      })
    },
    showSubmissionCode(submission) {
      this.currentSubmission = submission
      this.codeModalVisible = true
      this.loadingSubmission = true

      api.getSubmission(submission.id).then(res => {
        this.currentSubmission = res.data.data
        this.loadingSubmission = false
      }).catch(() => {
        this.$error('Failed to load submission details')
        this.loadingSubmission = false
      })
    },
    handleLogout() {
      api.logout().then(() => {
        this.$success('Logged out successfully')
        this.$router.push('/')
        location.reload()
      })
    },
    goToAdmin() {
      window.open('/admin/')
    },
    // Helpers
    getStatusColor(status) {
      const statusColors = {
        0: '#19be6b', '-1': '#ed4014', '-2': '#ff9900', 1: '#ed4014',
        2: '#ed4014', 3: '#ed4014', 4: '#ed4014', 5: '#ff9900',
        6: '#2d8cf0', 7: '#2d8cf0', 8: '#ff9900', 9: '#2d8cf0'
      }
      return statusColors[status] || '#808695'
    },
    getStatusText(status) {
      const statusTexts = {
        '-2': 'Compile Error', '-1': 'Wrong Answer', 0: 'Accepted',
        1: 'CPU Time Limit Exceeded', 2: 'Real Time Limit Exceeded', 3: 'Memory Limit Exceeded',
        4: 'Runtime Error', 5: 'System Error', 6: 'Pending', 7: 'Judging',
        8: 'Partial Accepted', 9: 'Submitting'
      }
      return statusTexts[status] || 'Unknown'
    },
    getStatusClass(status) {
      if (status === 0) return 'success'
      if (status === 6 || status === 7 || status === 9) return 'warning'
      return 'error'
    },
    formatTime(timestamp) {
      return time.utcToLocal(timestamp, 'YYYY-MM-DD HH:mm')
    },
    formatMemory(bytes) {
      if (!bytes) return '0KB'
      const kb = bytes / 1024
      return kb < 1024 ? kb.toFixed(0) + 'KB' : (kb / 1024).toFixed(2) + 'MB'
    },
    getGithubUsername(url) {
      if (!url) return ''
      return url.endsWith('/') ? url.slice(0, -1).split('/').pop() : url.split('/').pop()
    },
    calculateTopPercent() {
      // Mock calculation for visual fidelity
      return '2%'
    }
  },
  computed: {
    ...mapGetters(['user', 'isAdminRole']),
    refreshVisible() {
      if (!this.username) return true
      if (this.username && this.username === this.$store.getters.user.username) return true
      return false
    },
    level() {
      if (!this.profile.xp) return 1
      return Math.floor(Math.sqrt(this.profile.xp / 10)) + 1
    },
    nextLevelXp() {
      return 10 * Math.pow(this.level, 2)
    },
    xpPercent() {
      if (!this.profile.xp) return 0
      let currentLevelStart = 10 * Math.pow(this.level - 1, 2)
      let nextLevelStart = 10 * Math.pow(this.level, 2)
      let progress = (this.profile.xp - currentLevelStart) / (nextLevelStart - currentLevelStart) * 100
      return Math.min(Math.max(progress, 0), 100)
    },
    currentSubmissionStatus() {
      if (!this.currentSubmission.result) return 'default'
      const color = this.getStatusColor(this.currentSubmission.result)
      if (color === '#19be6b') return 'success'
      if (color === '#ed4014') return 'error'
      if (color === '#ff9900') return 'warning'
      return 'default'
    },
    solvedPercentage() {
      if (!this.totalProblems) return 0
      return (this.profile.accepted_number / this.totalProblems) * 100
    },
    acceptanceRate() {
      if (!this.profile.submission_number) return 0
      return ((this.profile.accepted_number / this.profile.submission_number) * 100).toFixed(2)
    }
  },
  watch: {
    codeModalVisible(val) {
      if (val) {
        document.body.classList.add('nexus-modal-open')
      } else {
        document.body.classList.remove('nexus-modal-open')
      }
    }
  }
}
</script>


<style lang="less" scoped>
@import '../../../../styles/theme.less';

/* USER DASHBOARD — TERRACOTTA FORGE */

.dashboard-container {
  width: 100%;
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  color: var(--nexus-text-primary);
  background-color: transparent;
  min-height: 100vh;
}

.nexus-layout {
  display: flex;
  gap: 24px;
  max-width: 1500px;
  margin: 0 auto;
  padding: 120px 24px 60px;
}

/* Sidebar */
.nexus-sidebar {
  width: 280px;
  flex-shrink: 0;

  .sidebar-content {
    position: sticky;
    top: 120px;
    background: var(--nexus-surface);
    border: var(--nexus-border-width) solid var(--nexus-border-solid);
    box-shadow: var(--nexus-shadow-brutal);
    padding: 24px;
    min-height: 480px;
    display: flex;
    flex-direction: column;
    transition: var(--nexus-transition);
  }
}

/* Profile Section */
.profile-section {
  text-align: center;
  margin-bottom: 24px;

  .avatar-wrapper {
    position: relative;
    width: 110px;
    height: 110px;
    margin: 0 auto 14px;

    .avatar {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border: var(--nexus-border-width) solid var(--nexus-border-solid);
    }

    .avatar-glow {
      display: none;
    }
  }

  .username {
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-size: 22px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 8px;
    color: var(--nexus-text-primary);
  }

  .badge-level {
    display: inline-block;
    padding: 3px 12px;
    border: var(--nexus-border-width) solid var(--nexus-primary);
    color: var(--nexus-primary);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    background: rgba(var(--nexus-primary-rgb), 0.1);
  }
}

/* XP Bar */
.xp-section {
  margin-bottom: 24px;

  .xp-bar-container {
    height: 6px;
    background: var(--nexus-border);
    position: relative;
    overflow: hidden;
    margin-bottom: 6px;

    .xp-bar-fill {
      height: 100%;
      background: var(--nexus-primary);
      transition: width 1s ease-out;
      box-shadow: 0 0 8px var(--nexus-primary);
    }
  }

  .xp-label {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--nexus-text-muted);
  }
}

/* Nav Menu */
.nav-menu {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: var(--nexus-border-width) solid transparent;
  font-family: var(--font-subheading, 'Inter', sans-serif);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--nexus-text-secondary);
  cursor: pointer;
  transition: var(--nexus-transition);

  svg {
    stroke: var(--nexus-text-secondary);
    transition: var(--nexus-transition);
  }

  &:hover,
  &.active {
    color: var(--nexus-primary);
    border-color: var(--nexus-primary);
    background: rgba(var(--nexus-primary-rgb), 0.08);
    transform: translateX(4px);

    svg {
      stroke: var(--nexus-primary);
    }
  }

  &.active {
    border-left: var(--nexus-border-width) solid var(--nexus-primary);
    background: rgba(var(--nexus-primary-rgb), 0.12);
  }

  &.logout {
    color: var(--nexus-danger);
    margin-top: auto;

    svg {
      stroke: var(--nexus-danger);
    }

    &:hover {
      border-color: var(--nexus-danger);
      background: rgba(239, 68, 68, 0.08);
    }
  }
}

/* Main Content */
.nexus-main {
  flex: 1;
  min-width: 0;
}

/* Nexus Card Base */
.nexus-card {
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border-solid);
  box-shadow: var(--nexus-shadow-brutal);
  transition: var(--nexus-transition);

  &:hover {
    transform: translate(-2px, -2px);
    box-shadow: var(--nexus-shadow-brutal-hover);
    border-color: var(--nexus-primary);
  }
}

/* HUD Corners */
.hud-corners {
  position: relative;

  .corner {
    position: absolute;
    width: 8px;
    height: 8px;
    border-color: var(--nexus-primary);
    border-style: solid;
    opacity: 0.6;

    &.tl {
      top: -1px;
      left: -1px;
      border-width: 2px 0 0 2px;
    }

    &.tr {
      top: -1px;
      right: -1px;
      border-width: 2px 2px 0 0;
    }

    &.bl {
      bottom: -1px;
      left: -1px;
      border-width: 0 0 2px 2px;
    }

    &.br {
      bottom: -1px;
      right: -1px;
      border-width: 0 2px 2px 0;
    }
  }
}

/* Hero Stats Row */
.hero-stats-row {
  margin-bottom: 20px;
}

.stats-row-nexus {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.hud-stat {
  padding: 20px;
  position: relative;
  overflow: hidden;

  .stat-label {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--nexus-text-muted);
    margin-bottom: 12px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .stat-val {
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-size: 42px;
    font-weight: 900;
    color: var(--nexus-text-primary);
    line-height: 1;

    &.highlight {
      color: var(--nexus-primary);
    }

    &.glow-text {
      text-shadow: 0 0 20px rgba(var(--nexus-primary-rgb), 0.4);
    }
  }

  .hud-footer {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--nexus-text-muted);
    margin-top: 12px;
    opacity: 0.5;
  }

  .stat-technical-bg {
    position: absolute;
    bottom: 12px;
    right: 14px;
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 32px;
    font-weight: 900;
    color: rgba(var(--nexus-primary-rgb), 0.05);
    pointer-events: none;
    line-height: 1;
  }
}

/* Circular Chart (Solved) */
.hologram-ring-container {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto 12px;

  .circular-chart {
    width: 100%;
    height: 100%;

    .circle-bg {
      fill: none;
      stroke: var(--nexus-border);
      stroke-width: 3;
    }

    .circle {
      fill: none;
      stroke: var(--nexus-primary);
      stroke-width: 3;
      stroke-linecap: square;
      transform: rotate(-90deg);
      transform-origin: 50% 50%;
      filter: drop-shadow(0 0 6px var(--nexus-primary));
      transition: stroke-dasharray 1s ease-out;
    }
  }

  .ring-data {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;

    .percent {
      font-family: var(--font-heading, 'Space Grotesk', sans-serif);
      font-size: 18px;
      font-weight: 900;
      color: var(--nexus-primary);
      display: block;
    }

    .ratio-box {
      display: flex;
      align-items: center;
      gap: 2px;
      justify-content: center;
      font-family: var(--font-body, 'JetBrains Mono', monospace);
      font-size: 10px;

      .numerator {
        color: var(--nexus-primary);
        font-weight: 700;
      }

      .divider {
        color: var(--nexus-text-muted);
      }

      .denominator {
        color: var(--nexus-text-muted);
      }
    }
  }
}

.dual-pulse {
  display: none;
}

/* Removed for forge aesthetic */

/* Rank Shield */
.shield-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 0;

  .rank-shield {
    position: relative;
    width: 80px;
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: var(--nexus-border-width) solid var(--nexus-primary);
    background: rgba(var(--nexus-primary-rgb), 0.08);
    clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);

    .rank-number {
      font-family: var(--font-heading, 'Space Grotesk', sans-serif);
      font-size: 15px;
      font-weight: 900;
      color: var(--nexus-primary);
      text-align: center;
      letter-spacing: -0.02em;
    }
  }

  .rank-delta {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 12px;
    font-weight: 700;
    padding: 3px 10px;
    border: var(--nexus-border-width) solid;

    &.positive {
      border-color: var(--nexus-success);
      color: var(--nexus-success);
    }

    &.negative {
      border-color: var(--nexus-danger);
      color: var(--nexus-danger);
    }
  }
}

/* Difficulty Split (Energy Grid) */
.energy-mini-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;

  .energy-pill {
    display: grid;
    grid-template-columns: 28px 1fr auto;
    align-items: center;
    gap: 10px;

    .pill-val {
      font-family: var(--font-heading, 'Space Grotesk', sans-serif);
      font-size: 18px;
      font-weight: 900;
    }

    .bar-pills {
      display: flex;
      gap: 3px;

      .pill-segment {
        height: 6px;
        flex: 1;
        background: var(--nexus-border);

        &.filled {
          background: currentColor;
        }
      }
    }

    .label {
      font-family: var(--font-body, 'JetBrains Mono', monospace);
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      opacity: 0.6;
      white-space: nowrap;
    }

    &.easy {
      color: var(--nexus-success);
    }

    &.mid {
      color: var(--nexus-warning);
    }

    &.hard {
      color: var(--nexus-danger);
    }
  }
}

/* Data Stream BG */
.data-stream-bg {
  display: none;
}

/* Recent Activity */
.recent-activity-section {
  padding: 20px;
  margin-top: 4px;
}

.activity-logs {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 8px;
}

.log-item {
  display: grid;
  grid-template-columns: 40px 70px 1fr auto 28px;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: var(--nexus-border-width) solid var(--nexus-border);
  cursor: pointer;
  transition: var(--nexus-transition);
  animation: forge-fadein 0.4s ease both;
  animation-delay: var(--delay, 0s);

  &:hover {
    border-color: var(--nexus-primary);
    background: var(--nexus-surface-hover);
    transform: translateX(4px);
  }
}

@keyframes forge-fadein {
  from {
    opacity: 0;
    transform: translateX(-8px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.trace-guide {
  display: flex;
  align-items: center;
  gap: 0;
  position: relative;
}

.trace-line {
  display: none;
}

.trace-node {
  width: 10px;
  height: 10px;
  border: var(--nexus-border-width) solid var(--nexus-primary);
  background: rgba(var(--nexus-primary-rgb), 0.2);
  flex-shrink: 0;
}

.trace-horizontal {
  display: none;
}

.pulse-node {
  display: none;
}

.log-time {
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 11px;
  color: var(--nexus-text-muted);
  letter-spacing: 0.02em;
}

.log-info-node {
  .log-action {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 9px;
    color: var(--nexus-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 2px;
  }

  .log-subject {
    font-family: var(--font-subheading, 'Inter', sans-serif);
    font-size: 13px;
    font-weight: 700;
    color: var(--nexus-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 280px;
  }
}

.log-status-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border: var(--nexus-border-width) solid;
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;

  .status-marker {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: currentColor;
    flex-shrink: 0;
  }

  &.success {
    border-color: var(--nexus-success);
    color: var(--nexus-success);
  }

  &.warning {
    border-color: var(--nexus-warning);
    color: var(--nexus-warning);
  }

  &.error {
    border-color: var(--nexus-danger);
    color: var(--nexus-danger);
  }
}

.log-trace-link {
  color: var(--nexus-text-muted);
}

.empty-logs {
  text-align: center;
  padding: 40px;
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 12px;
  color: var(--nexus-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

/* Trend Icon */
.trend-icon {
  font-size: 16px;
  opacity: 0.7;

  &.pulse-glow {
    color: var(--nexus-primary);
  }

  &.globe-spin {
    color: var(--nexus-info);
  }

  &.up.neon {
    color: var(--nexus-success);
  }
}

/* Settings View */
.settings-view {
  width: 100%;
}

.settings-card {
  padding: 0;

  .card-header {
    background: var(--nexus-bg);
    border-bottom: var(--nexus-border-width) solid var(--nexus-border-solid);
    padding: 16px 24px;
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-size: 14px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--nexus-primary);
  }

  .settings-content {
    padding: 24px;
  }
}

/* Dashboard animate */
.dashboard-animate {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Modal */
.nexus-hud-modal {
  :deep(.ivu-modal) {
    background: var(--nexus-surface) !important;
    border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
    border-radius: 0 !important;
    box-shadow: 8px 8px 0px rgba(0, 0, 0, 0.7) !important;
  }

  :deep(.ivu-modal-content-drag) {
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
  }
}

.modal-nexus-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;

    .dot-grid-icon {
      color: var(--nexus-primary);
    }

    .modal-title {
      font-family: var(--font-heading, 'Space Grotesk', sans-serif);
      font-size: 14px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--nexus-text-primary);
    }
  }

  .esc-hint {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--nexus-text-muted);
    border: var(--nexus-border-width) solid var(--nexus-border);
    padding: 2px 8px;
    cursor: pointer;
    transition: var(--nexus-transition);

    &:hover {
      border-color: var(--nexus-danger);
      color: var(--nexus-danger);
    }
  }
}

.modal-hud-body {
  padding: 8px;
}

.modal-loading-pane {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px 0;

  .loading-text {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 12px;
    color: var(--nexus-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
}

.modal-scroll-pane {
  max-height: 70vh;
  overflow-y: auto;
}

/* Meta Grid */
.meta-list.horizontal-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.meta-item.box {
  background: var(--nexus-bg);
  border: var(--nexus-border-width) solid var(--nexus-border);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: var(--nexus-transition);

  &:hover {
    border-color: var(--nexus-primary);
  }

  .item-icon {
    font-size: 20px;
    color: var(--nexus-text-secondary);

    &.verdict.success {
      color: var(--nexus-success);
    }

    &.verdict.error {
      color: var(--nexus-danger);
    }

    &.verdict.warning {
      color: var(--nexus-warning);
    }

    &.performance {
      color: var(--nexus-warning);
    }

    &.memory {
      color: var(--nexus-info);
    }

    &.environment {
      color: var(--nexus-primary);
    }
  }

  .item-info .item-name {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--nexus-text-muted);
  }

  .item-tag {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 12px;
    font-weight: 700;
    color: var(--nexus-text-primary);
    text-transform: uppercase;

    &.success {
      color: var(--nexus-success);
    }

    &.error {
      color: var(--nexus-danger);
    }

    &.warning {
      color: var(--nexus-warning);
    }

    &.highlight {
      color: var(--nexus-primary);
    }
  }
}

/* Code Frame */
.code-inquest-frame {
  border: var(--nexus-border-width) solid var(--nexus-border-solid);

  .frame-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    background: var(--nexus-bg);
    border-bottom: var(--nexus-border-width) solid var(--nexus-border-solid);

    .label {
      font-family: var(--font-body, 'JetBrains Mono', monospace);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--nexus-primary);
    }

    .shorthand-id {
      font-family: var(--font-body, 'JetBrains Mono', monospace);
      font-size: 10px;
      color: var(--nexus-text-muted);
    }
  }

  .code-viewport-nexus {
    max-height: 400px;
    overflow-y: auto;

    .code-block {
      margin: 0;
      padding: 16px;
      font-family: var(--font-body, 'JetBrains Mono', monospace);
      font-size: 13px;
      line-height: 1.6;
      color: var(--nexus-text-primary);
      background: var(--nexus-bg);
      white-space: pre-wrap;
      word-break: break-word;
    }
  }
}

.modal-hud-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-top: var(--nexus-border-width) solid var(--nexus-border);
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 11px;
  color: var(--nexus-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;

  .dim {
    opacity: 0.5;
  }

  .brand-badge {
    color: var(--nexus-primary);
    font-weight: 700;
  }
}

.nexus-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: var(--nexus-primary) transparent;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--nexus-primary);
  }
}
</style>

<style lang="less">
/* Global Modal Overrides for Dashboard — Terracotta Forge */
@import '../../../../styles/theme.less';

.nexus-hud-modal .ivu-modal {
  background: var(--nexus-surface) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  box-shadow: 8px 8px 0px rgba(0, 0, 0, 0.7) !important;
}

.nexus-hud-modal .ivu-modal-mask {
  background: rgba(0, 0, 0, 0.75) !important;
}

.nexus-hud-modal .ivu-modal-header {
  background: var(--nexus-bg) !important;
  border-bottom: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  padding: 14px 20px !important;
}

.nexus-hud-modal .ivu-modal-body {
  background: var(--nexus-surface) !important;
  padding: 16px 20px !important;
}

.nexus-hud-modal .ivu-modal-footer {
  background: var(--nexus-bg) !important;
  border-top: var(--nexus-border-width) solid var(--nexus-border) !important;
  border-radius: 0 !important;
  padding: 0 !important;
}

body.nexus-modal-open .dashboard-container {
  filter: blur(3px) !important;
  transition: filter 0.3s ease !important;
}
</style>
