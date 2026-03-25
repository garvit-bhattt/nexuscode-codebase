<template>
  <div class="contest-lobby-premium">
    <!-- Pro Hero Header -->
    <div class="pro-hero-header" v-if="contest && contestStatus">
      <div class="pro-hero-meta">
        <div class="pro-status-pill" :class="contestStatusInfo.color">
          <span class="pro-pulse-dot"></span>
          <span>{{ contestStatusInfo.name }}</span>
        </div>
        <div v-if="countdown !== 'Ended'" class="pro-timer-pill">
          <Icon type="ios-time-outline" />
          <span class="monospace">{{ countdown }}</span>
        </div>
        <div class="pro-timeline-pill">
          <Icon type="ios-calendar-outline" />
          <span>{{ contest.start_time | localtime('YYYY-MM-DD HH:mm') }} — {{ contest.end_time | localtime('YYYY-MM-DD HH:mm') }}</span>
        </div>
      </div>
      <h1 class="pro-main-title">{{ contest.title }}</h1>
    </div>

    <!-- Main Layout Grid -->
    <div class="pro-layout-grid">
      <!-- Problem Matrix Area -->
      <div class="pro-content-main">
        <div class="pro-glass-sheet matrix-sheet">
          <table class="pro-matrix-table">
            <thead>
              <tr>
                <th class="col-status">STATUS</th>
                <th class="col-problem">CHALLENGE</th>
                <th class="col-difficulty">LEVEL</th>
                <th class="col-score">SCORE</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="problem in problems" :key="problem.id" class="pro-matrix-row" @click="goProblem(problem._id)">
                <!-- STATUS Column -->
                <td class="col-status">
                  <div class="status-indicator-box">
                    <div v-if="problem.my_status === 0" class="status-icon success">
                      <Icon type="md-checkmark" />
                    </div>
                    <div
                      v-else-if="problem.my_status !== null && problem.my_status !== undefined && problem.my_status !== -10"
                      class="status-icon error">
                      <Icon type="md-close" />
                    </div>
                    <div v-else class="status-icon unvisited">
                      <div class="dot"></div>
                    </div>
                  </div>
                </td>

                <!-- PROBLEM NAME Column -->
                <td class="col-problem">
                  <div class="problem-name-cell">
                    <span class="problem-title">{{ problem.title }}</span>
                  </div>
                </td>

                <!-- DIFFICULTY Column -->
                <td class="col-difficulty">
                  <span class="pro-level-tag" :class="getDifficultyClass(problem)">
                    {{ getDifficulty(problem) }}
                  </span>
                </td>

                <!-- SCORE Column -->
                <td class="col-score">
                  <span v-if="!isACM" class="score-value">{{ problem.my_score || 0 }} <span class="divider">/</span> {{ problem.total_score || 100 }}</span>
                  <span v-else class="score-value">—</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div v-if="problems.length === 0" class="pro-empty-state">
            <Icon type="ios-search" size="40" />
            <p>Scanning for active challenges...</p>
          </div>
        </div>
      </div>

      <!-- Stats Command Center (Sidebar) -->
      <div class="pro-content-side">
        <!-- Rank Card -->
        <div class="pro-glass-sheet stat-sheet">
          <div class="stat-header">
            <span class="stat-label">Contest Rank</span>
            <button class="pro-refresh-circle" @click="refreshRank" :disabled="isRefreshingRank">
              <Icon type="md-refresh" :class="{ 'spinning': isRefreshingRank }" />
            </button>
          </div>

          <div v-if="rankError" class="stat-error">
            <Icon type="md-alert" />
            <span>{{ rankError }}</span>
          </div>

          <div v-else-if="userRank && userRank.rank !== null && userRank.rank !== undefined" class="stat-main">
            <div class="stat-value-hero">
              <span class="unit">#</span>{{ userRank.rank }}
            </div>
            <div class="stat-footer">
              <span v-if="userRank.total">out of {{ userRank.total }} users</span>
              <span v-else>Active Participant</span>
            </div>
          </div>

          <div v-else class="stat-empty">
            <div class="stat-value-hero opacity-30">--</div>
            <div class="stat-footer">Awaiting Participation</div>
          </div>
        </div>

        <!-- Metric Sheet -->
        <div class="pro-glass-sheet stat-sheet">
          <div class="stat-header">
            <span class="stat-label">Performance Metrics</span>
          </div>
          
          <div class="metric-row">
            <div class="metric-item">
              <span class="m-label">TOTAL SCORE</span>
              <span class="m-value">{{ (userOverview && userOverview.total_score) || 0 }}</span>
            </div>
            <div class="metric-divider"></div>
            <div class="metric-item">
              <span class="m-label">ATTEMPTS</span>
              <span class="m-value">{{ attemptedCount }} / {{ problems.length }}</span>
            </div>
          </div>
        </div>

        <!-- Sovereign Security Card -->
        <div v-if="contest.requires_sovereign" class="pro-glass-sheet stat-sheet sovereign-status-card" :class="{ 'secure': isSovereignClient && isHandshakeVerified, 'unauthorized': !isSovereignClient }">
          <div class="stat-header">
            <span class="stat-label">Nexus-Sovereign Security</span>
            <div class="secure-pulse" v-if="isSovereignClient && isHandshakeVerified"></div>
          </div>
          
          <div class="sovereign-status-main">
            <div class="status-brand">
              <Icon type="md-shield" />
              <span>{{ isSovereignClient ? (isHandshakeVerified ? 'SECURE' : 'PENDING') : 'UNAUTHORIZED' }}</span>
            </div>
            <p v-if="!isSovereignClient" class="status-hint">High-security client required for participation.</p>
            <p v-else-if="!isHandshakeVerified" class="status-hint">Handshake processing... Please wait.</p>
            <p v-else class="status-hint">OS Lockdown & Anti-VM Active.</p>
          </div>

          <div v-if="!isSovereignClient" class="sovereign-actions">
            <!-- Handshake Token Generation -->
            <div v-if="!sessionToken" class="token-init">
               <button @click="generateSovereignToken" :loading="isGeneratingToken" class="sovereign-token-btn">
                <Icon type="md-key" />
                Generate Session Token
              </button>
            </div>
            <div v-else class="token-display">
              <label>YOUR SESSION TOKEN</label>
              <div class="token-box" title="Click to copy" @click="copyToken">
                <code>{{ sessionToken }}</code>
              </div>
              <p class="token-warning">Enter this into the Sentinel App to begin.</p>
            </div>

            <div class="action-divider"><span>OR</span></div>

            <a href="/download/sovereign" class="sovereign-download-link">
              <Icon type="md-download" />
              Download Sentinel Client
            </a>
          </div>
        </div>

        <!-- Terminal Actions -->
        <div class="pro-action-stack">
          <button v-if="!isFinished && contestStatus === CONTEST_STATUS.UNDERWAY" 
            class="pro-btn primary-pro"
            @click="confirmSubmitContest" :disabled="isSubmitting">
            <Icon v-if="isSubmitting" type="ios-loading" class="spinning" />
            <Icon v-else type="md-send" />
            <span>{{ isSubmitting ? 'PROCESSING...' : 'SUBMIT CONTEST' }}</span>
          </button>

          <button v-if="contestStatus === CONTEST_STATUS.ENDED" 
            class="pro-btn secondary-pro"
            @click="exitPracticeMode">
            <Icon type="md-exit" />
            <span>EXIT PRACTICE MODE</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Finished State Overlay -->
    <div v-if="isFinished || (isAuthenticated && loadingOverview)" class="finished-state-overlay">
      <div v-if="loadingOverview" class="loading-spinner-content">
        <Icon type="ios-loading" size="48" class="spinning" />
        <p>REFINING DATA...</p>
      </div>
      <div v-else class="finished-content">
        <div class="check-circle">
          <Icon type="md-checkmark-circle" />
        </div>
        <h2>CONTEST COMPLETED</h2>
        <p>Your performance has been transmitted. Final standings will be validated and displayed in the leaderboard once the synchronization window closes.</p>
        
        <div class="finished-stats">
          <div class="f-stat">
            <span class="f-label">SCORE</span>
            <span class="f-value">{{ (userOverview && userOverview.total_score) || 0 }}</span>
          </div>
          <div class="f-stat">
            <span class="f-label">SOLVED</span>
            <span class="f-value">{{ acCount }} / {{ problems.length }}</span>
          </div>
        </div>

        <p class="practice-hint">Practice access will be granted shortly.</p>
        
        <div class="exit-actions">
          <button class="pro-btn primary-pro" style="max-width: 300px; margin: 0 auto;" @click="goContestList">
            <Icon type="md-list" />
            <span>RETURN TO ARCHIVE</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from "@oj/api";
import { mapState, mapGetters } from "vuex";
import moment from "moment";
import { types } from "@/store";
import { CONTEST_STATUS_REVERSE, CONTEST_STATUS } from "@/utils/constants";

export default {
  name: "ContestLobby",
  data() {
    return {
      contestID: '',
      problems: [],
      userRank: {},
      rankTimer: null,
      isSubmitting: false,
      loadingOverview: false,
      rankError: null,
      isRefreshingRank: false,
      CONTEST_STATUS: CONTEST_STATUS,
      sessionToken: null,
      isGeneratingToken: false
    };
  },
  computed: {
    ...mapState({
      contest: (state) => state.contest.contest,
      now: (state) => state.contest.now,
      userOverview: (state) => state.contest.userOverview,
    }),
    ...mapGetters(['isAuthenticated', 'contestStatus']),
    isACM() {
      return this.contest && this.contest.rule_type === "ACM";
    },
    contestStatusInfo() {
      return CONTEST_STATUS_REVERSE[this.contestStatus] || { name: 'Unknown', color: 'gray' };
    },

    solvedCount() {
      return (this.userOverview && this.userOverview.ac_number) || 0;
    },

    solvedPercentage() {
      if (!this.problems.length) return 0;
      return (this.solvedCount / this.problems.length) * 100;
    },

    attemptedCount() {
      // Count problems where user has made at least one attempt
      return this.problems.filter(p =>
        p.my_status !== null && p.my_status !== undefined && p.my_status !== -10
      ).length;
    },

    totalParticipants() {
      return (this.userRank && this.userRank.total) || 0;
    },

    acCount() {
      if (!this.userOverview || !this.userOverview.problem_stats) return 0;
      return this.userOverview.problem_stats.filter(ps => ps.best_result === 0).length;
    },
    isFinished() {
      // Priority 1: Check if userOverview is already finished
      if (this.userOverview && this.userOverview.finished_at) return true;
      // Priority 2: If we are not authenticated or loading, we can't assume finished
      return false;
    },
    totalPossibleScore() {
      if (!this.problems || this.problems.length === 0) return 0;
      return this.problems.reduce((prev, curr) => prev + (curr.total_score || 100), 0);
    },
    isSovereignClient() {
      return !!(window.__NEXUS_SOVEREIGN__ || (window.process && window.process.type === 'renderer'))
    },
    isHandshakeVerified() {
      const attempt = this.$store.getters.contestAttempt(this.contestID)
      return attempt && attempt.sovereign_verified
    },
    countdown() {
      if (!this.contest || !this.now) return '00:00:00';

      let targetTime = moment(this.contest.end_time);
      if (this.contestStatus === CONTEST_STATUS.NOT_START) {
        targetTime = moment(this.contest.start_time);
      }

      const duration = moment.duration(targetTime.diff(this.now));
      if (duration.asSeconds() <= 0) {
        // This block is for when the countdown reaches zero or less.
        // The original instruction snippet seems to be a misplaced part of a contestStatus getter.
        // We will keep the existing logic for auto-submission and returning 'Ended'.
        if (this.contestStatus === CONTEST_STATUS.UNDERWAY) {
          this.autoSubmitContest();
        }
        return 'Ended';
      }

      const hours = Math.floor(duration.asHours());
      const mins = duration.minutes();
      const secs = duration.seconds();
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  },
  mounted() {
    this.contestID = this.$route.params.contestID;
    this.init();
    this.startRankPolling();
    window.addEventListener('focus', this.init);
    window.addEventListener('beforeunload', this.handleBeforeUnload);

    // Prime the page for beforeunload by capturing any interaction
    const prime = () => { };
    window.addEventListener('click', prime, { once: true });
    window.addEventListener('keydown', prime, { once: true });
  },
  activated() {
    // Refresh data when component is kept-alive and re-activated
    this.contestID = this.$route.params.contestID;
    this.init();
    window.addEventListener('beforeunload', this.handleBeforeUnload);
  },
  beforeRouteLeave(to, from, next) {
    // Only warn if navigation is NOT to an internal contest page
    const internalRoutes = ['contest-problem-details', 'contest-rank'];
    if (this.contestStatus === CONTEST_STATUS.UNDERWAY && !this.isFinished && !internalRoutes.includes(to.name)) {
      this.$Modal.confirm({
        title: 'Exit Contest?',
        content: '<p><strong>Warning:</strong> The contest is still active. If you leave now, your attempt will be <strong>automatically submitted and flagged</strong> for admin review. You will not be able to re-enter.</p>',
        okText: 'Stay',
        cancelText: 'Leave Anyway',
        onOk: () => {
          // User clicked Stay - cancel navigation
          next(false);
        },
        onCancel: () => {
          // User clicked Leave Anyway - auto-submit with flag
          this.submitContest(true, true, 'User chose to leave contest lobby');
          this.$warning('Contest submitted and flagged for review.');
          next();
        }
      });
    } else {
      next();
    }
  },
  deactivated() {
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
  },
  beforeDestroy() {
    this.stopRankPolling();
    window.removeEventListener('focus', this.init);
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
  },
  methods: {
    init() {
      // Ensure contestID is available
      this.contestID = this.$route.params.contestID;
      if (!this.contestID) return;

      this.getProblems();
      if (this.isAuthenticated) {
        this.getOverview();
        this.getRank();
      }
    },
    getProblems() {
      api.getContestProblemList(this.contestID).then((res) => {
        this.problems = res.data.data;
      }).catch(() => { });
    },
    getOverview() {
      this.loadingOverview = true;
      this.$store.dispatch('getContestUserOverview', this.contestID).then(() => {
        this.loadingOverview = false;
      }).catch(() => {
        this.loadingOverview = false;
      });
    },
    getRank() {
      if (!this.isAuthenticated) {
        return;
      }

      this.rankError = null;

      api.getContestRank({
        contest_id: this.contestID,
        offset: 0,
        limit: 1,
        rule: (this.contest.rule_type || "ACM").toLowerCase()
      }).then(res => {
        const user = this.$store.getters.user;

        if (user && user.username) {
          api.getContestRank({
            contest_id: this.contestID,
            search: user.username,
            rule: (this.contest.rule_type || "ACM").toLowerCase()
          }).then(rankRes => {
            if (rankRes.data.data.results && rankRes.data.data.results.length > 0) {
              this.userRank = rankRes.data.data.results[0];
              this.userRank.total = res.data.data.total;
            } else {
              // User not found in rankings yet
              this.userRank = {
                rank: null,
                total: res.data.data.total,
                user: user
              };
            }
            this.isRefreshingRank = false;
          }).catch(() => {
            this.rankError = 'Failed to load rank';
            this.isRefreshingRank = false;
          });
        } else {
          this.isRefreshingRank = false;
        }
      }).catch(() => {
        this.rankError = 'Failed to load rankings';
        this.isRefreshingRank = false;
      });
    },

    refreshRank() {
      this.isRefreshingRank = true;
      this.getRank();
    },

    handleBeforeUnload(e) {
      if (this.contestStatus === CONTEST_STATUS.UNDERWAY && !this.isFinished) {
        const message = 'Contest is in progress. Are you sure you want to leave without submitting? You may be locked out.';
        e.returnValue = message;
        return message;
      }
    },

    confirmSubmitContest() {
      this.$Modal.confirm({
        title: 'Submit Contest',
        content: '<p>Are you sure you want to finalize your contest submission? Once submitted, you will <strong>not be able to make any further changes</strong> or re-enter the contest until it ends.</p>',
        okText: 'Confirm Submission',
        cancelText: 'Cancel',
        onOk: () => {
          this.submitContest();
        }
      });
    },

    autoSubmitContest() {
      if (this.contestStatus === CONTEST_STATUS.UNDERWAY && !this.isFinished && !this.isSubmitting) {
        this.submitContest(true);
      }
    },

    submitContest(isAuto = false, flagged = false, flaggedReason = null) {
      if (!this.userOverview || !this.userOverview.id) {
        this.$error('Active contest session not found');
        return;
      }

      this.isSubmitting = true;
      const payload = flagged ? { flagged: true, flagged_reason: flaggedReason } : {};
      api.contestStop(this.userOverview.id, payload).then(res => {
        this.isSubmitting = false;
        this.userOverview.finished_at = res.data.data.finished_at;
        if (!isAuto) {
          this.$success('Contest submitted successfully');
        } else if (!flagged) {
          this.$Notice.warning({
            title: 'Contest Ended',
            desc: 'Your contest has been automatically submitted as the time has run out.'
          });
        }
        this.init(); // Refresh everything
      }).catch(err => {
        this.isSubmitting = false;
        console.error('Submit contest error:', err);
        this.$error('Failed to submit contest. Please try again.');
      });
    },

    startRankPolling() {
      // Clear existing timer if any
      if (this.rankTimer) {
        clearInterval(this.rankTimer);
      }

      // Poll every 30 seconds
      this.rankTimer = setInterval(() => {
        this.getRank();
      }, 30000);
    },

    stopRankPolling() {
      if (this.rankTimer) {
        clearInterval(this.rankTimer);
        this.rankTimer = null;
      }
    },
    exitPracticeMode() {
      this.$store.commit(types.CONTEST_RESET_LOCK, { contestID: this.contestID });
      this.$Message.success("Exiting practice mode...");
      this.$router.push({ name: "contest-list" });
    },
    goContestList() {
      this.$store.commit(types.CONTEST_RESET_LOCK, { contestID: this.contestID });
      this.$router.push({ name: "contest-list" });
    },
    goProblem(problemID) {
      if (this.contestStatus === CONTEST_STATUS.ENDED) {
        localStorage.setItem(`practice_mode_${this.contestID}`, 'true')
      }
      this.$router.push({
        name: "contest-problem-details",
        params: {
          contestID: this.contestID,
          problemID: problemID,
        },
      });
    },
    getACRate(problem) {
      if (!problem.submission_number) return "0.0";
      return ((problem.accepted_number / problem.submission_number) * 100).toFixed(1);
    },
    getDifficulty(problem) {
      if (problem.difficulty) return problem.difficulty;
      const id = parseInt(problem._id);
      if (id % 3 === 0) return "Hard";
      if (id % 2 === 0) return "Medium";
      return "Easy";
    },
    getDifficultyClass(problem) {
      const diff = this.getDifficulty(problem).toLowerCase();
      return `diff-${diff}`;
    },
    getRankPercentile() {
      if (this.userRank && this.userRank.rank && this.userRank.total) {
        const p = (this.userRank.rank / this.userRank.total) * 100;
        return (100 - p).toFixed(1);
      }
      return 0;
    },
    generateSovereignToken () {
      this.isGeneratingToken = true
      // Generate a temporary web fingerprint for the handshake
      const fingerprint = 'WEB_JS_' + Math.random().toString(36).substring(2, 10).toUpperCase()
      api.sovereignHandshake({ 
        contest_id: this.contestID,
        fingerprint: fingerprint
      }).then(res => {
        // Correctly access the token from the standard response structure
        this.sessionToken = res.data.data.token
        this.isGeneratingToken = false
        this.$success('Session token generated successfully')
      }).catch(err => {
        this.isGeneratingToken = false
        // Error message handling
        const errorMsg = err.data && err.data.data ? err.data.data : 'Failed to generate token'
        this.$error(errorMsg)
      })
    },
    copyToken () {
      this.$copy(this.sessionToken)
      this.$success('Token copied to clipboard')
    }
  },
};
</script>
<style scoped lang="less">
.contest-lobby-premium {
  min-height: 100vh;
  color: #fff;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  position: relative;
  padding: 0 40px 40px;
}

// Pro Hero Header (Matches ContestDetail)
.pro-hero-header {
  margin-bottom: 60px;
  animation: fadeInDown 0.8s cubic-bezier(0.16, 1, 0.3, 1);

  .pro-hero-meta {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }

  .pro-main-title {
    font-size: 56px;
    font-weight: 800;
    letter-spacing: -2px;
    line-height: 1.1;
    background: linear-gradient(to bottom, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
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
  &.success, &.green {
    background: rgba(16, 185, 129, 0.1);
    color: #10b981;
    border-color: rgba(16, 185, 129, 0.2);
  }
  &.warning, &.yellow {
    background: rgba(255, 184, 0, 0.1);
    color: #ffb800;
    border-color: rgba(255, 184, 0, 0.2);
  }
  &.error, &.red {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.2);
  }
  
  .pro-pulse-dot {
    width: 8px;
    height: 8px;
    background: currentColor;
    border-radius: 50%;
    animation: pro-pulse 2s infinite;
  }
}

.pro-timer-pill, .pro-timeline-pill {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  
  .monospace {
    font-family: 'JetBrains Mono', monospace;
    letter-spacing: 0.5px;
  }
}

// Layout Grid
.pro-layout-grid {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 40px;
  align-items: start;

  @media (max-width: 1100px) {
    grid-template-columns: 1fr;
  }
}

.pro-content-main, .pro-content-side {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

// Glass Sheet
.pro-glass-sheet {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(40px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.12);
  }
}

// Matrix Table
.pro-matrix-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;

  thead th {
    padding: 16px 20px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.3);
    text-transform: uppercase;
    letter-spacing: 1.5px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }

  .pro-matrix-row {
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
      background: rgba(255, 255, 255, 0.03);
      
      .problem-title {
        color: #ff6b35;
        transform: translateX(4px);
      }
    }

    td {
      padding: 24px 20px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
    }
  }
}

// Status Icons
.status-indicator-box {
  .status-icon {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;

    &.success {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }
    &.error {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }
    &.unvisited {
      .dot {
        width: 6px;
        height: 6px;
        background: rgba(255, 255, 255, 0.15);
        border-radius: 50%;
      }
    }
  }
}

// Problem Cell
.problem-name-cell {
  display: flex;
  align-items: center;
  gap: 16px;

  .problem-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.05);
    padding: 4px 10px;
    border-radius: 6px;
    min-width: 40px;
    text-align: center;
  }

  .problem-title {
    font-size: 18px;
    font-weight: 600;
    color: #fff;
    transition: all 0.3s ease;
    display: inline-block;
  }
}

// Level Tags
.pro-level-tag {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.05);
  padding: 4px 12px;
  border-radius: 20px;

  &.diff-easy { color: #10b981; background: rgba(16, 185, 129, 0.1); }
  &.diff-medium { color: #f59e0b; background: rgba(245, 158, 11, 0.1); }
  &.diff-hard { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
}

.score-value {
  font-family: 'JetBrains Mono', monospace;
  font-size: 16px;
  font-weight: 600;
  color: #fff;

  .divider { color: rgba(255, 255, 255, 0.15); }
}

// Sidebar Stat Cards
.stat-sheet {
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  .stat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    .stat-label {
      font-size: 12px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.3);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
  }

  .stat-value-hero {
    font-size: 52px;
    font-weight: 800;
    letter-spacing: -2px;
    line-height: 1;
    margin: 8px 0;

    .unit {
      font-size: 24px;
      color: rgba(255, 255, 255, 0.2);
      margin-right: 4px;
      vertical-align: super;
    }
  }

  .stat-footer {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 500;
  }
}

.pro-refresh-circle {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.05);
  border: none;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover { background: rgba(255, 255, 255, 0.1); }
  &:active { transform: scale(0.9); }
}

// Metrics
.metric-row {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 10px;

  .metric-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;

    .m-label {
      font-size: 10px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.2);
      text-transform: uppercase;
    }

    .m-value {
      font-size: 24px;
      font-weight: 700;
      color: #fff;
    }
  }

  .metric-divider {
    width: 1px;
    height: 30px;
    background: rgba(255, 255, 255, 0.05);
  }
}

// Action Bar
.pro-action-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: auto;
}

.pro-btn {
  height: 60px;
  border-radius: 18px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  cursor: pointer;

  &.primary-pro {
    background: #fff;
    color: #000;
    border: none;
    
    &:hover:not(:disabled) {
      transform: scale(1.02);
      background: #10b981;
      color: #fff;
      box-shadow: 0 10px 30px rgba(16, 185, 129, 0.3);
    }

    &:disabled {
      background: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.2);
      cursor: not-allowed;
    }
  }

  &.secondary-pro {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #fff;

    &:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.2);
    }
  }
}

// Animations
@keyframes pro-pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.5); opacity: 0.5; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes fadeInDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.spinning { animation: spin 1s linear infinite; }
@keyframes spin { 100% { transform: rotate(360deg); } }

// Overlay for Finished State
.finished-state-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(20px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px;

  .finished-content {
    max-width: 500px;
    animation: zoomIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);

    .check-circle {
      width: 80px;
      height: 80px;
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 32px;
      font-size: 40px;
      border: 1px solid rgba(16, 185, 129, 0.2);
    }

    h2 { font-size: 32px; margin-bottom: 16px; font-weight: 700; }
    p { font-size: 16px; color: rgba(255, 255, 255, 0.6); line-height: 1.6; margin-bottom: 40px; }
  }
}

.finished-stats {
  display: flex;
  gap: 24px;
  background: rgba(255, 255, 255, 0.05);
  padding: 32px;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 40px;

  .f-stat {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;

    .f-label { font-size: 12px; font-weight: 700; color: rgba(255, 255, 255, 0.3); text-transform: uppercase; }
    .f-value { font-size: 32px; font-weight: 800; color: #fff; }
  }
}

@keyframes zoomIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes lockdown-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.01); }
}

.sovereign-status-card {
  border-left: 4px solid #ff3e3e;
  
  &.secure {
    border-left-color: #00ff88;
    background: rgba(0, 255, 136, 0.03);
  }
  
  &.unauthorized {
    background: rgba(255, 62, 62, 0.03);
  }

  .status-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.5px;
    margin-bottom: 8px;
    color: #fff;

    i {
      color: #ff3e3e;
    }
  }

  &.secure .status-brand i {
    color: #00ff88;
  }

  .status-hint {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
    margin-bottom: 20px;
    line-height: 1.4;
  }

  .secure-pulse {
    width: 10px;
    height: 10px;
    background: #00ff88;
    border-radius: 50%;
    box-shadow: 0 0 10px #00ff88;
    animation: pro-pulse 2s infinite;
  }

  .sovereign-download-link {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 12px;
    background: rgba(255, 62, 62, 0.1);
    border: 1px solid rgba(255, 62, 62, 0.3);
    border-radius: 12px;
    color: #ff3e3e;
    font-weight: 700;
    font-size: 14px;
    transition: all 0.3s ease;

    &:hover {
      background: rgba(255, 62, 62, 0.2);
    }
  }

  .sovereign-token-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 14px;
    background: #fff;
    border: none;
    border-radius: 12px;
    color: #000;
    font-weight: 800;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-bottom: 8px;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(255, 255, 255, 0.2);
    }
  }

  .token-display {
    label {
      display: block;
      font-size: 10px;
      font-weight: 900;
      color: rgba(255, 255, 255, 0.4);
      margin-bottom: 8px;
      text-transform: uppercase;
    }
    .token-box {
      background: rgba(0, 0, 0, 0.3);
      padding: 15px;
      border-radius: 10px;
      border: 1px dashed rgba(255, 255, 255, 0.2);
      font-family: 'JetBrains Mono', monospace;
      font-size: 16px;
      color: #00ff88;
      cursor: pointer;
      text-align: center;
      transition: all 0.2s ease;

      &:hover {
        background: rgba(0, 255, 136, 0.05);
        border-color: #00ff88;
      }
    }
    .token-warning {
      font-size: 11px;
      margin-top: 10px;
      color: rgba(255, 255, 255, 0.3);
      font-style: italic;
    }
  }

  .action-divider {
    display: flex;
    align-items: center;
    margin: 15px 0;
    color: rgba(255, 255, 255, 0.1);
    font-size: 10px;
    font-weight: 900;

    &::before, &::after {
      content: "";
      flex: 1;
      height: 1px;
      background: rgba(255, 255, 255, 0.05);
    }
    span { padding: 0 10px; }
  }
}
</style>
