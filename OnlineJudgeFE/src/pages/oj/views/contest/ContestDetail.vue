<template>
  <div class="nexus-pro-stage" :class="{ 'full-screen': isProblemView }">
    <!-- Sophisticated Background Aura -->
    <div class="pro-bg-glow"></div>

    <div class="pro-content-container" :class="{ 'full-screen': isProblemView }">
      <!-- Apple-Style Hero Header -->
      <div v-if="route_name === 'contest-details'" class="pro-hero-header">
        <div class="pro-hero-meta">
          <div class="pro-status-pill" :class="statusClass">
            <Icon :type="statusIcon" />
            <span>{{ statusText }}</span>
          </div>
          <div v-if="countdown !== 'Ended'" class="pro-timer-pill">
            <Icon type="ios-time-outline" />
            <span>{{ countdown }}</span>
          </div>
          <!-- Timeline Pill -->
          <div class="pro-timeline-pill">
            <Icon type="ios-calendar-outline" />
            <span>{{ contest.start_time | localtime('YYYY-MM-DD HH:mm') }} — {{ contest.end_time | localtime('YYYY-MM-DD HH:mm') }}</span>
          </div>
        </div>
        <h1 class="pro-main-title">{{ contest.title }}</h1>
        <p class="pro-subtitle">Challenge your limits. Precision, performance, and elite competition.</p>
      </div>

      <!-- Main Layout Grid -->
      <transition name="fade" mode="out-in">
        <router-view v-if="route_name !== 'contest-details'"></router-view>

        <div v-else class="pro-layout-grid">
          <!-- Primary Content: The Description Sheet -->
          <div class="pro-content-main">
            <div class="pro-glass-sheet description-sheet">
              <div class="sheet-header">
                <div class="header-icon-box">
                  <Icon type="ios-paper-outline" />
                </div>
                <h2>Overview</h2>
              </div>
              <div v-html="contest.description" class="markdown-body pro-markdown-content"></div>
            </div>
          </div>

          <!-- Side Content: Specifications & Actions -->
          <div class="pro-content-side">
            <!-- Action Card -->
            <div class="pro-glass-sheet action-sheet">
              <div class="action-trophy-box">
                <TrophyIcon :size="100" :glow="true" />
              </div>

              <!-- Password/Access Section -->
              <div v-if="passwordFormVisible && !contestStarted" class="pro-access-block">
                <div class="access-label">Authentication Required</div>
                <Input v-model="contestPassword" type="password" placeholder="Protocol Key" size="large"
                  @on-enter="checkPassword" class="pro-input-minimal" />
                <Button type="primary" size="large" @click="checkPassword" :loading="btnLoading" class="pro-btn primary-pro" block>
                  Unlock Access
                </Button>
              </div>

              <!-- Standard Action Stack -->
              <div v-else class="pro-action-stack">
                <!-- Desktop Only Gatekeeper -->
                <template v-if="contest.platform_type === 'Desktop Only' && !isContestEnded">
                  <div class="pro-desktop-warning">
                    <Icon type="md-information-circle" />
                    <span>Secure Desktop Environment Required</span>
                  </div>
                  <Button type="primary" size="large" class="pro-btn primary-pro launch-btn"
                    :disabled="contestStatus === CONTEST_STATUS.NOT_START" @click="launchDesktopApp" :loading="btnLoading" block>
                    <Icon type="md-rocket" />
                    <span>{{ contestStatus === CONTEST_STATUS.NOT_START ? 'Coming Soon' : 'Launch Desktop App' }}</span>
                  </Button>
                  <div class="pro-download-area">
                    <p>Don't have the app yet?</p>
                    <div class="pro-download-links">
                      <a href="https://downloads.nexuscode.codes" target="_blank">macOS</a>
                      <span class="dot"></span>
                      <a href="https://downloads.nexuscode.codes" target="_blank">Windows</a>
                    </div>
                  </div>
                </template>

                <!-- Web Based Contest -->
                <Button v-else-if="!isContestEnded" type="primary" size="large" class="pro-btn primary-pro"
                  :disabled="contestStatus === CONTEST_STATUS.NOT_START" @click="enterContest" block>
                  <span>{{ contestStatus === CONTEST_STATUS.NOT_START ? 'Coming Soon' : 'Enter Contest' }}</span>
                </Button>

                <Button v-if="isContestEnded" type="default" size="large" class="pro-btn secondary-pro"
                  @click="goToProblems" block>
                  <span>Practice Mode</span>
                  <span class="pro-badge">{{ contestProblems.length }}</span>
                </Button>

                <Button type="default" size="large" class="pro-btn secondary-pro" @click="goToRankings" block>
                  <Icon type="ios-podium" />
                  <span>Rankings</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </transition>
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
      contestPassword: ''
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
    this.$store.commit(types.CLEAR_CONTEST)
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    formatTime(timeStr) {
      return time.utcToLocal(timeStr)
    },
    enterContest() {
      api.contestStart(this.contestID)
        .then((res) => {
          this.$success('Entering contest...')
          this.$router.push({
            name: 'contest-lobby',
            params: { contestID: this.contestID }
          })
        })
        .catch(() => {
          this.$Message.error('Failed to initialize session')
        })
    },
    launchDesktopApp() {
      this.btnLoading = true
      api.getContestLaunchToken(this.contestID).then(res => {
        const token = res.data.data.token
        const protocolUrl = `nexuscode://launch?token=${token}&contest_id=${this.contestID}`
        // Attempt to launch the app via custom protocol
        window.location.href = protocolUrl
        
        // Also redirect/open the download page in a new tab after a small delay 
        // or just redirect the current page if that's what's intended.
        // User said "redirect", but we want the protocol to fire first.
        setTimeout(() => {
          window.open('https://downloads.nexuscode.codes', '_blank')
        }, 1000)

        this.$Notice.success({
          title: 'Attempting to launch Desktop App',
          desc: 'If the application does not open, please download and install it from the official downloads page.'
        })
        this.btnLoading = false
      }).catch(() => {
        this.btnLoading = false
        this.$Message.error('Unable to generate secure launch token')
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
    },
    isProblemView() {
      return this.$route.name === 'contest-problem-details'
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
.nexus-pro-stage {
  min-height: 100vh;
  padding: 60px 40px 80px;
  background: #000;
  color: #fff;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  position: relative;
  overflow-x: hidden;
}

// Sophisticated Background Glow
.pro-bg-glow {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at 50% -20%, rgba(255, 107, 53, 0.15) 0%, transparent 60%);
  pointer-events: none;
  z-index: 0;
}

.pro-content-container {
  max-width: 1300px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

// Apple-Style Hero
.pro-hero-header {
  margin-bottom: 60px;
  text-align: left;
  padding-top: 40px;

  .pro-hero-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
    margin-bottom: 32px;
  }

  .pro-main-title {
    font-size: 64px;
    font-weight: 800;
    letter-spacing: -2.5px;
    line-height: 1.1;
    margin-bottom: 16px;
    background: linear-gradient(to bottom, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .pro-subtitle {
    font-size: 20px;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 500;
    max-width: 600px;
    line-height: 1.5;
  }
}

// Pills
.pro-status-pill, .pro-timer-pill, .pro-timeline-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  border-radius: 40px;
  font-size: 13px;
  font-weight: 600;
  backdrop-filter: blur(10px);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
}

.pro-status-pill {
  &.status-ongoing {
    background: rgba(255, 107, 53, 0.1);
    color: #ff6b35;
    border-color: rgba(255, 107, 53, 0.2);
  }
  &.status-not-started {
    background: rgba(16, 185, 129, 0.1);
    color: #10b981;
    border-color: rgba(16, 185, 129, 0.2);
  }
  &.status-ended {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.4);
  }
}

.pro-timer-pill, .pro-timeline-pill {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
}

// Layout Grid
.pro-layout-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 40px;
  align-items: stretch; // Ensure columns are equal height

  @media (max-width: 1100px) {
    grid-template-columns: 1fr;
  }
}

// Grid Item Containers
.pro-content-main, .pro-content-side {
  display: flex;
  flex-direction: column;
}

// Glass Sheet Component
.pro-glass-sheet {
  height: 100%; // Fill the container height
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(40px);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  padding: 40px;
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 40px 80px rgba(0, 0, 0, 0.5);
  }
}

// Description Sheet
.description-sheet {
  .sheet-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 32px;

    .header-icon-box {
      width: 44px;
      height: 44px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: #ff6b35;
    }

    h2 {
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.5px;
    }
  }
}

// Action Sheet
.action-sheet {
  text-align: center;
  padding: 48px 32px;

  .action-trophy-box {
    margin-bottom: 32px;
    display: flex;
    justify-content: center;
    filter: drop-shadow(0 0 20px rgba(255, 107, 53, 0.3));
  }
}

// Access Block
.pro-access-block {
  .access-label {
    font-size: 14px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.4);
    margin-bottom: 12px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
}

.pro-input-minimal {
  margin-bottom: 16px;
  /deep/ .ivu-input {
    background: rgba(255, 255, 255, 0.05);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    color: #fff;
    height: 52px;
    font-size: 16px;
    text-align: center;

    &:focus {
      border-color: #ff6b35;
      box-shadow: 0 0 0 2px rgba(255, 107, 53, 0.2);
    }
  }
}

// Action Buttons
.pro-action-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pro-btn {
  height: 56px;
  border-radius: 16px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  &.primary-pro {
    background: #fff;
    color: #000;
    border: none;

    &:hover:not(:disabled) {
      transform: scale(1.02);
      filter: brightness(0.9);
    }

    &:disabled {
      background: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.2);
    }
  }

  &.secondary-pro {
    background: rgba(255, 255, 255, 0.05);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
    color: #fff;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.2);
    }
  }

  .pro-badge {
    margin-left: auto;
    background: #ff6b35;
    color: #fff;
    padding: 2px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 700;
  }
}

// Specs Sheet
.specs-sheet {
  margin-top: 24px;
  padding: 32px;

  .spec-row {
    padding: 12px 0;

    .spec-label {
      font-size: 12px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.3);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 4px;
    }

    .spec-value {
      font-size: 15px;
      font-weight: 600;
      color: #fff;
    }
  }

  .spec-separator {
    height: 1px;
    background: rgba(255, 255, 255, 0.05);
    margin: 8px 0;
  }
}

// Gatekeeper Styles
.pro-desktop-warning {
  background: rgba(99, 102, 241, 0.1);
  border: var(--nexus-border-width) solid rgba(99, 102, 241, 0.2);
  border-radius: 12px;
  padding: 12px;
  color: #818cf8;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
  margin-bottom: 8px;

  i {
    font-size: 16px;
  }
}

.pro-download-area {
  margin-top: 16px;
  padding-top: 16px;
  border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  p {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
    margin-bottom: 8px;
  }
}

.pro-download-links {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;

  a {
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    opacity: 0.6;
    transition: opacity 0.2s;

    &:hover {
      opacity: 1;
      color: #ff6b35;
    }
  }

  .dot {
    width: 4px;
    height: 4px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
  }
}

.launch-btn {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%) !important;
  color: #fff !important;
  border: none !important;

  &:hover {
    filter: brightness(1.2) !important;
    transform: translateY(-2px) scale(1.02);
  }
}

// Markdown Pro
.pro-markdown-content {
  font-size: 17px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.7);

  /deep/ h1, /deep/ h2, /deep/ h3 {
    color: #fff;
    margin-top: 40px;
    margin-bottom: 20px;
  }

  /deep/ p { margin-bottom: 24px; }

  /deep/ code {
    background: rgba(255, 255, 255, 0.05);
    color: #ff6b35;
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 0.9em;
  }

  /deep/ pre {
    background: rgba(0, 0, 0, 0.3);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    padding: 24px;
    border-radius: 16px;
    margin: 32px 0;
  }
}

.nexus-pro-stage.full-screen {
  padding: 0;
}

.pro-content-container.full-screen {
  max-width: none;
  margin: 0;
}


</style>
