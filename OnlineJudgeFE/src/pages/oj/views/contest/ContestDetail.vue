<template>
  <div class="nexus-briefing-stage">
    <!-- Animated Background Elements -->
    <div class="briefing-bg-overlay">
      <div class="hex-grid-pattern"></div>
      <div class="data-stream-glow"></div>
    </div>

    <div class="briefing-content-wrapper">
      <!-- High-Impact Mission Header -->
      <div v-if="route_name === 'contest-details'" class="mission-header-stage">
        <div class="mission-header-backdrop" :style="{ background: contestGradient.background }"></div>
        <div class="mission-header-content">
          <div class="mission-trophy-zone">
            <TrophyIcon :size="120" :glow="true" class="hero-trophy" />
            <div class="trophy-pulse"></div>
          </div>
          <div class="mission-title-area">
            <div class="mission-status-row">
              <div class="nexus-badge" :class="statusClass">
                <Icon :type="statusIcon" />
                <span class="badge-text">{{ statusText }}</span>
              </div>
              <div class="timer-badge">
                <Icon type="ios-time-outline" />
                <span class="timer-text">{{ countdown }}</span>
              </div>
            </div>
            <h1 class="mission-title">{{ scrambledTitle || contest.title }}</h1>
            <div class="mission-technical-metadata">
              <span class="meta-tag"><Icon type="md-finger-print" /> SECURED_CHANNEL_v4.2</span>
              <span class="meta-tag"><Icon type="md-git-network" /> NODE_SYNC_ACTIVE</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Interaction Grid -->
      <transition name="fade" mode="out-in">
        <router-view v-if="route_name !== 'contest-details'"></router-view>
        
        <div v-else class="mission-grid">
          <!-- Left Wing: Intel & Briefing -->
          <div class="intel-wing">
            <div class="nexus-glass-card intel-card">
              <div class="card-hud-header">
                <Icon type="ios-list-box" />
                <span class="header-label">MISSION_INTEL</span>
              </div>
              <div class="hud-corners">
                <div class="corner tl"></div><div class="corner tr"></div>
                <div class="corner bl"></div><div class="corner br"></div>
              </div>
              <div v-html="contest.description" class="markdown-body briefing-desc"></div>
              <div class="hud-footer">INTEL_LEVEL_UNRESTRICTED</div>
            </div>

            <!-- Parameters Row -->
            <div class="parameters-grid">
              <div class="nexus-glass-card param-pod">
                <div class="pod-label">START_SEQUENCE</div>
                <div class="pod-value">{{ formatTime(contest.start_time) }}</div>
              </div>
              <div class="nexus-glass-card param-pod">
                <div class="pod-label">END_SEQUENCE</div>
                <div class="pod-value">{{ formatTime(contest.end_time) }}</div>
              </div>
              <div class="nexus-glass-card param-pod">
                <div class="pod-label">RULE_SET</div>
                <div class="pod-value">{{ contest.rule_type }}</div>
              </div>
              <div class="nexus-glass-card param-pod">
                <div class="pod-label">MISSION_AUTHOR</div>
                <div class="pod-value">{{ contest.created_by && contest.created_by.username }}</div>
              </div>
            </div>
          </div>

          <!-- Right Wing: Command Center -->
          <div class="command-wing">
            <div class="nexus-glass-card command-card">
              <div class="card-hud-header">
                <Icon type="ios-apps" />
                <span class="header-label">COMMAND_CENTER</span>
              </div>
              <div class="hud-corners">
                <div class="corner tl"></div><div class="corner tr"></div>
                <div class="corner bl"></div><div class="corner br"></div>
              </div>

              <!-- Stats Block -->
              <div class="command-stats">
                <div class="stat-pod">
                  <div class="stat-icon-box problems">
                    <Icon type="md-code-working" />
                  </div>
                  <div class="stat-info">
                    <div class="stat-num">{{ contestProblems.length }}</div>
                    <div class="stat-txt">Problems</div>
                  </div>
                </div>
                <div class="stat-pod">
                  <div class="stat-icon-box mode">
                    <Icon type="md-trophy" />
                  </div>
                  <div class="stat-info">
                    <div class="stat-num">{{ contest.rule_type }}</div>
                    <div class="stat-txt">Framework</div>
                  </div>
                </div>
              </div>

              <!-- Action Stack -->
              <div class="command-actions">
                <div v-if="passwordFormVisible && !contestStarted" class="ops-lock-box">
                  <div class="lock-header">
                    <Icon type="ios-lock" class="lock-vibe" />
                    <span>ENCRYPTED_ACCESS</span>
                  </div>
                  <Input v-model="contestPassword" type="password" placeholder="Protocol Key..." size="large"
                    @on-enter="checkPassword" class="nexus-input" />
                  <Button type="primary" size="large" @click="checkPassword" :loading="btnLoading" class="nexus-btn primary" block>
                    RECOVER ACCESS
                  </Button>
                </div>

                <div v-else class="ops-button-stack">
                  <Button v-if="!isContestEnded" type="primary" size="large" class="nexus-btn primary"
                    :disabled="contestStatus === CONTEST_STATUS.NOT_START" @click="enterContest" block>
                    <Icon type="ios-rocket" />
                    <span>{{ contestStatus === CONTEST_STATUS.NOT_START ? 'MISSION_LOCKED' : 'ENGAGE MISSION' }}</span>
                  </Button>

                  <Button v-if="isContestEnded" type="default" size="large" class="nexus-btn secondary"
                    @click="goToProblems" block>
                    <Icon type="ios-flask" />
                    <span>SIMULATION_MODE</span>
                    <span class="btn-stat-badge">{{ contestProblems.length }}</span>
                  </Button>

                  <Button type="default" size="large" class="nexus-btn secondary explorer" @click="goToRankings" block>
                    <Icon type="ios-podium" />
                    <span>GLOBAL_LEADERBOARD</span>
                  </Button>
                </div>
              </div>
              <div class="hud-footer">CMD_AUTH_OK_v1.2</div>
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
      this.changeDomTitle({
        title: data.title,
        description: `Join '${data.title}' on NexusCode. Rule Type: ${data.rule_type}. Compete against other developers and prove your coding prowess in this high-performance environment.`
      })
      
      // Start scramble effect
      this.scrambleTitle(data.title)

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
        // Re-scramble on new contest
        if (this.contest.title) {
          this.scrambleTitle(this.contest.title)
        }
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
    clearInterval(this.titleInterval)
    this.$store.commit(types.CLEAR_CONTEST)
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    scrambleTitle(finalTitle) {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+'
      let iteration = 0
      clearInterval(this.titleInterval)

      this.titleInterval = setInterval(() => {
        this.scrambledTitle = finalTitle
          .split('')
          .map((char, index) => {
            if (index < iteration) return finalTitle[index]
            return chars[Math.floor(Math.random() * chars.length)]
          })
          .join('')

        if (iteration >= finalTitle.length) {
          clearInterval(this.titleInterval)
        }
        iteration += 1 / 3
      }, 30)
    },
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
.nexus-briefing-stage {
  min-height: 100vh;
  padding: 100px 40px 60px;
  position: relative;
  background: #000;
  color: #fff;
  overflow-x: hidden;
  font-family: 'Inter', -apple-system, sans-serif;
}

// Background HUD Elements
.briefing-bg-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;

  .hex-grid-pattern {
    position: absolute;
    width: 100%;
    height: 100%;
    background-image: radial-gradient(circle at 1px 1px, rgba(255, 107, 53, 0.05) 1px, transparent 0);
    background-size: 30px 30px;
    mask-image: linear-gradient(to bottom, transparent, black 15%, black 85%, transparent);
  }

  .data-stream-glow {
    position: absolute;
    top: -10%;
    left: -10%;
    width: 120%;
    height: 120%;
    background: radial-gradient(circle at 50% 50%, rgba(255, 107, 53, 0.05) 0%, transparent 70%);
    filter: blur(80px);
    animation: pulse-aura 10s ease-in-out infinite alternate;
  }
}

@keyframes pulse-aura {
  0% { opacity: 0.3; transform: scale(1); }
  100% { opacity: 0.6; transform: scale(1.1); }
}

.briefing-content-wrapper {
  position: relative;
  z-index: 1;
  max-width: 1400px;
  margin: 0 auto;
}

// Mission Hero Header
.mission-header-stage {
  position: relative;
  margin-bottom: 40px;
  padding: 60px;
  border-radius: 24px;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 60px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);

  .mission-header-backdrop {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0.15;
    filter: blur(40px);
    z-index: 0;
  }

  .mission-header-content {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 60px;
    width: 100%;
  }
}

.mission-trophy-zone {
  position: relative;
  flex-shrink: 0;

  .hero-trophy {
    position: relative;
    z-index: 2;
    filter: drop-shadow(0 0 30px rgba(0, 255, 204, 0.4));
  }

  .trophy-pulse {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 140px;
    height: 140px;
    background: radial-gradient(circle, rgba(0, 255, 204, 0.1) 0%, transparent 70%);
    border-radius: 50%;
    animation: trophy-glow 4s ease-in-out infinite;
  }
}

@keyframes trophy-glow {
  0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.3; }
  50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.6; }
}

.mission-title-area {
  flex: 1;

  .mission-status-row {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 12px;
  }

  .mission-title {
    font-size: 56px;
    font-weight: 900;
    letter-spacing: -2px;
    line-height: 1;
    margin: 0 0 16px 0;
    background: linear-gradient(to right, #fff, rgba(255,255,255,0.5));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-transform: uppercase;
  }

  .mission-technical-metadata {
    display: flex;
    gap: 24px;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: rgba(255, 255, 255, 0.3);
    letter-spacing: 2px;
    text-transform: uppercase;

    .meta-tag {
      display: flex;
      align-items: center;
      gap: 6px;
      i { font-size: 14px; }
    }
  }
}

// Badges
.nexus-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: 1px solid rgba(255, 255, 255, 0.1);

  &.status-ongoing {
    background: rgba(255, 107, 53, 0.2);
    color: #ff6b35;
    border-color: rgba(255, 107, 53, 0.3);
    box-shadow: 0 0 15px rgba(255, 107, 53, 0.2);
  }
  &.status-not-started {
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
    border-color: rgba(16, 185, 129, 0.3);
  }
  &.status-ended {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.5);
  }
}

.timer-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'Space Mono', monospace;
  font-size: 14px;
  color: #00ffcc;
  text-shadow: 0 0 10px rgba(0, 255, 204, 0.5);
}

// Mission Grid
.mission-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;

  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
}

// Glass Card Component
.nexus-glass-card {
  background: rgba(255, 255, 255, 0.015);
  backdrop-filter: blur(25px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  position: relative;
  padding: 32px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);

  .card-hud-header {
    position: absolute;
    top: 12px;
    left: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    color: rgba(255, 255, 255, 0.2);
    letter-spacing: 1.5px;
    
    i { font-size: 14px; }
  }

  .hud-footer {
    position: absolute;
    bottom: 8px;
    right: 20px;
    font-family: 'Space Mono', monospace;
    font-size: 9px;
    color: rgba(255, 255, 255, 0.1);
  }
}

// HUD Corners
.hud-corners {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;

  .corner {
    position: absolute;
    width: 10px;
    height: 10px;
    border: 2px solid rgba(255, 107, 53, 0.3);
    
    &.tl { top: -1px; left: -1px; border-right: none; border-bottom: none; }
    &.tr { top: -1px; right: -1px; border-left: none; border-bottom: none; }
    &.bl { bottom: -1px; left: -1px; border-right: none; border-top: none; }
    &.br { bottom: -1px; right: -1px; border-left: none; border-top: none; }
  }
}

// Intel Wing
.intel-wing {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.briefing-desc {
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  line-height: 1.8;
  margin-top: 20px;
}

.parameters-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;

  .param-pod {
    padding: 20px;
    
    .pod-label {
      font-family: 'Space Mono', monospace;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.3);
      margin-bottom: 8px;
    }
    
    .pod-value {
      font-size: 16px;
      font-weight: 700;
      color: #fff;
    }
  }
}

// Command Wing
.command-wing {
  .command-card {
    height: 100%;
    display: flex;
    flex-direction: column;
    padding-top: 48px;
  }
}

.command-stats {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 40px;

  .stat-pod {
    display: flex;
    align-items: center;
    gap: 16px;
    background: rgba(255, 255, 255, 0.03);
    padding: 16px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.05);

    .stat-icon-box {
      width: 44px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      font-size: 24px;
      
      &.problems { background: rgba(0, 255, 204, 0.1); color: #00ffcc; }
      &.mode { background: rgba(255, 107, 53, 0.1); color: #ff6b35; }
    }

    .stat-num { font-size: 24px; font-weight: 800; line-height: 1; }
    .stat-txt { font-size: 11px; color: rgba(255, 255, 255, 0.4); text-transform: uppercase; margin-top: 2px; }
  }
}

.ops-button-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

// Buttons
.nexus-btn {
  height: 52px;
  border-radius: 8px;
  font-weight: 800;
  font-size: 14px;
  letter-spacing: 1px;
  text-transform: uppercase;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  &.primary {
    background: linear-gradient(135deg, #ff6b35, #ff4500);
    border: none;
    color: #fff;
    box-shadow: 0 10px 20px rgba(255, 107, 53, 0.2);

    &:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 15px 30px rgba(255, 107, 53, 0.4);
      filter: brightness(1.2);
    }
  }

  &.secondary {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.8);

    &:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.2);
      color: #fff;
    }
    
    &.explorer { border-color: rgba(0, 255, 204, 0.3); color: #00ffcc; }
  }

  .btn-stat-badge {
    margin-left: auto;
    background: rgba(255, 107, 53, 0.2);
    color: #ff6b35;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 10px;
  }
}

.ops-lock-box {
  background: rgba(255, 107, 53, 0.05);
  border: 1px solid rgba(255, 107, 53, 0.2);
  padding: 20px;
  border-radius: 12px;
  
  .lock-header {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    color: #ff6b35;
    margin-bottom: 20px;
    
    .lock-vibe { font-size: 24px; }
  }
}

.nexus-input {
  /deep/ .ivu-input {
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #fff;
    height: 44px;
    margin-bottom: 12px;
    
    &:focus { border-color: #ff6b35; box-shadow: 0 0 10px rgba(255, 107, 53, 0.2); }
  }
}

// Markdown Customization
.markdown-body {
  /deep/ h1, /deep/ h2, /deep/ h3 { color: #fff; margin-top: 32px; letter-spacing: -0.5px; }
  /deep/ p { margin-bottom: 20px; opacity: 0.8; }
  /deep/ code { background: rgba(255, 107, 53, 0.1); color: #ff6b35; padding: 2px 6px; border-radius: 4px; }
  /deep/ pre { background: rgba(0, 0, 0, 0.5); border: 1px solid rgba(255, 255, 255, 0.1); padding: 16px; border-radius: 8px; }
}
</style>
