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
              <h1 class="username">{{ profile.user ? profile.user.username : 'Nexus_User' }}</h1>
              <div class="badge-level">Level {{ level }}</div>
            </div>
          </div>

          <!-- XP Progress -->
          <div class="xp-section">
            <div class="xp-bar-container">
              <div class="xp-bar-fill" :style="{ width: xpPercent + '%' }"></div>
              <!-- Segment lines for 'digital' look -->
              <div class="xp-segments">
                <span v-for="n in 10" :key="n"></span>
              </div>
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
            <!-- Solved Problems Hologram Ring -->
            <div class="nexus-card solved-hologram">
              <div class="card-header">SOLVED PROBLEMS</div>
              <div class="card-body">
                <div class="hologram-ring-container">
                  <svg viewBox="0 0 36 36" class="circular-chart">
                    <path class="circle-bg"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path class="circle" :stroke-dasharray="solvedPercentage + ', 100'"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <div class="ring-data">
                    <span class="percent">{{ solvedPercentage.toFixed(0) }}%</span>
                    <span class="ratio">{{ profile.accepted_number }} / {{ totalProblems }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2x2 Stats Grid -->
            <div class="stats-grid-quad">
              <div class="nexus-card small-stat">
                <div class="stat-label">TOTAL SUBMISSIONS <Icon type="arrow-up-a" class="trend-icon up"></Icon>
                </div>
                <div class="stat-val">{{ profile.submission_number }}</div>
              </div>
              <div class="nexus-card small-stat">
                <div class="stat-label">GLOBAL RANK <Icon type="earth" class="trend-icon"></Icon>
                </div>
                <!-- <div class="stat-val highlight">Top {{ calculateTopPercent() }}</div> -->
                <div class="stat-val text-sm" style="color: #666; font-style: italic;">Coming Soon</div>
              </div>
              <div class="nexus-card small-stat">
                <div class="stat-label">SOLVED OVERVIEW <Icon type="pie-graph" class="trend-icon up"></Icon>
                </div>
                <div class="stat-val difficulty-row">
                  <div class="diff-item easy" title="Low">
                    <span class="num">{{ solvedEasy }}</span>
                    <span class="lbl">E</span>
                  </div>
                  <div class="diff-item mid" title="Mid">
                    <span class="num">{{ solvedMid }}</span>
                    <span class="lbl">M</span>
                  </div>
                  <div class="diff-item hard" title="High">
                    <span class="num">{{ solvedHard }}</span>
                    <span class="lbl">H</span>
                  </div>
                </div>
              </div>
              <div class="nexus-card small-stat">
                <div class="stat-label">SCHOOL RATING <Icon type="university" class="trend-icon"></Icon>
                </div>
                <div class="stat-val text-sm">{{ profile.school || 'Unknown' }}</div>
              </div>
            </div>
          </div>

          <!-- Middle Row: HEATMAP -->
          <div class="nexus-card heatmap-section">
            <div class="card-header">ACTIVITY HEATMAP <span class="sub-header">PAST YEAR</span></div>
            <div class="heatmap-container">
              <calendar-heatmap v-if="heatmapData.length > 0 || username" :values="heatmapData" :end-date="new Date()"
                :range-color="['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353']" :no-data-color="'#2b313a'"
                tooltip-unit="submissions"></calendar-heatmap>
            </div>
          </div>

          <!-- Bottom Row: RECENT ACTIVITY LOGS -->
          <div class="nexus-card recent-activity-section">
            <div class="card-header">RECENT ACTIVITY <span class="dots">...</span></div>
            <div class="activity-logs">
              <div class="log-item" v-for="submission in submissions" :key="submission.id"
                @click="showSubmissionCode(submission)">
                <div class="log-time">[{{ formatTime(submission.create_time).split(' ')[1] }}]</div>
                <div class="log-content">
                  <span class="log-action">Submission Complete</span> -
                  <span class="log-subject">{{ submission.problem_title || submission.problem }}</span>
                </div>
                <div class="log-status" :class="getStatusClass(submission.result)">{{ getStatusText(submission.result)
                  }}</div>
              </div>
              <div v-if="submissions.length === 0" class="empty-logs">NO DATA FOUND</div>
            </div>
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


    <!-- Submission Code Modal (Preserved Functionality) -->
    <Modal v-model="codeModalVisible" :width="900" :class-name="'submission-modal-' + currentSubmissionStatus">
      <div slot="header">
        <h3>{{ currentSubmission.problem_title || currentSubmission.problem }}</h3>
        <Tag :color="getStatusColor(currentSubmission.result)">{{ getStatusText(currentSubmission.result) }}</Tag>
      </div>
      <div v-if="loadingSubmission" style="text-align: center; padding: 40px;">
        <Spin size="large"></Spin>
        <p style="margin-top: 10px; color: #999;">Loading submission details...</p>
      </div>
      <div v-else>
        <div class="submission-meta" v-if="currentSubmission.statistic_info">
          <div class="meta-item"><strong>Language:</strong> {{ currentSubmission.language }}</div>
          <div class="meta-item"><strong>Time:</strong> {{ currentSubmission.algorithm_time !== undefined ?
            currentSubmission.algorithm_time : currentSubmission.statistic_info.time_cost }}ms</div>
          <div class="meta-item"><strong>Memory:</strong> {{ formatMemory(currentSubmission.statistic_info.memory_cost)
            }}</div>
        </div>
        <div class="code-container">
          <pre><code>{{ currentSubmission.code || 'Code not available' }}</code></pre>
        </div>
      </div>
      <div slot="footer">
        <Button @click="codeModalVisible = false">Close</Button>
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
// ------------------------------------
// NEXUS COMMAND CENTER STYLES
// ------------------------------------
@import '../../../../styles/theme.less';

// Map local legacy vars to new theme vars for easy replacement
@neon-blue: @nexus-info;
@neon-green: @nexus-primary;
@neon-purple: @nexus-secondary;
@glass-bg: rgba(13, 17, 23, 0.4); // slightly transparent version of surface
@border-color: @nexus-border;

// Explicit definitions to ensure availability (fallback if import fails)
@nexus-danger: #F87171;
@nexus-warning: #F59E0B;

.dashboard-container {
  width: 100%;
  margin-top: -37px;
  font-family: 'Inter', 'Consolas', monospace;
  color: @nexus-text-primary;
  background-color: @nexus-bg;
  min-height: 100vh;
}

.nexus-layout {
  display: flex;
  gap: 40px;
  max-width: 1600px;
  margin: 0 auto;
  padding: 80px 40px;
}

// -------------------
// SIDEBAR (Monolith)
// -------------------
.nexus-sidebar {
  width: 320px;
  flex-shrink: 0;

  .sidebar-content {
    position: sticky;
    top: 100px;
    background: @glass-bg;
    backdrop-filter: blur(20px);
    border: 1px solid @neon-purple;
    box-shadow: 0 0 30px fade(@neon-purple, 15%), inset 0 0 20px fade(@neon-purple, 5%);
    border-radius: 20px;
    padding: 30px;
    min-height: 600px;
    display: flex;
    flex-direction: column;
  }

  /* ... (Rest of sidebar styles logic remains but container adjusted) */
  /* Re-including nested styles for completeness of the block replacement if needed,
but focusing on layout structure primarily */
  .profile-section {
    text-align: center;
    margin-bottom: 40px;

    .avatar-wrapper {
      position: relative;
      width: 160px;
      height: 160px;
      margin: 0 auto 20px;

      .avatar {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
        z-index: 2;
        position: relative;
        border: 2px solid @nexus-text-primary;
      }

      .avatar-glow {
        position: absolute;
        top: -10px;
        left: -10px;
        right: -10px;
        bottom: -10px;
        border-radius: 50%;
        border: 2px solid @neon-blue;
        box-shadow: 0 0 20px @neon-blue;
        animation: pulse 4s infinite;
      }
    }

    .username {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 8px;
    }

    .badge-level {
      display: inline-block;
      padding: 4px 12px;
      border: 1px solid @neon-blue;
      border-radius: 12px;
      color: @neon-blue;
      font-size: 12px;
      text-transform: uppercase;
      box-shadow: 0 0 10px fade(@neon-blue, 20%);
    }
  }

  .xp-section {
    margin-bottom: 40px;

    .xp-bar-container {
      height: 24px;
      background: fade(#000, 50%);
      border: 1px solid fade(@nexus-text-primary, 20%);
      border-radius: 4px;
      position: relative;
      overflow: hidden;
      margin-bottom: 8px;

      .xp-bar-fill {
        height: 100%;
        background: @neon-green;
        box-shadow: 0 0 10px @neon-green;
        transition: width 1s ease;
      }

      .xp-segments {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;

        span {
          flex: 1;
          border-right: 1px solid fade(#000, 80%);

          &:last-child {
            border: none;
          }
        }
      }
    }

    .xp-label {
      font-size: 10px;
      color: fade(@nexus-text-primary, 50%);
      letter-spacing: 2px;
    }
  }

  .nav-menu {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .nav-item {
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-left: 2px solid transparent;
      color: @nexus-text-secondary;
      transition: all 0.2s;

      svg {
        flex-shrink: 0;
        width: 18px;
        height: 18px;
        stroke: currentColor;
        opacity: 0.8;
      }

      span {
        font-size: 14px;
        letter-spacing: 1px;
        font-weight: 600;
      }

      &.active {
        background: @nexus-hover;
        border-left-color: @neon-blue;
        color: @nexus-text-primary;
        box-shadow: 5px 0 15px -5px fade(@neon-blue, 30%);
      }

      &.clickable:hover {
        background: @nexus-hover;
        color: @nexus-text-primary;
        cursor: pointer;
      }

      &.disabled {
        opacity: 0.3;
        cursor: not-allowed;
      }

      &.logout {
        margin-top: auto;
        border-left: 4px solid transparent;

        /* Match hover effect width if intended, or just standard */
        &:hover {
          color: @nexus-danger;
          border-left-color: @nexus-danger;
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
  gap: 30px;
}

.nexus-card {
  background: @glass-bg;
  backdrop-filter: blur(12px);
  border: 1px solid @border-color;
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  // margin-top: -20px;

  &:hover {
    box-shadow: 0 10px 30px fade(#000, 50%);
    border-color: fade(@nexus-text-primary, 30%);
  }

  .card-header {
    padding: 16px 20px;
    font-size: 12px;
    letter-spacing: 1px;
    font-weight: 600;
    color: @nexus-text-secondary;
    background: fade(@nexus-text-primary, 2%);
    border-bottom: 1px solid @border-color;

    .dots {
      float: right;
      letter-spacing: 2px;
    }

    .sub-header {
      float: right;
      font-size: 10px;
    }
  }

  .settings-content {
    padding: 30px;
    min-height: 400px;

    /* ... settings styles ... */
    :deep(.ivu-form-item-label) {
      color: fade(@nexus-text-primary, 70%);
    }

    :deep(.ivu-input) {
      background: fade(#000, 30%);
      border: 1px solid fade(@nexus-text-primary, 10%);
      color: @nexus-text-primary;

      &:focus {
        border-color: @neon-blue;
        box-shadow: 0 0 10px fade(@neon-blue, 20%);
      }
    }

    :deep(.ivu-btn-primary) {
      background: fade(@neon-blue, 20%);
      border: 1px solid @neon-blue;
      color: @neon-blue;

      &:hover {
        background: @neon-blue;
        color: #000;
      }
    }

    :deep(.ivu-btn-ghost) {
      border-color: fade(@nexus-text-primary, 30%);
      color: @nexus-text-primary;
    }
  }
}

.hero-stats-row {
  display: grid;
  grid-template-columns: 1fr 1fr; // 50/50 split
  gap: 30px;
  height: 280px;

  .solved-hologram {
    .card-body {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
    }

    .hologram-ring-container {
      position: relative;
      width: 180px;
      height: 180px;
      filter: drop-shadow(0 0 15px @neon-blue);

      svg {
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
      }

      .circle-bg {
        fill: none;
        stroke: fade(@nexus-text-primary, 10%);
        stroke-width: 2;
      }

      .circle {
        fill: none;
        stroke: @neon-blue;
        stroke-width: 2.5;
        stroke-linecap: round;
      }

      .ring-data {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;

        .percent {
          display: block;
          font-size: 32px;
          font-weight: 700;
          color: @nexus-text-primary;
          text-shadow: 0 0 10px @neon-blue;
        }

        .ratio {
          font-size: 12px;
          color: @nexus-text-secondary;
        }
      }
    }
  }

  .stats-grid-quad {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 15px;

    .small-stat {
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 120px;

      .stat-label {
        font-size: 10px;
        color: @nexus-text-secondary;
        display: flex;
        justify-content: space-between;

        .trend-icon {
          font-size: 14px;
          opacity: 0.7;

          &.up {
            color: @neon-green;
          }
        }
      }

      .stat-val {
        font-size: 28px;
        font-weight: 700;
        color: @neon-blue;
        margin-top: auto;

        &.highlight {
          color: @nexus-warning;
          text-shadow: 0 0 10px fade(@nexus-warning, 40%);
        }

        &.text-sm {
          font-size: 16px;
          color: @nexus-text-primary;
        }
      }
    }
  }
}

.heatmap-section {
  margin-top: 20px;

  .heatmap-container {
    padding: 20px;
    // top: 200px;
    // margin-top: 20px;
    // overflow-x: auto;

    // Custom styling for heatmap SVGs
    :deep(svg text) {
      fill: @nexus-text-secondary !important;
    }

    :deep(rect) {
      rx: 2px;
    }

    // Rounded squares
  }
}

.recent-activity-section {
  margin-top: 20px;

  .activity-logs {
    padding: 10px;
    max-height: 400px;
    overflow-y: auto;

    .log-item {
      padding: 12px 16px;
      border-bottom: 1px solid fade(@nexus-text-primary, 5%);
      display: flex;
      align-items: center;
      gap: 15px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      cursor: pointer;
      transition: background 0.2s;

      &:hover {
        background: @nexus-hover;
      }

      &:last-child {
        border: none;
      }

      .log-time {
        color: @neon-blue;
      }

      .log-content {
        flex: 1;
        color: fade(@nexus-text-primary, 80%);
      }

      .log-status {
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 11px;
        text-transform: uppercase;

        &.status-accepted {
          border: 1px solid @neon-green;
          color: @neon-green;
          background: fade(@neon-green, 10%);
        }

        &.status-error {
          border: 1px solid @nexus-danger;
          color: @nexus-danger;
          background: fade(@nexus-danger, 10%);
        }
      }
    }

    .empty-logs {
      padding: 20px;
      text-align: center;
      color: fade(@nexus-text-primary, 30%);
    }
  }
}

/* Difficulty Breakdown Styles */
.difficulty-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  width: 100%;
  margin-top: 5px;
}

.diff-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;

  .num {
    font-size: 20px;
    // font-weight: 700;
    color: @nexus-text-primary;
  }

  .lbl {
    font-size: 15px;
    margin-top: 4px;
    opacity: 0.6;
  }

  &.easy .num {
    text-shadow: 0 0 10px fade(@neon-green, 40%);
    color: @neon-green;
  }

  &.mid .num {
    text-shadow: 0 0 10px fade(@nexus-warning, 40%);
    color: @nexus-warning;
  }

  &.hard .num {
    text-shadow: 0 0 10px fade(@nexus-danger, 40%);
    color: @nexus-danger;
  }
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 0.5;
  }

  50% {
    transform: scale(1.05);
    opacity: 0.2;
  }

  100% {
    transform: scale(1);
    opacity: 0.5;
  }
}

// Scrollbars
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

::-webkit-scrollbar-track {
  background: transparent;
}
</style>
