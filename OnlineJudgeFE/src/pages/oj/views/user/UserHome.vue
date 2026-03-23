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
                       class="rank-delta" 
                       :class="profile.rank_delta > 0 ? 'positive' : 'negative'">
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

          <!-- Hex Activity Map -->
          <div class="nexus-card hud-stat hex-map-card">
            <div class="hud-corners">
              <div class="corner tl"></div><div class="corner tr"></div>
              <div class="corner bl"></div><div class="corner br"></div>
            </div>
            <div class="stat-label">ACTIVITY_LATTICE <Icon type="grid" class="trend-icon"></Icon></div>
            <div class="hex-map-container">
              <calendar-heatmap :values="heatmapData" :endDate="heatmapEndDate" :tooltipUnit="'Submissions'" :rangeColor="['#090909', '#0f2b3e', '#1a415a', '#226089', '#00f0ff']"/>
            </div>
            <div class="hud-footer">T-120_DAYS_SYNCED</div>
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
        this.getHeatmapData()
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
    getHeatmapData() {
      api.getSubmissionHeatmap(this.username).then(res => {
        const data = res.data.data || []
        this.heatmapData = data.map(item => {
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
// ------------------------------------
// NEXUS COMMAND CENTER STYLES
// ------------------------------------
@import '../../../../styles/theme.less';

// Map local legacy vars to new premium theme vars
@neon-blue: var(--nexus-primary);
@neon-green: var(--nexus-primary);
@neon-purple: rgba(255, 255, 255, 0.05);
/* Soft glass border */
@glass-bg: rgba(13, 17, 23, 0.5);
/* Premium Glass from Notifications */
@border-glass: rgba(255, 255, 255, 0.08);
@nexus-danger: var(--nexus-danger);
@nexus-warning: var(--nexus-warning);
@nexus-shadow-premium: 0 10px 40px rgba(0, 0, 0, 0.5);
@nexus-inset: inset 0 0 0 1px rgba(255, 255, 255, 0.03);
@glass-blur: blur(24px) saturate(180%);

.dashboard-container {
  width: 100%;
  margin-top: 0;
  /* Removed negative margin to prevent overlap */
  font-family: 'Inter', 'Consolas', monospace;
  color: @nexus-text-primary;
  background-color: #000;
  min-height: 100vh;
}

.nexus-layout {
  display: flex;
  gap: 24px;
  max-width: 1500px;
  margin: 0 auto;
  padding: 120px 24px 60px;
  /* Increased top padding to 120px to clear navbar */
}

// -------------------
// SIDEBAR (Monolith)
// -------------------
.nexus-sidebar {
  width: 280px;
  /* Reduced from 320px */
  flex-shrink: 0;

  .sidebar-content {
    position: sticky;
    top: 120px;
    /* Aligned with layout padding-top */
    background: @glass-bg;
    backdrop-filter: @glass-blur;
    -webkit-backdrop-filter: @glass-blur;
    border: 1px solid @border-glass;
    box-shadow: @nexus-shadow-premium, @nexus-inset;
    border-radius: 20px;
    /* Slightly tighter radius */
    padding: 24px;
    /* Reduced from 30px */
    min-height: 480px;
    /* Reduced from 600px */
    display: flex;
    flex-direction: column;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  /* ... (Rest of sidebar styles logic remains but container adjusted) */
  /* Re-including nested styles for completeness of the block replacement if needed,
but focusing on layout structure primarily */
  .profile-section {
    text-align: center;
    margin-bottom: 24px;
    /* Reduced from 40px */

    .avatar-wrapper {
      position: relative;
      width: 130px;
      /* Reduced from 160px for more compact look */
      height: 130px;
      margin: 0 auto 16px;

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
        display: none;
        /* Removed for Onyx Stealth */
      }
    }

    .username {
      font-family: 'Playfair Display', serif;
      font-size: 28px;
      font-weight: 800;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
      color: #fff;
    }

    .badge-level {
      display: inline-block;
      padding: 4px 12px;
      background: rgba(255, 149, 0, 0.1);
      border: 1px solid rgba(255, 149, 0, 0.2);
      border-radius: 12px;
      color: #ff9500;
      /* Match streak color */
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
  }

  .xp-section {
    margin-bottom: 24px;
    /* Reduced from 40px */

    .xp-bar-container {
      height: 24px;
      background: #000;
      border: 1px solid #333;
      border-radius: 4px;
      position: relative;
      overflow: hidden;
      margin-bottom: 8px;

      .xp-bar-fill {
        height: 100%;
        background: @neon-green;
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
      color: @nexus-text-muted;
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
      color: rgba(255, 255, 255, 0.65);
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
  gap: 20px;
  /* Reduced gap from 30px */
}

.nexus-card {
  background: @glass-bg;
  backdrop-filter: @glass-blur;
  -webkit-backdrop-filter: @glass-blur;
  border: 1px solid @border-glass;
  box-shadow: @nexus-shadow-premium, @nexus-inset;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  // &:hover {
  //   border-color: rgba(255, 255, 255, 0.15);
  //   // background: rgba(13, 17, 23, 0.6);
  //   transform: translateY(-2px);
  //   box-shadow: 0 15px 50px rgba(0, 0, 0, 0.7), @nexus-inset;
  // }

  .card-header {
    padding: 20px 24px 8px;
    /* Slightly more top padding, less bottom for minimalism */
    font-family: 'Playfair Display', serif;
    font-size: 13px;
    letter-spacing: 0.05em;
    font-weight: 700;
    color: #fff;
    background: transparent;
    border-bottom: none;
    /* Removed for Monolith look */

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
      color: @nexus-text-secondary;
    }

    :deep(.ivu-input) {
      background: #000;
      border: 1px solid @border-glass;
      color: @nexus-text-primary;

      &:focus {
        border-color: @neon-blue;
      }
    }

    :deep(.ivu-btn-primary) {
      background: @neon-blue;
      border: 1px solid @neon-blue;
      color: #000;

      &:hover {
        background: @neon-blue;
        color: #000;
      }
    }

    :deep(.ivu-btn-ghost) {
      border-color: @nexus-border;
      color: @nexus-text-primary;
    }
  }
}

.hero-stats-row {
  margin-bottom: 24px;
  width: 100%;

  .stats-row-nexus {
    display: flex;
    gap: 20px;
    width: 100%;

    .hud-stat {
      flex: 1;
      height: 260px;
      position: relative;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 4px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
      backdrop-filter: blur(10px);

      .stat-label {
        font-family: 'JetBrains Mono', monospace;
        font-size: 10px;
        font-weight: 800;
        color: rgba(255, 255, 255, 0.35);
        letter-spacing: 0.25em;
        display: flex;
        justify-content: space-between;
        align-items: center;
        z-index: 2;

        .trend-icon {
          font-size: 14px;
          opacity: 0.8;

          &.pulse-glow {
            animation: pulse-glow 2s infinite;
          }

          &.globe-spin {
            animation: spin 10s linear infinite;
          }

          &.neon {
            color: @neon-blue;
            text-shadow: 0 0 8px @neon-blue;
          }
        }
      }

      .hud-corners {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        pointer-events: none;

        .corner {
          position: absolute;
          width: 10px;
          height: 10px;
          border-color: rgba(255, 255, 255, 0.1);
          border-style: solid;
          transition: all 0.3s ease;

          &.tl {
            top: 8px;
            left: 8px;
            border-width: 2px 0 0 2px;
          }

          &.tr {
            top: 8px;
            right: 8px;
            border-width: 2px 2px 0 0;
          }

          &.bl {
            bottom: 8px;
            left: 8px;
            border-width: 0 0 2px 2px;
          }

          &.br {
            bottom: 8px;
            right: 8px;
            border-width: 0 2px 2px 0;
          }
        }
      }

      .hud-footer {
        font-family: 'JetBrains Mono', monospace;
        font-size: 8px;
        color: rgba(255, 255, 255, 0.15);
        letter-spacing: 0.1em;
        margin-top: 10px;
        z-index: 2;
      }

      .stat-technical-bg {
        position: absolute;
        bottom: 10px;
        right: 10px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 20px;
        font-weight: 900;
        color: rgba(255, 255, 255, 0.02);
        transform: rotate(-5deg);
        pointer-events: none;
      }
    }

    .solved-hologram {
      flex: 1.15;
      justify-content: center;
      align-items: center;

      .hologram-ring-container {
        position: relative;
        width: 160px;
        height: 160px;
        margin: 20px 0;

        .dual-pulse {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          border: 1px solid rgba(0, 242, 255, 0.1);
          border-radius: 50%;
          animation: dual-pulse 4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        svg {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .circle-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.03);
          stroke-width: 1.5;
        }

        .circle.main {
          fill: none;
          stroke: @neon-blue;
          stroke-width: 2.2;
          stroke-linecap: round;
          transition: stroke-dasharray 1.5s cubic-bezier(0.34, 1.56, 0.64, 1);
          filter: drop-shadow(0 0 8px rgba(0, 242, 255, 0.6));
        }

        .ring-data {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;

          .percent {
            display: block;
            font-family: 'Playfair Display', serif;
            font-size: 38px;
            font-weight: 900;
            color: #fff;
            line-height: 0.9;
            letter-spacing: -0.02em;
          }

          .ratio-box {
            margin-top: 8px;
            font-family: 'JetBrains Mono', monospace;
            font-size: 10px;
            color: rgba(255, 255, 255, 0.4);
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 4px;

            .divider {
              opacity: 0.3;
            }

            .denominator {
              opacity: 0.6;
            }
          }
        }
      }
    }

    .sub-card {
      .glow-text {
        font-family: 'Playfair Display', serif;
        font-size: 48px;
        font-weight: 900;
        color: @neon-blue;
        text-shadow: 0 0 20px rgba(0, 242, 255, 0.4);
        margin-top: 20px;
      }

      .data-stream-bg {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        opacity: 0.1;
        pointer-events: none;

        .stream-line {
          position: absolute;
          left: 0;
          width: 100%;
          height: 1px;
          background: linear-gradient(90deg, transparent, @neon-blue, transparent);
          animation: scan-vertical 6s linear infinite;

          &:nth-child(2) {
            animation-delay: 2s;
          }

          &:nth-child(3) {
            animation-delay: 4s;
          }
        }
      }
    }

    .rank-card {
      .shield-container {
        flex: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        margin: 15px 0;
      }

      .rank-shield {
        position: relative;
        width: 120px;
        height: 120px;
        display: flex;
        justify-content: center;
        align-items: center;

        .shield-outline {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 2px solid rgba(255, 255, 255, 0.05);
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          background: radial-gradient(circle at center, rgba(0, 242, 255, 0.05), transparent);

          &::after {
            content: '';
            position: absolute;
            top: 5px;
            left: 5px;
            right: 5px;
            bottom: 5px;
            border: 1px solid rgba(0, 242, 255, 0.1);
            clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          }
        }

        .rank-number {
          font-family: 'Playfair Display', serif;
          font-size: 32px;
          font-weight: 900;
          color: #fff;
          z-index: 1;
          text-shadow: 0 0 15px rgba(255, 255, 255, 0.3);
        }
      }
    }

    .overview-card {
      .energy-mini-grid {
        display: flex;
        flex-direction: column;
        gap: 16px;
        margin: 15px 0;

        .energy-pill {
          display: flex;
          align-items: center;
          gap: 12px;

          .pill-val {
            font-family: 'Playfair Display', serif;
            font-size: 18px;
            font-weight: 900;
            color: #fff;
            min-width: 25px;
          }

          .bar-pills {
            flex: 1;
            display: flex;
            gap: 4px;

            .pill-segment {
              flex: 1;
              height: 6px;
              background: rgba(255, 255, 255, 0.05);
              border-radius: 1px;
              transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);

              &.filled {
                box-shadow: 0 0 8px currentColor;
              }
            }
          }

          &.easy {
            color: @neon-blue;

            .pill-segment.filled {
              background: @neon-blue;
            }
          }

          &.mid {
            color: @nexus-warning;

            .pill-segment.filled {
              background: @nexus-warning;
            }
          }

          &.hard {
            color: @nexus-danger;

            .pill-segment.filled {
              background: @nexus-danger;
            }
          }

          .label {
            font-family: 'JetBrains Mono', monospace;
            font-size: 8px;
            font-weight: 800;
            opacity: 0.3;
            letter-spacing: 0.1em;
            width: 60px;
          }
        }
      }
    }
  }
}

.recent-activity-section {
  margin-top: 24px;
  height: auto;
  min-height: 400px;
  padding: 30px;
  // background: rgba(255, 255, 255, 0.015);
  position: relative;

  // Specific override to neutralize global .nexus-card:hover from theme.less
  &:hover {
    background: var(--nexus-surface) !important;
    border-color: var(--nexus-border) !important;
    transform: none !important;
    box-shadow: var(--nexus-shadow) !important;
  }

  .activity-logs {
    margin-top: 35px;
    position: relative;
    padding-left: 40px;
    max-height: 500px;
    overflow-y: auto;
    padding-right: 15px;
    padding-bottom: 40px;
    padding-top: 10px;

    // Fading Edge Mask
    -webkit-mask-image: linear-gradient(to bottom,
        transparent 0%,
        black 8%,
        black 92%,
        transparent 100%);
    mask-image: linear-gradient(to bottom,
        transparent 0%,
        black 8%,
        black 92%,
        transparent 100%);

    // Deep Neon Scrollbar
    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.02);
      border-radius: 10px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(to bottom, transparent, @neon-blue, transparent);
      border-radius: 10px;
      box-shadow: 0 0 10px rgba(0, 242, 255, 0.3);
    }

    &::-webkit-scrollbar-thumb:hover {
      background: @neon-blue;
    }

    .log-item {
      display: flex;
      align-items: center;
      gap: 30px;
      padding: 18px 25px;
      margin-bottom: 12px;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.012);
      border: 1px solid rgba(255, 255, 255, 0.02);
      cursor: pointer;
      position: relative;
      opacity: 0;
      transform: translateX(-15px);
      animation: log-slide-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      animation-delay: var(--delay);
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);

      .trace-guide {
        position: absolute;
        left: -20px;
        top: 0;
        bottom: 0;
        width: 1px;
        z-index: 5;
      }

      .trace-line {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 1px;
        background: linear-gradient(to bottom, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
      }

      .trace-node {
        position: absolute;
        left: -4px;
        top: 50%;
        transform: translateY(-50%);
        width: 9px;
        height: 9px;
        background: #000;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.15);
        z-index: 6;
        transition: all 0.3s ease;

        .pulse-node {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          border-radius: 50%;
          background: @neon-blue;
          opacity: 0;
        }
      }

      .trace-horizontal {
        position: absolute;
        left: 4px;
        top: 50%;
        transform: translateY(-50%);
        width: 15px;
        height: 1px;
        background: rgba(255, 255, 255, 0.1);
        z-index: 1;
        transition: all 0.4s ease;
      }

      .log-time {
        font-family: 'JetBrains Mono', monospace;
        font-size: 11px;
        color: rgba(255, 255, 255, 0.25);
        width: 65px;
        font-weight: 600;
        letter-spacing: 0.02em;
      }

      .log-info-node {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 3px;

        .log-action {
          font-family: 'JetBrains Mono', monospace;
          font-size: 8px;
          font-weight: 800;
          color: rgba(255, 255, 255, 0.3);
          letter-spacing: 0.25em;
        }

        .log-subject {
          font-family: 'Playfair Display', serif;
          font-size: 16px;
          color: #fff;
          font-weight: 700;
          opacity: 0.95;
          letter-spacing: 0.01em;
        }
      }

      .log-status-pill {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 6px 18px;
        border-radius: 2px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
        background: rgba(13, 17, 23, 0.4);
        min-width: 150px;
        justify-content: center;
        border: 1px solid rgba(255, 255, 255, 0.05);
        box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.5);

        .status-marker {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
        }

        &.success {
          color: @neon-blue;
          border-color: rgba(0, 242, 255, 0.2);
          text-shadow: 0 0 15px rgba(0, 242, 255, 0.4);

          .status-marker {
            background: @neon-blue;
            box-shadow: 0 0 10px @neon-blue;
          }
        }

        &.error {
          color: @nexus-danger;
          border-color: rgba(255, 46, 99, 0.2);
          text-shadow: 0 0 15px rgba(255, 46, 99, 0.4);

          .status-marker {
            background: @nexus-danger;
            box-shadow: 0 0 10px @nexus-danger;
          }
        }

        &.warning {
          color: @nexus-warning;
          border-color: rgba(255, 211, 105, 0.2);

          .status-marker {
            background: @nexus-warning;
            box-shadow: 0 0 5px @nexus-warning;
          }
        }
      }

      .log-trace-link {
        font-size: 20px;
        color: rgba(255, 255, 255, 0.06);
        margin-left: 20px;
        transition: all 0.4s ease;
        opacity: 0.8;
      }
    }

    .empty-logs {
      padding: 100px;
      text-align: center;
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.1);
      letter-spacing: 0.4em;
      text-transform: uppercase;
    }
  }
}

@keyframes pulse-node-spread {
  0% {
    transform: scale(1);
    opacity: 0.8;
  }

  100% {
    transform: scale(3);
    opacity: 0;
  }
}

@keyframes log-slide-in {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes pulse-glow {

  0%,
  100% {
    opacity: 0.8;
    transform: scale(1);
    filter: blur(0px);
  }

  50% {
    opacity: 1;
    transform: scale(1.1);
    filter: blur(1px);
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@keyframes dual-pulse {
  0% {
    transform: scale(0.95);
    opacity: 0.2;
  }

  50% {
    transform: scale(1.15);
    opacity: 0.4;
  }

  100% {
    transform: scale(0.95);
    opacity: 0.2;
  }
}

@keyframes scan-vertical {
  0% {
    transform: translateY(-100%);
  }

  100% {
    transform: translateY(260px);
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

// ------------------------------------
// SUBMISSION MODAL HUD (Phase 52)
// ------------------------------------
// ------------------------------------
// SUBMISSION MODAL HUD (Phase 54 - SS Aligned)
// ------------------------------------</style>

<style lang="less">
@import '../../../../styles/theme.less';

// Locally map legacy vars to new premium theme vars for HUD aesthetics
@neon-blue: var(--nexus-primary);
@neon-green: var(--nexus-primary);

// ------------------------------------
// GLOBAL OVERRIDES (Submission Modal HUD)
// ------------------------------------
// Global overrides driven by the nexus-modal-open body class
body.nexus-modal-open {

  #header,
  .nav-bar-wrapper {
    display: none !important;
  }

  .ivu-modal-mask {
    z-index: 10000 !important;
    backdrop-filter: blur(12px) saturate(180%) !important;
    -webkit-backdrop-filter: blur(12px) saturate(180%) !important;
    background: rgba(0, 0, 0, 0.4) !important;
    visibility: visible !important;
  }

  .ivu-modal-wrap {
    z-index: 10001 !important;
  }
}

.nexus-hud-modal {
  .ivu-modal-content {
    background: rgba(10, 10, 12, 0.95) !important;
    backdrop-filter: blur(12px) saturate(180%);
    -webkit-backdrop-filter: blur(12px) saturate(180%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.8), inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    border-radius: 20px !important;
    overflow: hidden;
  }

  .ivu-modal-header {
    background: transparent !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
    padding: 20px 24px !important;
  }

  .modal-nexus-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
      color: rgba(255, 255, 255, 0.8);

      .dot-grid-icon {
        color: @neon-blue;
        opacity: 0.8;
      }

      .modal-title {
        font-family: 'Inter', sans-serif;
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
    }

    .esc-hint {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      font-weight: 800;
      color: rgba(255, 255, 255, 0.4);
      padding: 3px 8px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;
      margin-right: 32px;
      /* Push away from the default close button */

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
      }
    }
  }

  .modal-hud-body {
    padding: 0;

    .modal-loading-pane {
      text-align: center;
      padding: 60px;

      .loading-text {
        margin-top: 20px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 10px;
        color: rgba(255, 255, 255, 0.3);
        letter-spacing: 0.2em;
      }
    }

    .modal-scroll-pane {
      max-height: 75vh;
      overflow-y: auto;
      padding: 24px;
    }

    .meta-list.horizontal-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 30px;
    }

    .meta-item.box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px 10px;
      background: rgba(255, 255, 255, 0.02);
      border-radius: 16px;
      gap: 12px;
      border: 1px solid rgba(255, 255, 255, 0.03);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      text-align: center;

      &:hover {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(255, 255, 255, 0.1);
        transform: translateY(-2px);
      }

      .item-icon {
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 12px;
        font-size: 28px;
        color: rgba(255, 255, 255, 0.4);

        &.verdict {
          &.success {
            color: @neon-blue;
            background: rgba(0, 242, 255, 0.1);
            box-shadow: 0 0 15px rgba(0, 242, 242, 0.1);
          }

          &.error {
            color: @nexus-danger;
            background: rgba(255, 46, 99, 0.1);
            box-shadow: 0 0 15px rgba(255, 46, 99, 0.1);
          }

          &.warning {
            color: @nexus-warning;
            background: rgba(255, 211, 105, 0.1);
            box-shadow: 0 0 15px rgba(255, 211, 105, 0.1);
          }
        }
      }

      .item-info {
        display: flex;
        flex-direction: column;

        .item-name {
          font-family: 'Inter', sans-serif;
          font-size: 11px;
          font-weight: 800;
          color: rgba(255, 255, 255, 0.3);
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }
      }

      .item-tag {
        font-family: 'JetBrains Mono', monospace;
        font-size: 12px;
        font-weight: 800;
        color: rgba(255, 255, 255, 0.8);
        padding: 4px 12px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 6px;
        width: 90%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        &.success {
          color: @neon-blue;
          background: rgba(0, 242, 255, 0.15);
          border: 1px solid rgba(0, 242, 255, 0.1);
        }

        &.error {
          color: @nexus-danger;
          background: rgba(255, 46, 99, 0.15);
          border: 1px solid rgba(255, 46, 99, 0.1);
        }

        &.warning {
          color: @nexus-warning;
          background: rgba(255, 211, 105, 0.15);
          border: 1px solid rgba(255, 211, 105, 0.1);
        }

        &.highlight {
          color: #fff;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      }
    }

    .code-inquest-frame {
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      overflow: hidden;

      .frame-header {
        background: rgba(255, 255, 255, 0.02);
        padding: 12px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);

        .label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          color: rgba(255, 255, 255, 0.3);
          letter-spacing: 0.1em;
        }

        .shorthand-id {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: @neon-blue;
          opacity: 0.6;
        }
      }

      .code-viewport-nexus {
        padding: 20px;

        .code-block {
          margin: 0;
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          color: rgba(255, 255, 255, 0.85);
          line-height: 1.6;
        }
      }
    }
  }

  .ivu-modal-footer {
    background: transparent !important;
    border-top: 1px solid rgba(255, 255, 255, 0.05) !important;
    padding: 16px 24px !important;
  }

  .modal-hud-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .footer-left {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.6);

      .dim {
        color: rgba(255, 255, 255, 0.3);
      }
    }

    .brand-badge {
      font-family: 'Orbitron', sans-serif;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 2px;
      color: @neon-blue;
      opacity: 0.6;
    }
  }
  
  // Custom Rank Delta & Hex Map CSS
  .rank-delta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-left: 12px;
    padding: 2px 8px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    font-weight: 800;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.05);
    
    &.positive {
      color: #00f2ff;
      background: rgba(0, 242, 255, 0.1);
      box-shadow: 0 0 10px rgba(0, 242, 255, 0.2);
    }
    
    &.negative {
      color: #ff2e63;
      background: rgba(255, 46, 99, 0.1);
      box-shadow: 0 0 10px rgba(255, 46, 99, 0.2);
    }
  }

  .hex-map-card {
    margin-top: 20px;
  }
  
  .hex-map-container {
    width: 100%;
    overflow: hidden;
    display: flex;
    justify-content: flex-end;
    margin-top: 10px;
    
    /deep/ .vch__wrapper {
      width: 150%; 
      transform: translateX(10%); 
    }
    
    /deep/ svg.vch__wrapper rect {
      rx: 2px !important;
      ry: 2px !important;
      stroke: rgba(0,0,0,0.5);
      stroke-width: 1px;
    }
    
    /deep/ svg.vch__wrapper text {
      fill: rgba(255,255,255,0.4) !important;
      font-size: 10px !important;
    }
  }
}
</style>
