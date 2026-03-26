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
                <Button v-if="!isContestEnded" type="primary" size="large" class="pro-btn primary-pro"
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

    <!-- Sentinel Entrance Modal -->
    <Modal v-model="sentinelModalVisible" :footer-hide="true" :closable="true" width="800" class-name="sentinel-entrance-modal">
      <div class="sentinel-popup">
        <div class="popup-left">
          <div class="platform-icon sentinel-icon">
            <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
            </svg>
          </div>
          <h3>New to Sentinel?</h3>
          <p>For high-integrity contests, NexusCode requires the Sentinel Security Client.</p>
          <a href="/download/sentinel" target="_blank" class="download-btn">
            <Icon type="ios-download-outline" />
            Download Sentinel
          </a>
        </div>
        <div class="popup-divider"></div>
        <div class="popup-right">
          <div class="platform-icon nexus-icon">
            <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
              <path d="M13.13 22.19L11.5 18.35C11.59 18.03 11.67 17.71 11.72 17.39L15.6 15.63C15.92 15.54 16.23 15.46 16.55 15.41L18.19 19.25C17.86 19.34 17.55 19.42 17.23 19.47L13.13 22.19M15.19 14.28L11.35 12.64C11.67 12.55 11.99 12.47 12.3 12.42L14.06 8.54C14.15 8.22 14.23 7.91 14.28 7.59L18.12 9.23C18.03 9.55 17.95 9.86 17.9 10.18L15.19 14.28M13 16C12.47 16 12 15.53 12 15V13C12 12.47 12.47 12 13 12H15C15.53 12 16 12.47 16 13V15C16 15.53 15.53 16 15 16H13M12.3 2L6.37 7.08C5.27 8.01 4.5 9.41 4.5 11C4.5 13.76 6.74 16 9.5 16C10.59 16 11.59 15.65 12.39 15.06L18.32 10C19.42 9.07 20.19 7.67 20.19 6.08C20.19 3.32 17.95 1.08 15.19 1.08C14.1 1.08 13.1 1.43 12.3 2M15.19 23.32C13.88 23.32 12.67 22.82 11.75 22L13.13 18.32C13.78 18.66 14.52 18.84 15.3 18.84C18.06 18.84 20.3 16.6 20.3 13.84C20.3 13.06 20.12 12.32 19.78 11.67L23.46 13.13C24.28 14.05 24.78 15.26 24.78 16.57C24.78 19.33 22.54 21.57 19.78 21.57C17.11 21.57 14.89 19.56 14.61 17L11.5 22.19C12.42 22.9 13.75 23.32 15.19 23.32Z"/>
            </svg>
          </div>
          <h3>Launch Sentinel</h3>
          <p>If already installed, launch the secure environment to begin your mandatory 30s scrub.</p>
          <Button type="primary" size="large" @click="launchSentinel" class="launch-btn" long>
            Open Sentinel App
          </Button>
          <div class="security-notice">
            <Icon type="ios-lock" />
            End-to-end hardware encryption active
          </div>

          <!-- Manual Fallback Section -->
          <div class="manual-fallback">
            <div class="fallback-divider"><span>OR MANUAL ENTRY</span></div>
            <div class="fallback-steps">
              <div class="step-item">
                <span class="step-num">1</span>
                <span class="step-txt">Endpoint: <code>http://localhost:8080</code></span>
              </div>
              <div class="step-item">
                <span class="step-num">2</span>
                <span class="step-txt">Contest: <code>{{ contestID }}</code></span>
              </div>
              <div class="step-item">
                <span class="step-num">3</span>
                <span class="step-txt">Token: <code>{{ sessionToken }}</code></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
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
      sentinelModalVisible: false,
      sessionToken: ''
    }
  },
  mounted() {
    console.log("%c [NEXUS] Sentinel Modal Mounted v2.2 ", "background: #222; color: #bada55");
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
      // Start contest attempt and capture token
      api.contestStart(this.contestID)
        .then((res) => {
          this.sessionToken = res.data.data.session_token
          this.sentinelModalVisible = true
        })
        .catch(() => {
          this.$Message.error('Failed to initialize secure session')
        })
    },
    launchSentinel() {
      if (!this.sessionToken) return
      const deepLink = `nexus-sentinel:///attempt?token=${this.sessionToken}&contest_id=${this.contestID}`
      window.location.href = deepLink
      this.$Message.info('Handshake sent to Sentinel...')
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

  .pro-hero-meta {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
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
  border: 1px solid rgba(255, 255, 255, 0.1);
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
  border: 1px solid rgba(255, 255, 255, 0.08);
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
    border: 1px solid rgba(255, 255, 255, 0.1);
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
    border: 1px solid rgba(255, 255, 255, 0.1);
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
    border: 1px solid rgba(255, 255, 255, 0.05);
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

// Sentinel Modal Styles
/deep/ .sentinel-entrance-modal {
  .ivu-modal-content {
    background: rgba(13, 13, 13, 0.7);
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  }
}

.sentinel-popup {
  display: flex;
  min-height: 400px;
  background: radial-gradient(circle at top right, rgba(255, 107, 53, 0.05) 0%, transparent 70%);

  .popup-left, .popup-right {
    flex: 1;
    padding: 60px 40px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .popup-divider {
    width: 1px;
    background: linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.1), transparent);
  }

  .platform-icon {
    width: 80px;
    height: 80px;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 40px;
    margin-bottom: 30px;
    
    &.sentinel-icon {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    &.nexus-icon {
      background: rgba(255, 107, 53, 0.1);
      color: #ff6b35;
      border: 1px solid rgba(255, 107, 53, 0.2);
    }
  }

  h3 {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 12px;
    color: #fff;
  }

  p {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    margin-bottom: 40px;
    line-height: 1.6;
  }

  .download-btn {
    margin-top: auto;
    color: #fff;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    opacity: 0.6;
    transition: opacity 0.3s;
    
    &:hover {
      opacity: 1;
    }
  }

  .launch-btn {
    height: 56px !important;
    border-radius: 12px !important;
    background: #fff !important;
    color: #000 !important;
    border: none !important;
    font-weight: 800 !important;
    font-size: 16px !important;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 15px 30px rgba(0, 0, 0, 0.4);
    }
  }

  .security-notice {
    margin-top: 24px;
    font-size: 11px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.2);
    text-transform: uppercase;
    letter-spacing: 1px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
}

.manual-fallback {
  width: 100%;
  margin-top: 30px;
  text-align: left;
  
  .fallback-divider {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    
    &::before, &::after {
      content: '';
      flex: 1;
      height: 1px;
      background: rgba(255, 255, 255, 0.05);
    }
    
    span {
      font-size: 10px;
      font-weight: 800;
      color: rgba(255, 255, 255, 0.2);
      margin: 0 10px;
      letter-spacing: 1px;
    }
  }
  
  .fallback-steps {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 12px;
    padding: 15px;
    border: 1px solid rgba(255, 255, 255, 0.03);
  }
  
  .step-item {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
    
    &:last-child { margin-bottom: 0; }
    
    .step-num {
      width: 18px;
      height: 18px;
      background: #ff6b35;
      color: #fff;
      border-radius: 50%;
      font-size: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
    }
    
    .step-txt {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.6);
      
      code {
        background: rgba(255, 255, 255, 0.1);
        padding: 2px 6px;
        border-radius: 4px;
        color: #fff;
        font-family: monospace;
        margin-left: 4px;
      }
    }
  }
}
</style>
