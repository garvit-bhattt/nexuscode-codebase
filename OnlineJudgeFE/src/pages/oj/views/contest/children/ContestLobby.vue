<template>
  <div class="contest-lobby-premium">
    <!-- Header with Contest Name and Timer -->
    <div class="lobby-header-compact" v-if="contest && contestStatus">
      <div class="header-left">
        <h1 class="contest-title">{{ contest.title }}</h1>
        <div class="contest-sub-meta">
          <span class="meta-tag">{{ contest.contest_type }} Rule</span>
          <span class="status-indicator" :class="contestStatusInfo.color">
            <span class="pulse-dot"></span>
            {{ contestStatusInfo.name }}
          </span>
        </div>
      </div>

      <div class="header-right">
        <div class="timer-card">
          <span class="timer-label">TIME REMAINING</span>
          <span class="timer-value">{{ countdown }}</span>
        </div>
      </div>
    </div>

    <!-- Main Layout: Table + Sidebar -->
    <div class="lobby-content-wrapper">
      <!-- Main Table Area -->
      <div class="table-section">
        <table class="problems-table">
          <thead>
            <tr>
              <th class="col-status">STATUS</th>
              <th class="col-problem">PROBLEM NAME</th>
              <th class="col-difficulty">E/M/H</th>
              <th class="col-score">SCORE</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="problem in problems" :key="problem.id" class="problem-row" @click="goProblem(problem._id)">
              <!-- STATUS Column -->
              <td class="col-status">
                <div class="status-indicator-cell">
                  <div v-if="problem.my_status === 0" class="status-icon success">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
                      stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <div
                    v-else-if="problem.my_status !== null && problem.my_status !== undefined && problem.my_status !== -10"
                    class="status-icon error">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
                      stroke-linecap="round" stroke-linejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </div>
                  <div v-else class="status-icon unvisited">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
                      stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                      <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>
                  </div>
                </div>
              </td>

              <!-- PROBLEM NAME Column -->
              <td class="col-problem">
                <div class="problem-name-cell">
                  <span class="problem-id">#{{ problem._id }}</span>
                  <span class="problem-title">{{ problem.title }}</span>
                </div>
              </td>

              <!-- DIFFICULTY Column -->
              <td class="col-difficulty">
                <span class="difficulty-badge" :class="getDifficultyClass(problem)">
                  {{ getDifficulty(problem) }}
                </span>
              </td>

              <!-- SCORE Column -->
              <td class="col-score">
                <span v-if="!isACM" class="score-value">{{ problem.my_score || 0 }} / {{ problem.total_score || 100
                  }}</span>
                <span v-else class="score-value">-</span>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-if="problems.length === 0" class="empty-state">
          <Icon type="md-folder-open" size="48" />
          <p>Scanning for challenges...</p>
        </div>


      </div>

      <!-- Right Sidebar -->
      <div class="stats-sidebar">
        <!-- Rank Card -->
        <div class="stat-card rank-card">
          <div class="rank-header">
            <span class="stat-label">RANK</span>
            <button class="refresh-btn" @click="refreshRank" :disabled="isRefreshingRank"
              :class="{ 'spinning': isRefreshingRank }" title="Refresh rank">
              <Icon type="ios-refresh" :size="18" />
            </button>
          </div>

          <div v-if="rankError" class="rank-error">
            <Icon type="ios-warning" />
            <span>{{ rankError }}</span>
          </div>

          <div v-else-if="userRank && userRank.rank !== null && userRank.rank !== undefined">
            <div class="stat-value-large">
              <span class="hash">#</span>{{ userRank.rank }}
            </div>
            <div class="stat-subtitle">
              <span v-if="userRank.total">out of {{ userRank.total }} participants</span>
              <span v-else>Participant</span>
            </div>
          </div>

          <div v-else class="unranked-state">
            <div class="stat-value-large">--</div>
            <div class="stat-subtitle">Not ranked yet</div>
            <div class="hint-text">Solve problems to get ranked</div>
          </div>
        </div>

        <!-- Total Score Card -->
        <div class="stat-card score-card">
          <span class="stat-label">TOTAL SCORE</span>
          <div class="stat-value-large">
            {{ (userOverview && userOverview.total_score) || 0 }}
          </div>
          <div class="stat-subtitle">
            USER SCORE / {{ totalPossibleScore }}
          </div>
        </div>

        <!-- Problems Attempted Card -->
        <div class="stat-card attempts-card">
          <span class="stat-label">TOTAL PROBLEMS ATTEMPTED</span>
          <div class="stat-value-large">
            {{ attemptedCount }}
          </div>
          <div class="stat-subtitle">
            USER ATTEMPTS / {{ problems.length || 0 }}
          </div>
        </div>

        <!-- Submit Contest Button -->
        <button v-if="!isFinished && contestStatus === CONTEST_STATUS.UNDERWAY" class="submit-contest-btn"
          @click="confirmSubmitContest" :disabled="isSubmitting">
          <Icon v-if="isSubmitting" type="ios-loading" size="18" class="spinning" />
          <Icon v-else type="md-send" size="18" />
          {{ isSubmitting ? 'SUBMITTING...' : 'SUBMIT CONTEST' }}
        </button>

        <!-- Exit Practice Mode Button -->
        <button v-if="contestStatus === CONTEST_STATUS.ENDED" class="submit-contest-btn exit-practice-btn"
          @click="exitPracticeMode">
          <Icon type="md-exit" size="18" />
          EXIT PRACTICE MODE
        </button>
      </div>
    </div>

    <!-- Submission Completed State (Global Overlay) -->
    <div v-if="isFinished || (isAuthenticated && loadingOverview)" class="finished-state-overlay">
      <div v-if="loadingOverview" class="loading-spinner-content">
        <Icon type="ios-loading" :size="48" class="spinning" />
        <p>Loading your final results...</p>
      </div>
      <div v-else class="finished-content">
        <div class="check-circle pulse">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
            stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <p>Your performance has been recorded. Final and updated standings will be shown after the contest concludes in
          the leaderboard.</p>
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
        <p class="practice-hint">Practice mode will be available after the contest window closes.</p>
        <div class="exit-actions" style="margin-top: 20px; display: flex; justify-content: center;">
          <button class="submit-contest-btn" style="background: #f5a623; max-width: 250px;" @click="goContestList">
            <Icon type="ios-list-box" size="18" />
            RETURN TO CONTESTS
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
  },
};
</script>

<style scoped lang="less">
@import "~@/styles/theme.less";

.contest-lobby-premium {
  padding: 30px;
  min-height: 100vh;
  color: @nexus-text-primary;
  font-family: 'Inter', -apple-system, sans-serif;

  // Compact Header
  .lobby-header-compact {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 25px 30px;
    background: rgba(255, 255, 255, 0.03);
    backdrop-filter: blur(15px);
    // border: 1px solid @nexus-accent;
    border-radius: @nexus-radius-lg;
    margin-bottom: 30px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    position: relative;
    overflow: hidden;
    animation: slideDown 0.5s ease-out;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
      animation: shimmer 3s infinite;
    }

    .header-left {
      .contest-title {
        font-size: 28px;
        font-weight: 800;
        letter-spacing: -0.5px;
        margin-bottom: 5px;
        background: @nexus-red;
        // background: @nexus-gradient;
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .contest-sub-meta {
        display: flex;
        gap: 12px;
        align-items: center;

        .meta-tag {
          background: fade(@nexus-red, 10%);
          color: @nexus-red;
          padding: 4px 12px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 500;

          .pulse-dot {
            width: 8px;
            height: 8px;
            background: @nexus-red;
            border-radius: 50%;
            box-shadow: 0 0 10px @nexus-red;
            animation: pulse 2s infinite;
          }

          &.success {
            color: @nexus-red;

            .pulse-dot {
              background: @nexus-red;
              box-shadow: 0 0 10px @nexus-red;
            }
          }

          &.warning {
            color: @nexus-warning;

            .pulse-dot {
              background: @nexus-warning;
              box-shadow: 0 0 10px @nexus-warning;
            }
          }
        }
      }
    }

    .header-right {
      .timer-card {
        text-align: center;
        background: fade(@nexus-red, 5%);
        padding: 15px 24px;
        border-radius: 12px;
        border: 1px solid fade(@nexus-red, 20%);
        position: relative;
        overflow: hidden;
        animation: glow 2s ease-in-out infinite alternate;

        .timer-label {
          display: block;
          font-size: 10px;
          color: @nexus-text-secondary;
          letter-spacing: 2px;
          margin-bottom: 5px;
        }

        .timer-value {
          font-family: 'JetBrains Mono', monospace;
          font-size: 28px;
          font-weight: 700;
          color: @nexus-red;
          text-shadow: 0 0 20px fade(@nexus-red, 40%);
        }
      }
    }
  }

  // Main Content Wrapper
  .lobby-content-wrapper {
    display: grid;
    grid-template-columns: 1fr 350px;
    gap: 30px;

    // Table Section
    .table-section {
      background: rgba(255, 255, 255, 0.03);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: @nexus-radius-lg;
      padding: 0;
      overflow: hidden;
      animation: fadeIn 0.6s ease-out;

      .problems-table {
        width: 100%;
        border-collapse: collapse;

        thead {
          background: fade(@nexus-red, 5%);

          tr {
            border-bottom: 2px solid fade(@nexus-red, 20%);

            th {
              padding: 18px 24px;
              text-align: left;
              font-size: 11px;
              font-weight: 700;
              letter-spacing: 1.5px;
              color: @nexus-text-secondary;
              text-transform: uppercase;

              &.col-status {
                width: 100px;
              }

              &.col-problem {
                width: auto;
              }

              &.col-difficulty {
                width: 120px;
              }

              &.col-score {
                width: 150px;
              }
            }
          }
        }

        tbody {
          .problem-row {
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            animation: slideInLeft 0.5s ease-out backwards;

            &:nth-child(1) {
              animation-delay: 0.1s;
            }

            &:nth-child(2) {
              animation-delay: 0.15s;
            }

            &:nth-child(3) {
              animation-delay: 0.2s;
            }

            &:nth-child(4) {
              animation-delay: 0.25s;
            }

            &:nth-child(5) {
              animation-delay: 0.3s;
            }

            &:nth-child(n+6) {
              animation-delay: 0.35s;
            }

            &:hover {
              background: fade(@nexus-red, 5%);
              transform: translateX(8px) scale(1.01);
              box-shadow: 0 4px 12px rgba(247, 113, 113, 0.2);

              td {
                border-left-color: @nexus-red;
              }
            }

            td {
              padding: 20px 24px;
              border-left: 3px solid transparent;
              transition: all 0.2s ease;

              &.col-status {
                padding-left: 20px;
              }

              // Status Column
              .status-indicator-cell {
                display: flex;
                align-items: center;

                .status-icon {
                  width: 36px;
                  height: 36px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  transition: all 0.3s ease;

                  &:hover {
                    transform: rotate(360deg) scale(1.1);
                  }

                  &.success {
                    background: fade(@nexus-red, 10%);
                    color: @nexus-red;
                    border: 1px solid fade(@nexus-red, 20%);
                  }

                  &.error {
                    background: fade(@nexus-danger, 10%);
                    color: @nexus-danger;
                    border: 1px solid fade(@nexus-danger, 20%);
                  }

                  &.unvisited {
                    background: rgba(255, 255, 255, 0.03);
                    color: @nexus-text-muted;
                    border: 1px dashed rgba(255, 255, 255, 0.1);
                  }
                }
              }

              // Problem Name Column
              .problem-name-cell {
                display: flex;
                flex-direction: column;
                gap: 4px;

                .problem-id {
                  font-size: 11px;
                  color: @nexus-text-muted;
                  font-weight: 600;
                }

                .problem-title {
                  font-size: 15px;
                  font-weight: 600;
                  color: @nexus-text-primary;
                }
              }

              // Difficulty Column
              .difficulty-badge {
                display: inline-block;
                padding: 4px 10px;
                border-radius: 6px;
                font-size: 10px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.5px;

                &.diff-easy {
                  color: @nexus-red;
                  background: fade(@nexus-red, 10%);
                }

                &.diff-medium {
                  color: @nexus-warning;
                  background: fade(@nexus-warning, 10%);
                }

                &.diff-hard {
                  color: @nexus-danger;
                  background: fade(@nexus-danger, 10%);
                }
              }

              // Score Column
              .score-value {
                font-size: 14px;
                font-weight: 600;
                color: @nexus-accent;
              }
            }
          }
        }
      }

      .empty-state {
        padding: 60px 20px;
        text-align: center;
        color: @nexus-text-muted;

        i {
          color: @nexus-text-disabled;
          margin-bottom: 15px;
        }

        p {
          font-size: 14px;
        }
      }
    }

    // Sidebar Stats
    .stats-sidebar {
      display: flex;
      flex-direction: column;
      gap: 20px;

      .stat-card {
        background: rgba(255, 255, 255, 0.03);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: @nexus-radius-lg;
        padding: 25px;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        animation: floatIn 0.6s ease-out backwards;

        &:nth-child(1) {
          animation-delay: 0.2s;
        }

        &:nth-child(2) {
          animation-delay: 0.3s;
        }

        &:nth-child(3) {
          animation-delay: 0.4s;
        }

        &:hover {
          border-color: fade(@nexus-red, 20%);
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-5px) scale(1.02);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.3);
        }

        .stat-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: @nexus-text-secondary;
          margin-bottom: 15px;
          text-transform: uppercase;
        }

        .stat-value-large {
          font-size: 48px;
          font-weight: 900;
          line-height: 1;
          margin-bottom: 10px;
          color: @nexus-text-primary;
          animation: countUp 0.8s ease-out;

          .hash {
            font-size: 24px;
            color: @nexus-red;
            vertical-align: super;
            margin-right: 4px;
          }
        }

        .stat-subtitle {
          font-size: 12px;
          color: @nexus-text-secondary;
          font-weight: 500;
        }

        &.rank-card {
          background: linear-gradient(135deg, fade(@nexus-red, 10%) 0%, fade(@nexus-accent, 5%) 100%);
          position: relative;

          .rank-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
          }

          .refresh-btn {
            background: fade(@nexus-red, 10%);
            border: 1px solid fade(@nexus-red, 20%);
            border-radius: 8px;
            padding: 6px;
            cursor: pointer;
            color: @nexus-red;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;

            &:hover:not(:disabled) {
              background: fade(@nexus-red, 20%);
              transform: scale(1.1);
            }

            &:disabled {
              opacity: 0.5;
              cursor: not-allowed;
            }

            &.spinning {
              animation: spin 1s linear infinite;
            }
          }

          .rank-error {
            display: flex;
            align-items: center;
            gap: 8px;
            color: @nexus-danger;
            font-size: 13px;
            padding: 10px;
            background: fade(@nexus-danger, 10%);
            border-radius: 8px;
            margin-top: 10px;
          }

          .unranked-state {
            .stat-value-large {
              opacity: 0.5;
            }

            .hint-text {
              font-size: 11px;
              color: @nexus-text-muted;
              margin-top: 8px;
            }
          }

          &::after {
            content: '';
            position: absolute;
            inset: -2px;
            border-radius: @nexus-radius-lg;
            background: linear-gradient(45deg, @nexus-red, @nexus-accent);
            opacity: 0;
            z-index: -1;
            transition: opacity 0.3s ease;
          }

          &:hover::after {
            opacity: 0.2;
          }
        }

        &.score-card {
          .stat-value-large {
            color: @nexus-accent;
            text-shadow: 0 0 20px fade(@nexus-accent, 30%);
            animation: pulse 2s ease-in-out infinite;
          }
        }
      }
    }
  }
}

// Animation Keyframes
@keyframes pulse {

  0%,
  100% {
    transform: scale(0.95);
    opacity: 0.8;
  }

  50% {
    transform: scale(1.1);
    opacity: 1;
  }
}

@keyframes shimmer {
  0% {
    left: -100%;
  }

  100% {
    left: 100%;
  }
}

@keyframes glow {
  0% {
    box-shadow: 0 0 5px fade(@nexus-red, 20%);
  }

  100% {
    box-shadow: 0 0 20px fade(@nexus-red, 40%), 0 0 30px fade(@nexus-red, 20%);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes floatIn {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes countUp {
  from {
    opacity: 0;
    transform: scale(0.5);
  }

  to {
    opacity: 1;
    transform: scale(1);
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



.submit-contest-btn {
  width: 100%;
  margin-top: 24px;
  height: 52px;
  border-radius: 12px;
  background: linear-gradient(135deg, #FF3B3F 0%, #FF0F7B 100%);
  border: none;
  color: white;
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 1.5px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 20px rgba(255, 59, 63, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-transform: uppercase;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 30px rgba(255, 59, 63, 0.55);
    filter: brightness(1.15);
  }

  &:active {
    transform: translateY(-1px);
  }

  &:disabled {
    background: #27272a;
    box-shadow: none;
    cursor: not-allowed;
    opacity: 0.5;
  }

  i {
    font-size: 20px;
  }
}

.table-section {
  position: relative;
}

.pulse {
  animation: pulse-border 2s infinite;
}

@keyframes pulse-border {
  0% {
    box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.4);
  }

  70% {
    box-shadow: 0 0 0 20px rgba(74, 222, 128, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(74, 222, 128, 0);
  }
}

@media (max-width: 1200px) {
  .lobby-content-wrapper {
    grid-template-columns: 1fr !important;

    .stats-sidebar {
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      display: grid !important;
    }
  }
}

/* Global Success Overlay - Fixed to Viewport */
.finished-state-overlay {
  position: fixed !important;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(2, 4, 8, 0.88);
  backdrop-filter: blur(12px);
  display: flex !important;
  align-items: center;
  justify-content: center;
  z-index: 100000;
  animation: fadeIn 0.4s ease-out;
}

.finished-content {
  text-align: center;
  width: 90%;
  max-width: 440px !important;
  padding: 40px !important;
  background: rgba(25, 25, 30, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 28px !important;
  box-shadow: 0 40px 100px rgba(0, 0, 0, 0.8) !important;
  position: relative;
  z-index: 100001;
  animation: modalScaleUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);

  .check-circle {
    width: 84px;
    height: 84px;
    background: rgba(74, 222, 128, 0.1);
    color: #4ade80;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 28px;
    border: 2px solid rgba(74, 222, 128, 0.2);
    box-shadow: 0 0 30px rgba(74, 222, 128, 0.2);

    svg {
      width: 44px;
      height: 44px;
    }
  }

  h2 {
    font-size: 28px;
    font-weight: 800;
    color: white;
    margin-bottom: 12px;
    letter-spacing: -0.5px;
  }

  p {
    color: rgba(255, 255, 255, 0.7);
    font-size: 15px;
    line-height: 1.6;
    margin-bottom: 30px;
  }

  .finished-stats {
    display: flex;
    justify-content: center;
    gap: 40px;
    margin-bottom: 30px;
    padding: 24px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.08);

    .f-stat {
      display: flex;
      flex-direction: column;
      gap: 6px;

      .f-label {
        font-size: 12px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.5);
        letter-spacing: 1.2px;
        text-transform: uppercase;
      }

      .f-value {
        font-size: 28px;
        font-weight: 800;
        color: white;
        text-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
      }
    }
  }

  .practice-hint {
    font-size: 13px;
    color: @nexus-red;
    font-weight: 600;
    opacity: 0.9;
  }
}

@keyframes modalScaleUp {
  from {
    transform: scale(0.9) translateY(20px);
    opacity: 0;
  }

  to {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}

.loading-spinner-content {
  text-align: center;
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;

  p {
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 0.5px;
    opacity: 0.8;
    background: @nexus-gradient;
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }
}

.spinning {
  animation: ani-demo-spin 1s linear infinite;
}

@keyframes ani-demo-spin {
  from {
    transform: rotate(0deg);
  }

  50% {
    transform: rotate(180deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
