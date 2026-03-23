<template>
  <div class="contest-container">
    <div class="contest-main">
      <!-- Child routes (Problems, Rankings) -->
      <transition name="fade" mode="out-in">
        <router-view></router-view>
      </transition>

      <!-- Main Contest Info (only shown on /contest/:id route) -->
      <div v-if="route_name === 'contest-details'" class="contest-overview">
        <!-- Hero Section -->
        <div class="contest-hero"
          :style="{ background: contestGradient.background, boxShadow: contestGradient.shadow }">
          <div class="hero-noise"></div>
          <div class="contest-header">
            <h1 class="contest-title">{{ contest.title }}</h1>
            <div class="contest-meta">
              <div class="status-badge" :class="statusClass">
                <Icon :type="statusIcon" />
                <span>{{ statusText }}</span>
              </div>
              <div class="countdown-badge">
                <Icon type="ios-time-outline" />
                <span>{{ countdown }}</span>
              </div>
            </div>
          </div>

          <!-- Contest Info Cards -->
          <div class="info-cards">
            <div class="info-card">
              <Icon type="ios-calendar-outline" class="card-icon" />
              <div class="card-content">
                <div class="card-label">Start Time</div>
                <div class="card-value">{{ formatTime(contest.start_time) }}</div>
              </div>
            </div>
            <div class="info-card">
              <Icon type="ios-calendar-outline" class="card-icon" />
              <div class="card-content">
                <div class="card-label">End Time</div>
                <div class="card-value">{{ formatTime(contest.end_time) }}</div>
              </div>
            </div>
            <div class="info-card">
              <Icon type="ios-trophy-outline" class="card-icon" />
              <div class="card-content">
                <div class="card-label">Rule Type</div>
                <div class="card-value">{{ contest.rule_type }}</div>
              </div>
            </div>
            <div class="info-card">
              <Icon type="ios-person-outline" class="card-icon" />
              <div class="card-content">
                <div class="card-label">Creator</div>
                <div class="card-value">{{ contest.created_by && contest.created_by.username }}</div>
              </div>
            </div>
          </div>
        </div>


        <!-- LAYOUT 4: Split Screen Dashboard -->
        <div class="split-screen-container">
          <!-- Left Panel (Fixed) - Description -->
          <div class="split-left-panel">
            <div class="split-description-card nexus-card">
              <div class="hud-corners">
                <div class="corner tl"></div><div class="corner tr"></div>
                <div class="corner bl"></div><div class="corner br"></div>
              </div>
              <div class="split-description-header">
                <div class="split-desc-icon">
                  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56">
                    <defs>
                      <linearGradient id="desc-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#FF6B35" />
                        <stop offset="50%" stop-color="#F7931E" />
                        <stop offset="100%" stop-color="#FFA500" />
                      </linearGradient>
                    </defs>
                    <!-- Document/Book with fill -->
                    <rect x="10" y="6" width="28" height="36" rx="3" fill="url(#desc-grad)" />
                    <rect x="14" y="14" width="20" height="2" rx="1" fill="white" opacity="0.9" />
                    <rect x="14" y="20" width="16" height="2" rx="1" fill="white" opacity="0.9" />
                    <rect x="14" y="26" width="18" height="2" rx="1" fill="white" opacity="0.9" />
                    <rect x="14" y="32" width="14" height="2" rx="1" fill="white" opacity="0.9" />
                    <!-- Sparkles -->
                    <path d="M6 14 L7 16 L9 17 L7 18 L6 20 L5 18 L3 17 L5 16 Z" fill="url(#desc-grad)" />
                    <path d="M40 22 L41 24 L43 25 L41 26 L40 28 L39 26 L37 25 L39 24 Z" fill="url(#desc-grad)" />
                    <path d="M42 10 L42.5 11 L44 11.5 L42.5 12 L42 13 L41.5 12 L40 11.5 L41.5 11 Z"
                      fill="url(#desc-grad)" />
                  </svg>
                </div>
                <h2>About This Contest</h2>
              </div>
              <div v-html="contest.description" class="markdown-body split-description-content"></div>
              <div class="hud-footer">DOC_REF_7x_SYNCED_v1.0</div>
            </div>
          </div>

          <!-- Right Panel (Scrollable) - Actions & Stats -->
          <div class="split-right-panel">
            <div class="split-panel-content">
              <!-- Contest Info Card -->
              <div class="split-info-card nexus-card">
                <div class="hud-corners">
                  <div class="corner tl"></div><div class="corner tr"></div>
                  <div class="corner bl"></div><div class="corner br"></div>
                </div>
                <div class="split-card-icon">
                  <TrophyIcon :size="80" :glow="true" />
                </div>
                <h2 class="split-contest-title">{{ scrambledTitle || contest.title }}</h2>
                <div class="split-contest-meta">
                  <span class="split-meta-item">
                    <Icon type="ios-calendar" />
                    {{ contest.start_time | localtime('MMM DD, YYYY • HH:mm') }}
                  </span>
                </div>
                <div class="hud-footer">CONT_STABLE_v1.0</div>
              </div>

              <!-- Stats Grid -->
              <div class="split-stats-section">
                <h3 class="split-section-title">
                  <Icon type="ios-analytics" />
                  Statistics
                </h3>
                <div class="split-stats-grid">
                  <div class="split-stat-card">
                    <div class="split-stat-icon">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                        <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" stroke-width="2"
                          fill="none" />
                        <line x1="8" y1="9" x2="16" y2="9" stroke="currentColor" stroke-width="2"
                          stroke-linecap="round" />
                        <line x1="8" y1="13" x2="14" y2="13" stroke="currentColor" stroke-width="2"
                          stroke-linecap="round" />
                        <line x1="8" y1="17" x2="12" y2="17" stroke="currentColor" stroke-width="2"
                          stroke-linecap="round" />
                      </svg>
                    </div>
                    <div class="split-stat-content">
                      <div class="split-stat-value">{{ contestProblems.length }}</div>
                      <div class="split-stat-label">Problems</div>
                    </div>
                  </div>
                  <div class="split-stat-card">
                    <div class="split-stat-icon">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                        <path
                          d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                          stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" />
                      </svg>
                    </div>
                    <div class="split-stat-content">
                      <div class="split-stat-value">{{ contest.rule_type }}</div>
                      <div class="split-stat-label">Mode</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Actions Section -->
              <div class="split-actions-section">
                <h3 class="split-section-title">
                  <Icon type="ios-rocket" />
                  Quick Actions
                </h3>

                <!-- Password Section -->
                <div v-if="passwordFormVisible && !contestStarted" class="split-password-box">
                  <Icon type="ios-lock" class="split-lock-icon" />
                  <p class="split-password-text">Password Required</p>
                  <Input v-model="contestPassword" type="password" placeholder="Enter password" size="large"
                    @on-enter="checkPassword" class="split-password-input" />
                  <Button type="primary" size="large" @click="checkPassword" :loading="btnLoading" block
                    class="split-action-btn split-primary-btn">
                    <Icon type="ios-unlock" /> Unlock Contest
                  </Button>
                </div>

                <!-- Action Buttons -->
                <div v-else class="split-action-buttons">
                  <Button v-if="!isContestEnded" type="primary" size="large" class="split-action-btn split-primary-btn"
                    :disabled="contestStatus === CONTEST_STATUS.NOT_START" @click="enterContest" block>
                    <Icon type="ios-rocket" />
                    <span>{{ contestStatus === CONTEST_STATUS.NOT_START ? 'Contest Not Started' : 'Enter Contest' }}</span>
                  </Button>

                  <Button v-if="isContestEnded" type="default" size="large" class="split-action-btn split-secondary-btn"
                    @click="goToProblems" block>
                    <Icon type="ios-list-box" />
                    <span>Enter Practice Mode</span>
                    <span class="split-btn-badge">{{ contestProblems.length }}</span>
                  </Button>

                  <Button type="default" size="large" class="split-action-btn split-secondary-btn" @click="goToRankings"
                    block>
                    <Icon type="ios-podium" />
                    <span>View Rankings</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import moment from 'moment'
import api from '@oj/api'
import { mapState, mapGetters, mapActions } from 'vuex'
import { types } from '@/store'
import { CONTEST_STATUS_REVERSE, CONTEST_STATUS } from '@/utils/constants'
import time from '@/utils/time'
import TrophyIcon from '@oj/components/TrophyIcon.vue'

export default {
  name: 'ContestDetail',
  components: {
    TrophyIcon
  },
  data() {
    return {
      CONTEST_STATUS: CONTEST_STATUS,
      route_name: '',
      btnLoading: false,
      contestID: '',
      contestPassword: '',
      scrambledTitle: '',
      titleInterval: null
    }
  },
  mounted() {
    this.contestID = this.$route.params.contestID
    this.route_name = this.$route.name

    // Fetch both contest and problems in parallel
    Promise.all([
      this.$store.dispatch('getContest'),
      this.$store.dispatch('getContestProblems')
    ]).then(([contestRes]) => {
      let data = contestRes.data.data
      this.scrambleTitle(data.title)
      this.changeDomTitle({
        title: data.title,
        description: `Join '${data.title}' on NexusCode. Rule Type: ${data.rule_type}. Compete against other developers and prove your coding prowess in this high-performance environment.`
      })
      let endTime = moment(data.end_time)
      if (endTime.isAfter(moment(data.now))) {
        this.timer = setInterval(() => {
          this.$store.commit(types.NOW_ADD_1S)
        }, 1000)
      }
    })
  },
  watch: {
    '$route'(newRoute) {
      // Reload problems when route changes (e.g., navigating between contests)
      if (newRoute.params.contestID !== this.contestID) {
        this.contestID = newRoute.params.contestID
        this.$store.dispatch('getContestProblems')
      }
    },
    // Watch for authentication changes - refetch problems when user logs in
    isAuthenticated(newVal, oldVal) {
      if (newVal && !oldVal) {
        // User just logged in, refetch contest problems
        this.$store.dispatch('getContestProblems')
      }
    }
  },
  beforeDestroy() {
    clearInterval(this.timer)
    if (this.titleInterval) clearInterval(this.titleInterval)
    this.$store.commit(types.CLEAR_CONTEST)
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    formatTime(timeStr) {
      return time.utcToLocal(timeStr)
    },
    enterContest() {
      // Start contest attempt and navigate to lobby
      api.contestStart(this.contestID)
        .then((res) => {
          const attempt = res.data.data
          this.$store.commit(types.CONTEST_SET_STARTED, {
            started: true,
            contestID: this.contestID,
            attempt: attempt
          })
          this.$Message.success('Entering contest...')
          this.$router.push({
            name: 'contest-lobby',
            params: { contestID: this.contestID }
          })
        })
        .catch(() => {
          this.$Message.error('Failed to enter contest')
        })
    },
    checkPassword() {
      if (this.contestPassword === '') {
        this.$error("Password can't be empty")
        return
      }
      this.btnLoading = true
      api.checkContestPassword(this.contestID, this.contestPassword).then(
        (res) => {
          this.$success('Access granted!')
          this.$store.commit(types.CONTEST_ACCESS, { access: true })
          this.btnLoading = false
        },
        (res) => {
          this.btnLoading = false
        }
      )
    },
    goToProblems() {
      api.contestStart(this.contestID)
        .then((res) => {
          const attempt = res.data.data
          this.$store.commit(types.CONTEST_SET_STARTED, {
            started: true,
            contestID: this.contestID,
            attempt: attempt
          })
          // Set practice mode flag for ended contests
          localStorage.setItem(`practice_mode_${this.contestID}`, 'true')

          this.$Message.success('Entering practice mode...')
          this.$router.push({
            name: 'contest-lobby',
            params: { contestID: this.contestID }
          })
        })
        .catch(() => {
          this.$Message.error('Failed to start practice mode')
        })
    },
    goToRankings() {
      this.$router.push({
        name: 'contest-rank',
        params: { contestID: this.contestID }
      })
    },
    scrambleTitle(realTitle) {
      if (!realTitle) return
      const chars = '01&?$#@!%XYZ'
      let iteration = 0
      if (this.titleInterval) clearInterval(this.titleInterval)
      this.titleInterval = setInterval(() => {
        this.scrambledTitle = realTitle
          .split('')
          .map((char, index) => {
            if (index < iteration) return realTitle[index]
            return chars[Math.floor(Math.random() * chars.length)]
          })
          .join('')

        if (iteration >= realTitle.length) {
          clearInterval(this.titleInterval)
          this.scrambledTitle = realTitle
        }
        iteration += 1 / 3
      }, 30)
    }
  },
  computed: {
    ...mapState({
      contest: (state) => state.contest.contest,
      contestProblems: (state) => state.contest.contestProblems,
      now: (state) => state.contest.now,
      userOverview: (state) => state.contest.userOverview
    }),
    ...mapGetters([
      'contestStatus',
      'countdown',
      'passwordFormVisible',
      'isAuthenticated'
    ]),
    contestStarted() {
      return this.$store.state.contest.started
    },
    isContestEnded() {
      return this.contestStatus === CONTEST_STATUS.ENDED
    },
    statusColor() {
      if (this.contestStatus) {
        return CONTEST_STATUS_REVERSE[this.contestStatus].color
      }
      return 'default'
    },
    statusText() {
      if (this.contestStatus === CONTEST_STATUS.ENDED) return 'Ended'
      if (this.contestStatus === CONTEST_STATUS.UNDERWAY) return 'Ongoing'
      return 'Not Started'
    },
    statusIcon() {
      if (this.contestStatus === CONTEST_STATUS.ENDED) return 'ios-checkmark-circle'
      if (this.contestStatus === CONTEST_STATUS.UNDERWAY) return 'ios-pulse'
      return 'ios-time'
    },
    contestGradient() {
      // NexusCode flame-themed gradients
      const gradients = [
        { colors: ['#ff6b35', '#f7931e', '#ff4500'], shadow: 'rgba(255, 107, 53, 0.4)' }, // Orange flame
        { colors: ['#ff4757', '#ff6348', '#ff7f50'], shadow: 'rgba(255, 71, 87, 0.4)' },  // Red flame
        { colors: ['#ffa502', '#ff6348', '#ff4757'], shadow: 'rgba(255, 165, 2, 0.4)' },  // Yellow-red
        { colors: ['#ff6b6b', '#ee5a6f', '#c44569'], shadow: 'rgba(255, 107, 107, 0.4)' }, // Pink flame
        { colors: ['#ff9ff3', '#feca57', '#ff6b6b'], shadow: 'rgba(255, 159, 243, 0.4)' }, // Sunset
        { colors: ['#fd79a8', '#fdcb6e', '#ff7675'], shadow: 'rgba(253, 121, 168, 0.4)' }, // Warm pink
        { colors: ['#e17055', '#d63031', '#ff7675'], shadow: 'rgba(225, 112, 85, 0.4)' },  // Terracotta
        { colors: ['#fab1a0', '#ff7675', '#fd79a8'], shadow: 'rgba(250, 177, 160, 0.4)' }  // Coral
      ]

      // Use contest ID to consistently pick the same gradient for each contest
      const index = this.contestID ? parseInt(this.contestID) % gradients.length : 0
      const gradient = gradients[index]

      return {
        background: `linear-gradient(135deg, ${gradient.colors[0]} 0%, ${gradient.colors[1]} 50%, ${gradient.colors[2]} 100%)`,
        shadow: `0 10px 40px ${gradient.shadow}`
      }
    },
    statusClass() {
      if (this.contestStatus === CONTEST_STATUS.ENDED) return 'status-ended'
      if (this.contestStatus === CONTEST_STATUS.UNDERWAY) return 'status-ongoing'
      return 'status-not-started'
    }
  },
  watch: {
    $route(newVal) {
      this.route_name = newVal.name
      this.contestID = newVal.params.contestID
      this.changeDomTitle({ title: this.contest.title })
    }
  },
  beforeRouteLeave(to, from, next) {
    // Determine if we are leaving the contest area entirely
    // Parent prefix 'contest-' covers most internal routes, but check specifically for hierarchy
    const internalRoutes = ['contest-details', 'contest-lobby', 'contest-rank', 'contest-problem-details'];
    const isLeavingContestArea = !to.name || !internalRoutes.includes(to.name);

    // Automation logic: Mirror "EXIT PRACTICE MODE" if the session is logically over
    const isPracticeMode = this.isContestEnded;
    const isSubmitted = this.userOverview && this.userOverview.finished_at;

    if (isLeavingContestArea && (isPracticeMode || isSubmitted)) {
      this.$store.commit(types.CONTEST_RESET_LOCK, { contestID: this.contestID });
    }
    next();
  }
}
</script>

<style scoped lang="less">
.contest-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 80px 24px 24px;
}

.contest-main {
  width: 100%;
}

.contest-overview {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.contest-hero {
  /* Background and shadow are dynamically set via :style binding */
  border-radius: 16px;
  padding: 40px;
  color: white;
  position: relative;
  overflow: hidden;
}

.hero-noise {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.15);
  pointer-events: none;
  z-index: 1;
}

.contest-header, .info-cards {
  position: relative;
  z-index: 2;
}


.contest-header {
  margin-bottom: 32px;
}

.contest-title {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 16px 0;
  color: white;
}

.contest-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  padding: 8px 20px;
  border-radius: 24px;
  white-space: nowrap;

  i {
    font-size: 16px;
  }
}

.status-not-started {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.status-ongoing {
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff4500 100%);
  color: white;
  position: relative;
  overflow: visible;
  animation: fire-pulse 1.5s ease-in-out infinite;
  box-shadow:
    0 0 20px rgba(255, 107, 53, 0.6),
    0 0 40px rgba(255, 107, 53, 0.4),
    0 4px 12px rgba(245, 158, 11, 0.3);

  span,
  i {
    position: relative;
    z-index: 2;
    animation: text-flicker 0.15s ease-in-out infinite alternate;
  }
}

@keyframes fire-pulse {

  0%,
  100% {
    box-shadow:
      0 0 20px rgba(255, 107, 53, 0.6),
      0 0 40px rgba(255, 107, 53, 0.4),
      0 4px 12px rgba(245, 158, 11, 0.3);
    filter: brightness(1);
  }

  50% {
    box-shadow:
      0 0 30px rgba(255, 69, 0, 0.8),
      0 0 60px rgba(255, 107, 53, 0.6),
      0 4px 16px rgba(255, 107, 53, 0.5);
    filter: brightness(1.1);
  }
}

@keyframes text-flicker {
  0% {
    opacity: 1;
  }

  100% {
    opacity: 0.95;
  }
}

.status-ended {
  background: linear-gradient(135deg, #6b7280, #4b5563);
  color: white;
  box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
}

.countdown-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.25);
  padding: 8px 20px;
  border-radius: 24px;
  white-space: nowrap;

  i {
    font-size: 16px;
  }
}

.info-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.info-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(255, 255, 255, 0.15);
  padding: 20px;
  border-radius: 12px;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.25);
    transform: translateY(-2px);
  }
}

.card-icon {
  font-size: 32px;
  opacity: 0.9;
}

.card-content {
  flex: 1;
}

.card-label {
  font-size: 12px;
  opacity: 0.8;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.card-value {
  font-size: 16px;
  font-weight: 600;
}

.description-panel {
  margin-top: 24px;
  background: var(--nexus-card-bg);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .panel-header {
    font-size: 20px;
    font-weight: 700;
    padding: 20px 28px;
    background: var(--nexus-card-bg);
    border-bottom: 2px solid var(--nexus-border);
    color: var(--nexus-text-primary);
  }

  .panel-content {
    padding: 32px 28px;
    background: var(--nexus-card-bg);
  }
}

.markdown-body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 15px;
  line-height: 1.8;
  color: var(--nexus-text-primary);

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin-top: 24px;
    margin-bottom: 16px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--nexus-text-primary);
  }

  h1 {
    font-size: 28px;
  }

  h2 {
    font-size: 24px;
  }

  h3 {
    font-size: 20px;
  }

  h4 {
    font-size: 18px;
  }

  p {
    margin-bottom: 16px;
    line-height: 1.8;
    text-align: justify;
  }

  ul,
  ol {
    margin: 16px 0;
    padding-left: 28px;

    li {
      margin-bottom: 8px;
      line-height: 1.7;
    }
  }

  code {
    background: var(--nexus-bg);
    padding: 2px 8px;
    border-radius: 4px;
    font-family: 'Monaco', 'Menlo', monospace;
    font-size: 14px;
    color: var(--nexus-primary);
  }

  pre {
    background: var(--nexus-bg);
    padding: 16px;
    border-radius: 8px;
    overflow-x: auto;
    margin: 16px 0;

    code {
      background: transparent;
      padding: 0;
      color: var(--nexus-text-primary);
    }
  }

  blockquote {
    border-left: 4px solid var(--nexus-primary);
    padding-left: 16px;
    margin: 16px 0;
    color: var(--nexus-text-secondary);
    font-style: italic;
  }

  a {
    color: var(--nexus-primary);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  strong {
    font-weight: 600;
    color: var(--nexus-text-primary);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 16px 0;

    th,
    td {
      padding: 12px;
      border: 1px solid var(--nexus-border);
      text-align: left;
    }

    th {
      background: var(--nexus-bg);
      font-weight: 600;
    }
  }
}

// Split Screen Dashboard Layout
// Modern dual-pane layout with fixed sidebar and scrollable content
.split-screen-container {
  display: flex;
  gap: 0;
  min-height: calc(100vh - 200px);
  max-width: 1600px;
  margin: 0 auto;

  @media (max-width: 1024px) {
    flex-direction: column;
    min-height: auto;
  }
}

// Left Panel (Fixed Sidebar)
.split-left-panel {
  flex: 0 0 60%;
  background: linear-gradient(180deg,
      rgba(255, 107, 53, 0.08) 0%,
      rgba(247, 147, 30, 0.03) 100%);
  border-right: 2px solid var(--nexus-border);
  position: sticky;
  top: 80px;
  height: calc(100vh - 100px);
  overflow-y: auto;

  // Custom scrollbar
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.02);
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 107, 53, 0.3);
    border-radius: 3px;

    &:hover {
      background: rgba(255, 107, 53, 0.5);
    }
  }

  @media (max-width: 1024px) {
    width: 100%;
    position: relative;
    top: 0;
    height: auto;
    border-right: none;
    border-bottom: 2px solid var(--nexus-border);
  }
}

.split-panel-content {
  padding: 32px 28px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

// Contest Info Card
.split-info-card {
  text-align: center;
  padding: 32px 24px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
}

.split-card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

@keyframes float {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-10px);
  }
}

.split-contest-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--nexus-text-primary);
  margin: 0 0 16px 0;
  line-height: 1.3;
  letter-spacing: -0.5px;
}

.split-contest-meta {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.split-meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--nexus-text-secondary);
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;

  i {
    font-size: 16px;
    color: var(--nexus-primary);
  }
}

// Section Styles
.split-stats-section,
.split-actions-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.split-section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 700;
  color: var(--nexus-text-primary);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 0;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--nexus-border);

  i {
    font-size: 20px;
    color: var(--nexus-primary);
  }
}

// Stats Grid
.split-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.split-stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--nexus-card-bg);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    border-color: rgba(255, 107, 53, 0.3);
  }
}

.split-stat-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.2) 0%, rgba(247, 147, 30, 0.1) 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  i {
    font-size: 24px;
    color: var(--nexus-primary);
  }
}

.split-stat-content {
  flex: 1;
  min-width: 0;
}

.split-stat-value {
  font-size: 24px;
  font-weight: 800;
  color: var(--nexus-text-primary);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.split-stat-label {
  font-size: 11px;
  color: var(--nexus-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 2px;
}

// Password Box
.split-password-box {
  text-align: center;
  padding: 20px;
  background: rgba(255, 107, 53, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 107, 53, 0.2);
}

.split-lock-icon {
  font-size: 48px;
  color: var(--nexus-primary);
  margin-bottom: 12px;
}

.split-password-text {
  font-size: 14px;
  color: var(--nexus-text-secondary);
  margin: 0 0 16px 0;
}

.split-password-input {
  margin-bottom: 12px;
}

// Action Buttons
.split-action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.split-action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px 20px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 15px;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  overflow: hidden;

  i {
    font-size: 20px;
  }

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    transform: translate(-50%, -50%);
    transition: width 0.6s, height 0.6s;
  }

  &:hover::before {
    width: 300px;
    height: 300px;
  }

  &:hover {
    transform: translateY(-2px);
  }
}

.split-primary-btn {
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff4500 100%);
  border: none;
  color: white;
  box-shadow: 0 6px 20px rgba(255, 107, 53, 0.4);

  &:hover {
    box-shadow: 0 8px 28px rgba(255, 107, 53, 0.5);
  }
}

.split-danger-btn {
  border-color: #ed4014;
  color: #ed4014;
  background: rgba(237, 64, 20, 0.05);

  &:hover {
    background: rgba(237, 64, 20, 0.15);
  }
}

.split-secondary-btn {
  background: var(--nexus-card-bg);
  border: 2px solid var(--nexus-border);
  color: var(--nexus-text-primary);

  i {
    color: var(--nexus-primary);
  }

  &:hover {
    border-color: var(--nexus-primary);
    background: rgba(255, 107, 53, 0.08);
  }
}

.split-btn-badge {
  margin-left: auto;
  padding: 4px 10px;
  background: rgba(255, 107, 53, 0.2);
  border-radius: 12px;
  font-size: 12px;
  font-weight: 700;
  color: var(--nexus-primary);
}

// Right Panel (Scrollable Content)
.split-right-panel {
  flex: 0 0 40%;
  padding: 32px 40px;
  overflow-y: auto;

  .split-panel-content {
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  @media (max-width: 1024px) {
    width: 100%;
    padding: 24px 20px;
  }
}

.split-description-card {
  width: 100%;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.03);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(12px);
  max-width: 900px;
  position: relative;
  overflow: hidden;

  @media (max-width: 768px) {
    padding: 24px;
  }
}

.split-description-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 3px solid var(--nexus-border);

  h2 {
    font-size: 32px;
    font-weight: 800;
    color: var(--nexus-text-primary);
    margin: 0;
    letter-spacing: -1px;
  }
}

.split-desc-icon {
  width: 72px;
  height: 72px;
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.15) 0%, rgba(247, 147, 30, 0.1) 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 8px 20px rgba(255, 107, 53, 0.25);
  border: 1px solid rgba(255, 107, 53, 0.2);
}

.split-description-content {
  font-size: 16px;
  line-height: 1.8;
  color: var(--nexus-text-primary);

  p {
    margin-bottom: 20px;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    color: var(--nexus-text-primary);
    margin-top: 32px;
    margin-bottom: 16px;
  }

  code {
    background: rgba(255, 107, 53, 0.1);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'Monaco', 'Menlo', monospace;
    font-size: 14px;
  }

  pre {
    background: rgba(0, 0, 0, 0.3);
    padding: 16px;
    border-radius: 8px;
    overflow-x: auto;
    margin: 20px 0;
  }
}

// Global HUD classes for this view
.nexus-card {
  position: relative;
  transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);

  &:hover {
    border-color: rgba(255, 107, 53, 0.3) !important;
    box-shadow: 0 0 30px rgba(255, 107, 53, 0.1) !important;
    transform: translateY(-2px);
  }
}

.hud-corners {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 5;

  .corner {
    position: absolute;
    width: 12px;
    height: 12px;
    border-color: rgba(255, 107, 53, 0.4);
    border-style: solid;
    transition: all 0.3s ease;

    &.tl { top: 12px; left: 12px; border-width: 2px 0 0 2px; }
    &.tr { top: 12px; right: 12px; border-width: 2px 2px 0 0; }
    &.bl { bottom: 12px; left: 12px; border-width: 0 0 2px 2px; }
    &.br { bottom: 12px; right: 12px; border-width: 0 2px 2px 0; }
  }
}

.nexus-card:hover .hud-corners .corner {
  border-color: #ff6b35;
  width: 18px;
  height: 18px;
}

.hud-footer {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  color: rgba(255, 107, 53, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.2em;
  margin-top: 30px;
  display: block;
  text-align: right;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding-top: 12px;
}
</style>
