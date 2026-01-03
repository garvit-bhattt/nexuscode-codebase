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
          <!-- Left Panel (Fixed) - Actions & Stats -->
          <div class="split-left-panel">
            <div class="split-panel-content">
              <!-- Contest Info Card -->
              <div class="split-info-card">
                <div class="split-card-icon">
                  <Icon type="ios-trophy" />
                </div>
                <h2 class="split-contest-title">{{ contest.title }}</h2>
                <div class="split-contest-meta">
                  <span class="split-meta-item">
                    <Icon type="ios-calendar" />
                    {{ contest.start_time | localtime('YYYY-M-D HH:mm') }}
                  </span>
                </div>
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
                      <Icon type="ios-document" />
                    </div>
                    <div class="split-stat-content">
                      <div class="split-stat-value">{{ contestProblems.length }}</div>
                      <div class="split-stat-label">Problems</div>
                    </div>
                  </div>
                  <div class="split-stat-card">
                    <div class="split-stat-icon">
                      <Icon type="ios-trophy" />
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
                  <Button v-if="!contestStarted && !isContestEnded" type="primary" size="large"
                    class="split-action-btn split-primary-btn" @click="handleStartContest" block>
                    <Icon type="ios-rocket" />
                    <span>Start Contest</span>
                  </Button>
                  <Button v-else-if="contestStarted" type="error" size="large" class="split-action-btn split-danger-btn"
                    ghost @click="handleStopContest" block>
                    <Icon type="ios-checkmark-circle" />
                    <span>Submit Contest</span>
                  </Button>

                  <Button type="default" size="large" class="split-action-btn split-secondary-btn" @click="goToProblems"
                    block>
                    <Icon type="ios-list-box" />
                    <span>View Problems</span>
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

          <!-- Right Panel (Scrollable) - Description -->
          <div class="split-right-panel">
            <div class="split-description-card">
              <div class="split-description-header">
                <Icon type="ios-book" class="split-desc-icon" />
                <h2>About This Contest</h2>
              </div>
              <div v-html="contest.description" class="markdown-body split-description-content"></div>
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

export default {
  name: 'ContestDetail',
  data() {
    return {
      CONTEST_STATUS: CONTEST_STATUS,
      route_name: '',
      btnLoading: false,
      contestID: '',
      contestPassword: '',
      attemptId: null
    }
  },
  mounted() {
    this.contestID = this.$route.params.contestID
    this.route_name = this.$route.name

    this.$store.dispatch('getContest').then((res) => {
      this.changeDomTitle({ title: res.data.data.title })
      let data = res.data.data
      let endTime = moment(data.end_time)
      if (endTime.isAfter(moment(data.now))) {
        this.timer = setInterval(() => {
          this.$store.commit(types.NOW_ADD_1S)
        }, 1000)
      }
    })
  },
  beforeDestroy() {
    clearInterval(this.timer)
    this.$store.commit(types.CLEAR_CONTEST)
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    formatTime(timeStr) {
      return time.utcToLocal(timeStr)
    },
    handleStartContest() {
      this.$Modal.confirm({
        title: 'Start Contest',
        content: 'Are you ready to start this contest?',
        onOk: () => {
          api.contestStart(this.contestID)
            .then((res) => {
              const attempt = res.data.data
              this.attemptId = attempt && attempt.id
              this.$store.state.contest.attempt = attempt
              this.$store.commit(types.CONTEST_SET_STARTED, {
                started: true,
                contestID: this.contestID
              })
              this.$Message.success('Contest started! Good luck!')
              this.$router.push({
                name: 'contest-problem-list',
                params: { contestID: this.contestID }
              })
            })
            .catch(() => {
              this.$Message.error('Failed to start contest')
            })
        }
      })
    },
    handleStopContest() {
      const id = this.attemptId || (this.$store.state.contest.attempt && this.$store.state.contest.attempt.id)
      if (!id) {
        this.$Message.warning('No active contest attempt found')
        return
      }

      this.$Modal.confirm({
        title: 'Submit Contest',
        content: 'This will submit all your work and end the contest. Are you sure?',
        onOk: () => {
          this.$store.dispatch('submitContestFromLocal', this.contestID)
            .then(() => {
              this.$store.commit(types.CONTEST_RESET_LOCK, {
                contestID: this.contestID
              })
              this.$Message.success('Contest submitted successfully')
            })
            .catch(() => {
              this.$Message.error('Failed to submit contest')
            })
        }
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
      this.$router.push({
        name: 'contest-problem-list',
        params: { contestID: this.contestID }
      })
    },
    goToRankings() {
      this.$router.push({
        name: 'contest-rank',
        params: { contestID: this.contestID }
      })
    }
  },
  computed: {
    ...mapState({
      contest: (state) => state.contest.contest,
      contestProblems: (state) => state.contest.contestProblems,
      now: (state) => state.contest.now
    }),
    ...mapGetters([
      'contestStatus',
      'countdown',
      'passwordFormVisible'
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
  }
}
</script>

<style scoped lang="less">
.contest-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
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
  backdrop-filter: blur(10px);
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
  backdrop-filter: blur(10px);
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

// LAYOUT 1: Floating Action Card Design
// Full-width description with magazine-style typography
.description-container {
  max-width: 1200px;
  margin: 24px auto;
  padding: 0 20px 100px 20px; // Extra bottom padding for floating card
}

.description-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 20px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;

  .header-icon {
    font-size: 32px;
    color: var(--nexus-primary);
  }

  .description-title {
    font-size: 32px;
    font-weight: 800;
    margin: 0;
    color: var(--nexus-text-primary);
    letter-spacing: -0.5px;
  }
}

.stats-badges {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.stat-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: var(--nexus-card-bg);
  border: 2px solid var(--nexus-border);
  border-radius: 24px;
  font-size: 14px;
  font-weight: 600;
  color: var(--nexus-text-primary);
  transition: all 0.3s ease;

  i {
    font-size: 18px;
    color: var(--nexus-primary);
  }

  &:hover {
    border-color: var(--nexus-primary);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
}

.description-content {
  background: var(--nexus-card-bg);
  border-radius: 16px;
  padding: 48px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  @media (max-width: 768px) {
    padding: 24px;
  }
}

// Magazine-style typography
.magazine-style {

  // Drop cap for first paragraph
  p:first-of-type::first-letter {
    font-size: 4.5em;
    font-weight: 800;
    float: left;
    line-height: 0.85;
    margin: 8px 12px 0 0;
    color: var(--nexus-primary);
  }

  // Larger first paragraph
  p:first-of-type {
    font-size: 18px;
    line-height: 1.9;
    margin-bottom: 24px;
  }
}

// Floating Action Card (Bottom-Right, Sticky)
.floating-actions-card {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 300px;
  max-height: calc(100vh - 100px);
  overflow-y: auto;

  // Glassmorphism effect
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 20px;
  padding: 24px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.2),
    0 2px 8px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);

  // Slide-in animation
  animation: slideInRight 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);

  z-index: 1000;

  @media (max-width: 768px) {
    width: calc(100% - 32px);
    left: 16px;
    right: 16px;
    bottom: 16px;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(400px);
    opacity: 0;
  }

  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.floating-card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--nexus-text-primary);
  padding-bottom: 16px;
  border-bottom: 2px solid rgba(255, 255, 255, 0.1);

  i {
    font-size: 22px;
    color: var(--nexus-primary);
  }
}

.floating-password {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.password-label-mini {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--nexus-text-secondary);
}

.password-input-mini {
  margin-bottom: 12px;
}

.floating-actions-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.floating-btn {
  font-weight: 600;
  font-size: 15px;
  padding: 14px 20px;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  overflow: hidden;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  i {
    font-size: 18px;
  }

  &:hover {
    transform: translateY(-3px) scale(1.02);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  }

  &:active {
    transform: translateY(-1px) scale(0.98);
  }
}

.primary-action {
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff4500 100%);
  border: none;
  color: white;
  box-shadow: 0 4px 15px rgba(255, 107, 53, 0.4);

  &:hover {
    box-shadow: 0 8px 25px rgba(255, 107, 53, 0.5);
  }
}

.danger-action {
  border-color: #ed4014;
  color: #ed4014;

  &:hover {
    background: rgba(237, 64, 20, 0.1);
  }
}

.secondary-action {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: var(--nexus-text-primary);

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: var(--nexus-primary);
    color: var(--nexus-primary);
  }
}

.password-section {
  margin: 24px 0;
}

.password-form {
  display: flex;
  gap: 12px;
  max-width: 500px;
}

.start-btn {
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff4500 100%);
  border: none;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(255, 107, 53, 0.5);

  &:hover {
    box-shadow: 0 6px 20px rgba(255, 107, 53, 0.7);
    transform: translateY(-2px);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .contest-hero {
    padding: 24px;
  }

  .contest-title {
    font-size: 24px;
  }

  .info-cards {
    grid-template-columns: 1fr;
  }

  .action-section {
    flex-direction: column;

    button {
      width: 100%;
    }
  }
}

// LAYOUT 2: Bento Grid (Asymmetric)
// Asymmetric grid with different sized cards
.bento-grid-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  padding: 24px 20px;
  max-width: 1400px;
  margin: 0 auto;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

// Bento Card Base Styles
.bento-card {
  background: var(--nexus-card-bg);
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  border: 1px solid rgba(255, 255, 255, 0.05);

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  }
}

// Description Card (Spans 2 columns, 2 rows)
.bento-description {
  grid-column: span 2;
  grid-row: span 2;

  @media (max-width: 1024px) {
    grid-column: span 2;
    grid-row: span 1;
  }

  @media (max-width: 768px) {
    grid-column: span 1;
  }
}

.bento-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 2px solid var(--nexus-border);

  .bento-icon {
    font-size: 28px;
    color: var(--nexus-primary);
  }

  .bento-title {
    font-size: 26px;
    font-weight: 800;
    margin: 0;
    color: var(--nexus-text-primary);
    letter-spacing: -0.5px;
  }
}

.bento-content {
  font-size: 15px;
  line-height: 1.8;
  color: var(--nexus-text-primary);
}

// Stats Card (Top Right)
.bento-stats {
  grid-column: span 1;
  grid-row: span 1;
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(247, 147, 30, 0.05) 100%);

  @media (max-width: 768px) {
    grid-column: span 1;
  }
}

.bento-header-mini {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--nexus-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;

  i {
    font-size: 18px;
    color: var(--nexus-primary);
  }
}

.stat-item-bento {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 0;

  &:not(:last-child) {
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
}

.stat-icon-bento {
  font-size: 32px;
  color: var(--nexus-primary);
}

.stat-text-bento {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 800;
  color: var(--nexus-text-primary);
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: var(--nexus-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 4px;
}

// Primary Action Card
.bento-primary-action {
  grid-column: span 1;
  grid-row: span 1;
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.15) 0%, rgba(247, 147, 30, 0.08) 100%);
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 768px) {
    grid-column: span 1;
  }
}

.bento-password-section {
  text-align: center;
  width: 100%;

  .lock-icon-large {
    font-size: 48px;
    color: var(--nexus-primary);
    margin-bottom: 16px;
  }

  h3 {
    font-size: 18px;
    font-weight: 700;
    margin: 0 0 20px 0;
    color: var(--nexus-text-primary);
  }
}

.bento-password-input {
  margin-bottom: 12px;
}

// Action Cards (Problems, Rankings)
.bento-action-card {
  grid-column: span 1;
  padding: 0;
  overflow: hidden;

  &:hover {
    transform: translateY(-6px) scale(1.02);
  }

  @media (max-width: 1024px) {
    grid-column: span 1;
  }
}

// Bento Buttons
.bento-btn {
  width: 100%;
  height: 100%;
  min-height: 140px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px 24px;
  border-radius: 20px;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  font-weight: 600;

  &:hover {
    transform: scale(1.05);
  }
}

.btn-icon-large {
  font-size: 48px;
}

.btn-icon-medium {
  font-size: 36px;
}

.btn-text-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.btn-main {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.3px;
}

.btn-sub {
  font-size: 13px;
  opacity: 0.8;
  font-weight: 500;
}

.bento-start {
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff4500 100%);
  border: none;
  color: white;
  box-shadow: 0 6px 20px rgba(255, 107, 53, 0.4);

  &:hover {
    box-shadow: 0 10px 30px rgba(255, 107, 53, 0.5);
  }
}

.bento-submit {
  border-color: #ed4014;
  color: #ed4014;
  background: rgba(237, 64, 20, 0.05);

  &:hover {
    background: rgba(237, 64, 20, 0.15);
  }
}

.bento-secondary {
  background: var(--nexus-card-bg);
  border: 2px solid var(--nexus-border);
  color: var(--nexus-text-primary);

  &:hover {
    border-color: var(--nexus-primary);
    color: var(--nexus-primary);
    background: rgba(255, 107, 53, 0.05);
  }
}

// LAYOUT 3: Vertical Timeline
// Storytelling layout with vertical flow and alternating cards
.timeline-container {
  max-width: 900px;
  margin: 40px auto;
  padding: 20px;
  position: relative;
}

// Central Timeline Line
.timeline-line {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 80px;
  width: 3px;
  background: linear-gradient(180deg,
      var(--nexus-primary) 0%,
      rgba(255, 107, 53, 0.5) 50%,
      rgba(255, 107, 53, 0.2) 100%);
  transform: translateX(-50%);
  z-index: 0;

  @media (max-width: 768px) {
    left: 30px;
  }
}

// Timeline Item (Container for each step)
.timeline-item {
  position: relative;
  margin-bottom: 60px;
  display: flex;
  align-items: flex-start;
  z-index: 1;

  // Fade-in animation
  animation: fadeInUp 0.6s ease-out backwards;

  &:nth-child(2) {
    animation-delay: 0.1s;
  }

  &:nth-child(3) {
    animation-delay: 0.2s;
  }

  &:nth-child(4) {
    animation-delay: 0.3s;
  }

  &:nth-child(5) {
    animation-delay: 0.4s;
  }

  @media (max-width: 768px) {
    flex-direction: row;
    margin-bottom: 40px;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// Left-aligned items
.timeline-left {
  justify-content: flex-end;

  .timeline-card {
    margin-right: 40px;
  }

  .timeline-dot {
    order: 2;
  }

  @media (max-width: 768px) {
    justify-content: flex-start;

    .timeline-card {
      margin-right: 0;
      margin-left: 20px;
    }

    .timeline-dot {
      order: 1;
    }
  }
}

// Right-aligned items
.timeline-right {
  justify-content: flex-start;

  .timeline-card {
    margin-left: 40px;
  }

  @media (max-width: 768px) {
    justify-content: flex-start;

    .timeline-card {
      margin-left: 20px;
    }
  }
}

// Timeline Dot (Icon circle)
.timeline-dot {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 0 0 4px var(--nexus-bg),
    0 0 0 8px rgba(255, 107, 53, 0.2),
    0 4px 12px rgba(255, 107, 53, 0.4);
  flex-shrink: 0;
  z-index: 2;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);

  i {
    font-size: 28px;
    color: white;
  }

  &:hover {
    transform: scale(1.15) rotate(10deg);
    box-shadow:
      0 0 0 4px var(--nexus-bg),
      0 0 0 12px rgba(255, 107, 53, 0.3),
      0 6px 20px rgba(255, 107, 53, 0.5);
  }

  @media (max-width: 768px) {
    width: 50px;
    height: 50px;

    i {
      font-size: 24px;
    }
  }
}

// Timeline Card (Content container)
.timeline-card {
  flex: 1;
  max-width: 400px;
  background: var(--nexus-card-bg);
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
    border-color: rgba(255, 107, 53, 0.3);
  }

  @media (max-width: 768px) {
    max-width: 100%;
    padding: 20px;
  }
}

.timeline-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--nexus-border);

  h3 {
    font-size: 22px;
    font-weight: 800;
    margin: 0;
    color: var(--nexus-text-primary);
    letter-spacing: -0.5px;
  }
}

.timeline-badge {
  display: inline-block;
  padding: 6px 14px;
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.2) 0%, rgba(247, 147, 30, 0.1) 100%);
  border: 1px solid rgba(255, 107, 53, 0.3);
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  color: var(--nexus-primary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.timeline-content {
  font-size: 15px;
  line-height: 1.8;
  color: var(--nexus-text-primary);
}

// Stats Card Specific
.timeline-stats-card {
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.08) 0%, rgba(247, 147, 30, 0.03) 100%);
}

.timeline-stats-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.timeline-stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    transform: translateX(8px);
  }
}

.timeline-stat-icon {
  font-size: 36px;
  color: var(--nexus-primary);
}

.timeline-stat-text {
  flex: 1;
}

.timeline-stat-value {
  font-size: 28px;
  font-weight: 800;
  color: var(--nexus-text-primary);
  line-height: 1.2;
}

.timeline-stat-label {
  font-size: 13px;
  color: var(--nexus-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 4px;
}

// Action Card Specific
.timeline-action-card {
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(247, 147, 30, 0.05) 100%);
}

.timeline-password-section {
  text-align: center;

  .timeline-lock-icon {
    font-size: 48px;
    color: var(--nexus-primary);
    margin-bottom: 16px;
  }

  p {
    font-size: 15px;
    color: var(--nexus-text-secondary);
    margin-bottom: 20px;
  }
}

.timeline-password-input {
  margin-bottom: 12px;
}

.timeline-action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.timeline-btn {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  border-radius: 12px;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  font-weight: 600;

  &:hover {
    transform: translateX(8px) scale(1.02);
  }
}

.timeline-btn-icon {
  font-size: 32px;
  flex-shrink: 0;
}

.timeline-btn-text {
  flex: 1;
  text-align: left;
}

.timeline-btn-main {
  display: block;
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 4px;
}

.timeline-btn-sub {
  display: block;
  font-size: 13px;
  opacity: 0.8;
}

.timeline-primary {
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff4500 100%);
  border: none;
  color: white;
  box-shadow: 0 6px 20px rgba(255, 107, 53, 0.4);

  &:hover {
    box-shadow: 0 10px 30px rgba(255, 107, 53, 0.5);
  }
}

.timeline-danger {
  border-color: #ed4014;
  color: #ed4014;
  background: rgba(237, 64, 20, 0.05);

  &:hover {
    background: rgba(237, 64, 20, 0.15);
  }
}

// Navigation Buttons
.timeline-nav-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.timeline-nav-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 2px solid var(--nexus-border);
  border-radius: 12px;
  transition: all 0.3s ease;
  font-weight: 600;

  i {
    font-size: 24px;
    color: var(--nexus-primary);
  }

  span:nth-child(2) {
    flex: 1;
    text-align: left;
    font-size: 16px;
  }

  &:hover {
    border-color: var(--nexus-primary);
    background: rgba(255, 107, 53, 0.08);
    transform: translateX(8px);
  }
}

.timeline-nav-count {
  font-size: 12px;
  color: var(--nexus-text-secondary);
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

// Timeline End Marker
.timeline-end {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-top: 40px;
  position: relative;
  z-index: 1;
}

.timeline-end-dot {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 0 0 4px var(--nexus-bg),
    0 0 0 8px rgba(76, 175, 80, 0.2),
    0 4px 12px rgba(76, 175, 80, 0.4);
  animation: pulse 2s ease-in-out infinite;

  i {
    font-size: 24px;
    color: white;
  }
}

@keyframes pulse {

  0%,
  100% {
    box-shadow:
      0 0 0 4px var(--nexus-bg),
      0 0 0 8px rgba(76, 175, 80, 0.2),
      0 4px 12px rgba(76, 175, 80, 0.4);
  }

  50% {
    box-shadow:
      0 0 0 4px var(--nexus-bg),
      0 0 0 16px rgba(76, 175, 80, 0.1),
      0 6px 20px rgba(76, 175, 80, 0.5);
  }
}

.timeline-end-text {
  font-size: 16px;
  font-weight: 700;
  color: #4caf50;
  text-transform: uppercase;
  letter-spacing: 1px;
}

// LAYOUT 4: Split Screen Dashboard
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
  width: 420px;
  flex-shrink: 0;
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
  padding: 24px;
  background: var(--nexus-card-bg);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.split-card-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(255, 107, 53, 0.4);
  animation: float 3s ease-in-out infinite;

  i {
    font-size: 40px;
    color: white;
  }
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
  flex: 1;
  padding: 32px 40px;
  overflow-y: auto;

  @media (max-width: 1024px) {
    padding: 24px 20px;
  }
}

.split-description-card {
  background: var(--nexus-card-bg);
  border-radius: 20px;
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  max-width: 900px;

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
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 16px rgba(255, 107, 53, 0.3);

  i {
    font-size: 28px;
    color: white;
  }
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
</style>
