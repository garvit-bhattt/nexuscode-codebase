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
              <div class="id-tag">REF: {{ profile.user ? profile.user.id : 'N/A' }}</div>
              <h1 class="username">{{ profile.user ? profile.user.username : 'Nexus_User' }}</h1>
              <div class="badge-level">
                <span class="lvl-label">CORE LEVEL</span>
                <span class="lvl-num">{{ level }}</span>
              </div>
            </div>
          </div>

          <!-- XP Progress -->
          <div class="xp-section">
            <div class="xp-header">
              <span class="xp-label">XP ARCHIVE</span>
              <span class="xp-value">{{ profile.xp || 0 }} / {{ nextLevelXp }}</span>
            </div>
            <div class="xp-bar-container">
              <div class="xp-bar-fill" :style="{ width: xpPercent + '%' }"></div>
              <div class="xp-segments">
                <span v-for="i in 10" :key="i"></span>
              </div>
            </div>
          </div>

          <!-- Navigation Menu -->
          <div class="nav-menu">
            <div class="nav-item clickable" :class="{ active: currentView === 'dashboard' }" @click="goToDashboard">
              <div class="nav-indicator"></div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              <span>OVERVIEW</span>
            </div>
            <div class="nav-item clickable" :class="{ active: currentView === 'profile' }" @click="goToSettings">
              <div class="nav-indicator"></div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>PROFILE</span>
            </div>
            <div class="nav-item clickable" :class="{ active: currentView === 'account' }" @click="goToAccount">
              <div class="nav-indicator"></div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3" />
                <path
                  d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24" />
              </svg>
              <span>ACCOUNT</span>
            </div>
            <div class="nav-item clickable" :class="{ active: currentView === 'security' }" @click="goToSecurity">
              <div class="nav-indicator"></div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>SECURITY</span>
            </div>
            <div class="nav-item clickable" :class="{ active: currentView === 'appearance' }" @click="goToAppearance">
              <div class="nav-indicator"></div>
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
              <div class="nav-indicator"></div>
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
            <!-- Solved Problems Hologram Ring -->
            <div class="nexus-card solved-hologram">
              <div class="card-header">
                <span>SOLVED PROBLEMS</span>
                <span class="pulse-dot"></span>
              </div>
              <div class="card-body">
                <div class="hologram-ring-container">
                  <div class="hologram-effect"></div>
                  <svg viewBox="0 0 36 36" class="circular-chart">
                    <path class="circle-bg"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path class="circle" :stroke-dasharray="solvedPercentage + ', 100'"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <div class="ring-data">
                    <span class="percent">{{ solvedPercentage.toFixed(0) }}%</span>
                    <span class="ratio">{{ profile.accepted_number }}<span class="sep">/</span>{{ totalProblems }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2x2 Stats Grid -->
            <div class="stats-grid-quad">
              <div class="nexus-card small-stat">
                <div class="stat-inner">
                  <div class="stat-label">
                    <span>TOTAL SUBMISSIONS</span>
                    <Icon type="arrow-up-a" class="trend-icon up"></Icon>
                  </div>
                  <div class="stat-val">{{ profile.submission_number }}</div>
                  <div class="stat-sub">Across all problems</div>
                </div>
                <div class="card-accent success"></div>
              </div>
              <div class="nexus-card small-stat">
                <div class="stat-inner">
                  <div class="stat-label">
                    <span>GLOBAL RANK</span>
                    <Icon type="earth" class="trend-icon info"></Icon>
                  </div>
                  <div class="stat-val highlight">Top {{ calculateTopPercent() }}</div>
                  <div class="stat-sub">Nexus Global Index</div>
                </div>
                <div class="card-accent warning"></div>
              </div>
              <div class="nexus-card small-stat difficulty-stat">
                <div class="stat-inner">
                  <div class="stat-label">
                    <span>SOLVED OVERVIEW</span>
                    <Icon type="pie-graph" class="trend-icon up"></Icon>
                  </div>
                  <div class="difficulty-bars">
                    <div class="diff-bar-item easy">
                      <div class="labels">
                        <span>Low</span>
                        <span>{{ solvedEasy }}</span>
                      </div>
                      <div class="bar-bg">
                        <div class="bar-fill" :style="{ width: (solvedEasy / totalEasy * 100 || 0) + '%' }"></div>
                      </div>
                    </div>
                    <div class="diff-bar-item mid">
                      <div class="labels">
                        <span>Mid</span>
                        <span>{{ solvedMid }}</span>
                      </div>
                      <div class="bar-bg">
                        <div class="bar-fill" :style="{ width: (solvedMid / totalMid * 100 || 0) + '%' }"></div>
                      </div>
                    </div>
                    <div class="diff-bar-item hard">
                      <div class="labels">
                        <span>High</span>
                        <span>{{ solvedHard }}</span>
                      </div>
                      <div class="bar-bg">
                        <div class="bar-fill" :style="{ width: (solvedHard / totalHard * 100 || 0) + '%' }"></div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="card-accent info"></div>
              </div>
              <div class="nexus-card small-stat">
                <div class="stat-inner">
                  <div class="stat-label">
                    <span>SCHOOL RATING</span>
                    <Icon type="university" class="trend-icon"></Icon>
                  </div>
                  <div class="stat-val text-sm">{{ profile.school || 'Unverified' }}</div>
                  <div class="stat-sub">Academic affiliation</div>
                </div>
                <div class="card-accent primary"></div>
              </div>
            </div>
          </div>

          <!-- Middle Row: HEATMAP -->
          <div class="nexus-card heatmap-section">
            <div class="card-header">
              <div class="header-left">
                <span>ACTIVITY ARCHIVE</span>
                <span class="sub-header">// PASSIVE SCAN: 365 DAYS</span>
              </div>
              <div class="header-right">
                <div class="heatmap-legend">
                  <span>Less</span>
                  <div class="squares">
                    <div v-for="c in ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353']" :key="c" :style="{ background: c }"></div>
                  </div>
                  <span>More</span>
                </div>
              </div>
            </div>
            <div class="heatmap-container">
              <calendar-heatmap v-if="heatmapData.length > 0 || username" :values="heatmapData" :end-date="new Date()"
                :range-color="['#161b22', '#104e4c', '#009ba6', '#00f2ff', '#00f2ff']" :no-data-color="'#111827'"
                tooltip-unit="submissions"></calendar-heatmap>
            </div>
          </div>

          <!-- Bottom Row: RECENT ACTIVITY LOGS -->
          <div class="nexus-card recent-activity-section">
            <div class="card-header">
              <span>TERMINAL FEED: RECENT LOGS</span>
              <div class="header-actions">
                <span class="feed-status">LIVE</span>
                <span class="dots">...</span>
              </div>
            </div>
            <div class="activity-logs nexus-scrollbar">
              <div class="log-item" v-for="submission in submissions" :key="submission.id"
                @click="showSubmissionCode(submission)">
                <div class="log-time">[{{ formatTime(submission.create_time).split(' ')[1] }}]</div>
                <div class="log-sep">::</div>
                <div class="log-content">
                  <span class="log-action">EXECUTION COMPLETED</span>
                  <span class="log-arrow">→</span>
                  <span class="log-subject">{{ submission.problem_title || submission.problem }}</span>
                </div>
                <div class="log-status" :class="getStatusClass(submission.result)">
                  <Icon :type="submission.result === 0 ? 'checkmark-round' : 'close-round'" class="status-icon"></Icon>
                  {{ getStatusText(submission.result) }}
                </div>
              </div>
              <div v-if="submissions.length === 0" class="empty-logs">
                <div class="empty-icon"><Icon type="ios-pulse-strong" /></div>
                <span>NO RECENT ACTIVITY DETECTED</span>
              </div>
            </div>
          </div>
        </div>

        <!-- SETTINGS VIEWS -->
        <div v-if="currentView === 'profile'" class="settings-view">
          <div class="nexus-card settings-card">
            <div class="card-header">PROFILE ARCHIVE // ACCESS GRANTED</div>
            <div class="settings-content">
              <ProfileSetting></ProfileSetting>
            </div>
          </div>
        </div>

        <div v-if="currentView === 'account'" class="settings-view">
          <div class="nexus-card settings-card">
            <div class="card-header">ACCOUNT CORE // MODIFY STATUS</div>
            <div class="settings-content">
              <AccountSetting></AccountSetting>
            </div>
          </div>
        </div>

        <div v-if="currentView === 'security'" class="settings-view">
          <div class="nexus-card settings-card">
            <div class="card-header">SECURITY PROTOCOLS // ENCRYPTION</div>
            <div class="settings-content">
              <SecuritySetting></SecuritySetting>
            </div>
          </div>
        </div>

        <div v-if="currentView === 'appearance'" class="settings-view">
          <div class="nexus-card settings-card">
            <div class="card-header">VISUAL INTERFACE // THEME ENGINE</div>
            <div class="settings-content">
              <AppearanceSetting></AppearanceSetting>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- Submission Code Modal (Preserved Functionality) -->
    <Modal v-model="codeModalVisible" :width="900" :class-name="'submission-modal-' + currentSubmissionStatus">
      <div slot="header" class="modal-header-nexus">
        <div class="header-left">
          <Icon type="code-working" />
          <h3>{{ currentSubmission.problem_title || currentSubmission.problem }}</h3>
        </div>
        <Tag :color="getStatusColor(currentSubmission.result)" class="premium-tag">{{ getStatusText(currentSubmission.result) }}</Tag>
      </div>
      <div v-if="loadingSubmission" style="text-align: center; padding: 60px;">
        <Spin size="large">
          <Icon type="load-c" size="32" class="ivu-load-loop"></Icon>
        </Spin>
        <p style="margin-top: 15px; color: #94a3b8; font-family: 'JetBrains Mono';">RETRIEVING SOURCE CODE...</p>
      </div>
      <div v-else class="modal-body-nexus">
        <div class="submission-meta" v-if="currentSubmission.statistic_info">
          <div class="meta-item">
            <span class="label">LANG</span>
            <span class="value">{{ currentSubmission.language }}</span>
          </div>
          <div class="meta-item">
            <span class="label">TIME</span>
            <span class="value">{{ currentSubmission.algorithm_time !== undefined ?
            currentSubmission.algorithm_time : currentSubmission.statistic_info.time_cost }}ms</span>
          </div>
          <div class="meta-item">
            <span class="label">MEM</span>
            <span class="value">{{ formatMemory(currentSubmission.statistic_info.memory_cost) }}</span>
          </div>
        </div>
        <div class="code-container nexus-scrollbar">
          <pre><code>{{ currentSubmission.code || 'Code not available' }}</code></pre>
        </div>
      </div>
      <div slot="footer">
        <Button type="ghost" @click="codeModalVisible = false" class="nexus-btn">CLOSE TERMINAL</Button>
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
      problems: [],
      submissions: [],
      heatmapData: [], // New data property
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
        this.getSolvedProblems()
        this.getRecentSubmissions()
        this.getProblemStats()
        this.getHeatmapData() // Fetch heatmap data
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

    getHeatmapData() {
      api.getSubmissionHeatmap(this.username).then(res => {
        const data = res.data.data || []
        // Transform [[date, count], ...] to [{date: date, count: count}, ...]
        this.heatmapData = data.map(item => {
          // Ensure usage of UTC to Local or just date string
          // Assuming item[0] is 'YYYY-MM-DD'
          return { date: item[0], count: item[1] }
        })
      })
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
      api.getProblemList(0, 1000).then(res => {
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
      if (status === 0) return 'status-accepted'
      if (status === 6 || status === 7 || status === 9) return 'status-pending'
      return 'status-error'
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
  }
}
</script>

<style lang="less" scoped>
@import '../../../../styles/theme.less';

// ------------------------------------
// NEXUS COMMAND CENTER: ULTIMATE REFINED
// ------------------------------------
@neon-blue: #00f2ff;
@neon-green: #39d353;
@neon-purple: #bd93f9;
@glass-bg: rgba(13, 17, 23, 0.7);
@border-color: rgba(255, 255, 255, 0.1);
@nexus-danger: #ff4d4f;
@nexus-warning: #faad14;

.dashboard-container {
  width: 100%;
  margin-top: -64px; // Align with navbar
  font-family: 'Inter', 'JetBrains Mono', monospace;
  color: var(--nexus-text-primary);
  background-color: #0d1117;
  background-image:
    radial-gradient(circle at 20% 30%, rgba(0, 242, 255, 0.03) 0%, transparent 40%),
    radial-gradient(circle at 80% 70%, rgba(189, 147, 249, 0.03) 0%, transparent 40%);
  min-height: 100vh;
}

.nexus-layout {
  display: flex;
  gap: 40px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 104px 40px 40px; // Top padding for 64px nav + 40px gap
}

// -------------------
// SIDEBAR (Monolith)
// -------------------
.nexus-sidebar {
  width: 320px;
  flex-shrink: 0;

  .sidebar-content {
    position: sticky;
    top: 104px;
    background: @glass-bg;
    backdrop-filter: blur(24px) saturate(180%);
    border: 1px solid @border-color;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    border-radius: 16px;
    padding: 32px;
    min-height: calc(100vh - 144px);
    display: flex;
    flex-direction: column;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, @neon-blue, transparent);
      opacity: 0.5;
    }
  }

  .profile-section {
    text-align: center;
    margin-bottom: 32px;

    .avatar-wrapper {
      position: relative;
      width: 120px;
      height: 120px;
      margin: 0 auto 20px;

      .avatar {
        width: 100%;
        height: 100%;
        border-radius: 32px;
        object-fit: cover;
        position: relative;
        z-index: 2;
        border: 1px solid rgba(255, 255, 255, 0.2);
        padding: 4px;
        background: rgba(0, 0, 0, 0.5);
      }

      .avatar-glow {
        position: absolute;
        top: -10px;
        left: -10px;
        right: -10px;
        bottom: -10px;
        background: radial-gradient(circle, rgba(0, 242, 255, 0.15) 0%, transparent 70%);
        border-radius: 40px;
        animation: pulse 4s infinite ease-in-out;
      }
    }

    .id-tag {
      font-family: 'JetBrains Mono';
      font-size: 10px;
      color: @neon-blue;
      opacity: 0.6;
      letter-spacing: 2px;
      margin-bottom: 4px;
    }

    .username {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.5px;
      margin-bottom: 12px;
      color: #fff;
    }

    .badge-level {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(0, 242, 255, 0.05);
      border: 1px solid rgba(0, 242, 255, 0.2);
      padding: 4px 12px;
      border-radius: 8px;

      .lvl-label {
        font-size: 10px;
        font-weight: 600;
        color: @neon-blue;
        opacity: 0.8;
      }

      .lvl-num {
        font-size: 14px;
        font-weight: 800;
        color: #fff;
      }
    }
  }

  .xp-section {
    margin-bottom: 32px;

    .xp-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 10px;

      .xp-label {
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 1px;
        color: rgba(255, 255, 255, 0.5);
      }

      .xp-value {
        font-family: 'JetBrains Mono';
        font-size: 11px;
        color: @neon-blue;
      }
    }

    .xp-bar-container {
      height: 8px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 4px;
      position: relative;
      overflow: hidden;

      .xp-bar-fill {
        height: 100%;
        background: linear-gradient(90deg, #00f2ff, #009ba6);
        box-shadow: 0 0 10px rgba(0, 242, 255, 0.3);
        transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .xp-segments {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        gap: 2px;

        span {
          flex: 1;
          background: rgba(0, 0, 0, 0.3);
          mix-blend-mode: multiply;
        }
      }
    }
  }

  .nav-menu {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .nav-item {
      position: relative;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 16px;
      border-radius: 12px;
      color: rgba(255, 255, 255, 0.5);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer;

      .nav-indicator {
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 3px;
        height: 0;
        background: @neon-blue;
        border-radius: 0 2px 2px 0;
        transition: height 0.3s ease;
        box-shadow: 0 0 10px rgba(0, 242, 255, 0.5);
      }

      svg {
        width: 20px;
        height: 20px;
        stroke-width: 1.5px;
      }

      span {
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.5px;
      }

      &:hover {
        background: rgba(255, 255, 255, 0.03);
        color: #fff;
        padding-left: 20px;
      }

      &.active {
        background: rgba(0, 242, 255, 0.05);
        color: @neon-blue;

        .nav-indicator {
          height: 20px;
        }
      }

      &.logout {
        margin-top: 24px;
        border-top: 1px solid @border-color;
        border-radius: 0;
        padding-top: 24px;

        &:hover {
          color: @nexus-danger;
          background: rgba(255, 77, 79, 0.05);

          .nav-indicator {
            background: @nexus-danger;
          }
        }
      }
    }
  }
}

// -------------------
// MAIN GRID
// -------------------
.nexus-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.nexus-card {
  background: @glass-bg;
  backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid @border-color;
  border-radius: 16px;
  overflow: hidden;
  position: relative;

  .card-header {
    padding: 20px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid @border-color;
    background: rgba(255, 255, 255, 0.02);

    span {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 2px;
      color: rgba(255, 255, 255, 0.4);
      text-transform: uppercase;
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      background: @neon-blue;
      border-radius: 50%;
      box-shadow: 0 0 10px @neon-blue;
      animation: alert-pulse 2s infinite;
    }

    .sub-header {
      font-family: 'JetBrains Mono';
      font-size: 9px;
      margin-left: 12px;
      opacity: 0.4;
      font-weight: 400;
    }
  }

  .card-accent {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 40px;
    border-radius: 0 4px 4px 0;

    &.success { background: @neon-green; box-shadow: 0 0 10px @neon-green; }
    &.warning { background: @nexus-warning; box-shadow: 0 0 10px @nexus-warning; }
    &.info { background: @neon-blue; box-shadow: 0 0 10px @neon-blue; }
    &.primary { background: @neon-purple; box-shadow: 0 0 10px @neon-purple; }
  }
}

.hero-stats-row {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 32px;

  .solved-hologram {
    .card-body {
      padding: 32px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .hologram-ring-container {
      position: relative;
      width: 200px;
      height: 200px;

      .hologram-effect {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        background: radial-gradient(circle, rgba(0, 242, 255, 0.1) 0%, transparent 70%);
        border-radius: 50%;
        z-index: 1;
      }

      .circular-chart {
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
        filter: drop-shadow(0 0 12px rgba(0, 242, 255, 0.2));

        .circle-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.05);
          stroke-width: 2.5;
        }

        .circle {
          fill: none;
          stroke: @neon-blue;
          stroke-width: 3;
          stroke-linecap: round;
          transition: stroke-dasharray 1s ease;
        }
      }

      .ring-data {
        position: absolute;
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
        z-index: 2;

        .percent {
          display: block;
          font-size: 36px;
          font-weight: 800;
          color: #fff;
          line-height: 1;
          margin-bottom: 4px;
        }

        .ratio {
          font-family: 'JetBrains Mono';
          font-size: 12px;
          color: rgba(255, 255, 255, 0.4);

          .sep { margin: 0 4px; color: @neon-blue; }
        }
      }
    }
  }

  .stats-grid-quad {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 20px;

    .small-stat {
      padding: 24px;
      display: flex;

      .stat-inner {
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      .stat-label {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        span {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: rgba(255, 255, 255, 0.3);
        }

        .trend-icon {
          font-size: 16px;
          opacity: 0.6;
          &.up { color: @neon-green; }
          &.info { color: @neon-blue; }
        }
      }

      .stat-val {
        font-size: 32px;
        font-weight: 800;
        color: #fff;

        &.highlight { color: @neon-blue; text-shadow: 0 0 20px rgba(0, 242, 255, 0.3); }
        &.text-sm { font-size: 18px; color: rgba(255, 255, 255, 0.8); }
      }

      .stat-sub {
        font-size: 10px;
        color: rgba(255, 255, 255, 0.2);
        margin-top: 4px;
      }
    }
  }
}

.difficulty-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 4px;

  .diff-bar-item {
    .labels {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      font-family: 'JetBrains Mono';
      margin-bottom: 4px;
      color: rgba(255, 255, 255, 0.4);
    }

    .bar-bg {
      height: 4px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 2px;
      overflow: hidden;

      .bar-fill {
        height: 100%;
        transition: width 1s ease;
      }
    }

    &.easy .bar-fill { background: @neon-green; box-shadow: 0 0 10px rgba(57, 211, 83, 0.4); }
    &.mid .bar-fill { background: @nexus-warning; box-shadow: 0 0 10px rgba(250, 173, 20, 0.4); }
    &.hard .bar-fill { background: @nexus-danger; box-shadow: 0 0 10px rgba(255, 77, 79, 0.4); }
  }
}

.heatmap-section {
  .header-right {
    .heatmap-legend {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 9px;
      color: rgba(255, 255, 255, 0.3);

      .squares {
        display: flex;
        gap: 3px;
        div { width: 10px; height: 10px; border-radius: 2px; }
      }
    }
  }

  .heatmap-container {
    padding: 32px;
    background: rgba(0, 0, 0, 0.2);

    :deep(.vch__wrapper) {
      padding: 0;
    }

    :deep(text) {
      fill: rgba(255, 255, 255, 0.3) !important;
      font-size: 9px;
      font-family: 'JetBrains Mono';
    }

    :deep(rect) {
      rx: 3px;
    }
  }
}

.recent-activity-section {
  .header-actions {
    display: flex;
    align-items: center;
    gap: 16px;

    .feed-status {
      font-size: 9px;
      color: @neon-green;
      background: rgba(57, 211, 83, 0.1);
      padding: 2px 8px;
      border-radius: 4px;
      border: 1px solid rgba(57, 211, 83, 0.2);
    }
  }

  .activity-logs {
    padding: 12px;
    max-height: 480px;
    overflow-y: auto;

    .log-item {
      padding: 16px 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s ease;
      border-radius: 8px;
      margin-bottom: 4px;

      &:hover {
        background: rgba(255, 255, 255, 0.03);
        transform: translateX(4px);
      }

      .log-time { color: rgba(255, 255, 255, 0.3); font-size: 11px; }
      .log-sep { color: @neon-blue; opacity: 0.5; }

      .log-content {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 12px;

        .log-action { color: rgba(255, 255, 255, 0.5); font-size: 11px; }
        .log-arrow { color: rgba(255, 255, 255, 0.2); }
        .log-subject { color: #fff; font-weight: 500; }
      }

      .log-status {
        padding: 4px 12px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 8px;

        &.status-accepted { background: rgba(57, 211, 83, 0.1); color: @neon-green; }
        &.status-pending { background: rgba(0, 242, 255, 0.1); color: @neon-blue; }
        &.status-error { background: rgba(255, 77, 79, 0.1); color: @nexus-danger; }

        .status-icon { font-size: 14px; }
      }
    }
  }
}

// -------------------
// MODAL & BUTTONS
// -------------------
.modal-header-nexus {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 32px;

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #fff;
    font-size: 18px;

    i { color: @neon-blue; }
  }
}

.premium-tag {
  border: none !important;
  font-weight: 700 !important;
  font-family: 'JetBrains Mono' !important;
  letter-spacing: 0.5px;
}

.modal-body-nexus {
  .submission-meta {
    display: flex;
    gap: 32px;
    background: rgba(255, 255, 255, 0.02);
    padding: 16px 24px;
    border-radius: 12px;
    margin-bottom: 24px;
    border: 1px solid @border-color;

    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .label { font-size: 9px; color: rgba(255, 255, 255, 0.3); font-weight: 700; }
      .value { font-family: 'JetBrains Mono'; font-size: 14px; color: #fff; }
    }
  }

  .code-container {
    background: #000;
    padding: 24px;
    border-radius: 12px;
    border: 1px solid @border-color;
    max-height: 500px;
    overflow-y: auto;

    pre { margin: 0; }
    code { font-family: 'JetBrains Mono'; font-size: 13px; color: #d1d5db; line-height: 1.6; }
  }
}

.nexus-btn {
  border-color: rgba(255, 255, 255, 0.2) !important;
  color: #fff !important;
  font-family: 'JetBrains Mono' !important;
  font-size: 11px !important;
  letter-spacing: 1px;

  &:hover {
    border-color: @neon-blue !important;
    color: @neon-blue !important;
    background: rgba(0, 242, 255, 0.05) !important;
  }
}

// -------------------
// KEYFRAMES & UTILS
// -------------------
@keyframes pulse {
  0% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.1); opacity: 0.8; }
  100% { transform: scale(1); opacity: 0.5; }
}

@keyframes alert-pulse {
  0% { box-shadow: 0 0 0 0 rgba(0, 242, 255, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(0, 242, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(0, 242, 255, 0); }
}

.nexus-scrollbar {
  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 3px; }
  &::-webkit-scrollbar-track { background: transparent; }

  &:hover::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); }
}

/* Settings children overrides */
.settings-content :deep(.ivu-form-item-label) {
  color: rgba(255, 255, 255, 0.5) !important;
  font-size: 12px;
  font-weight: 600;
}

.settings-content :deep(.ivu-input) {
  background: rgba(0, 0, 0, 0.3) !important;
  border-color: @border-color !important;
  color: #fff !important;
  border-radius: 8px;

  &:focus { border-color: @neon-blue !important; box-shadow: 0 0 0 2px rgba(0, 242, 255, 0.1) !important; }
}
</style>

