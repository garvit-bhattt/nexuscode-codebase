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
      </div>
    </div>
  </div>
</template>

<script>
import api from "@oj/api";
import { mapState, mapGetters } from "vuex";
import moment from "moment";
import { types } from "@/store";
import { CONTEST_STATUS_REVERSE } from "@/utils/constants";

export default {
  name: "ContestLobby",
  data() {
    return {
      contestID: "",
      problems: [],
      userOverview: {},
      userRank: {},
      timer: null,
      rankTimer: null,
      countdown: "",
      isRefreshingRank: false,
      rankError: null,
    };
  },
  computed: {
    ...mapState({
      contest: (state) => state.contest.contest,
      now: (state) => state.contest.now,
    }),
    ...mapGetters(["isAuthenticated", "contestStatus"]),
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

    totalPossibleScore() {
      // Assuming 100 points per problem if not specified, or aggregate from problems
      return this.problems.length * 100;
    },

    scorePercentage() {
      if (!this.totalPossibleScore) return 0;
      const current = (this.userOverview && this.userOverview.total_score) || 0;
      return (current / this.totalPossibleScore) * 100;
    },

    scoreProgressStyle() {
      const radius = 45;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (this.scorePercentage / 100) * circumference;
      return {
        strokeDasharray: `${circumference} ${circumference}`,
        strokeDashoffset: offset
      };
    },

    attemptedCount() {
      // Count problems where user has made at least one attempt
      return this.problems.filter(p =>
        p.my_status !== null && p.my_status !== undefined && p.my_status !== -10
      ).length;
    },

    totalParticipants() {
      return (this.userRank && this.userRank.total) || 0;
    }
  },
  mounted() {
    this.contestID = this.$route.params.contestID;
    this.init();
    this.timer = setInterval(() => {
      this.updateTime();
    }, 1000);
    this.startRankPolling();
    window.addEventListener('focus', this.init);
  },
  activated() {
    // Refresh data when component is kept-alive and re-activated
    this.contestID = this.$route.params.contestID;
    this.init();
  },
  beforeDestroy() {
    clearInterval(this.timer);
    this.stopRankPolling();
    window.removeEventListener('focus', this.init);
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
      api.getContestUserOverview(this.contestID).then((res) => {
        this.userOverview = res.data.data;
      }).catch(() => { });
    },
    getRank() {
      // Fetch rank list to find own position and total participants
      console.log('[getRank] Starting rank fetch...');
      console.log('[getRank] isAuthenticated:', this.isAuthenticated);
      console.log('[getRank] contestID:', this.contestID);

      if (!this.isAuthenticated) {
        console.log('[getRank] User not authenticated, skipping rank fetch');
        return;
      }

      this.rankError = null;

      api.getContestRank({
        contest_id: this.contestID,
        offset: 0,
        limit: 1,
        rule: (this.contest.rule_type || "ACM").toLowerCase()
      }).then(res => {
        console.log('[getRank] Got total participants:', res.data.data.total);
        const user = this.$store.getters.user;
        console.log('[getRank] Current user:', user);

        if (user && user.username) {
          console.log('[getRank] Searching for user rank:', user.username);
          api.getContestRank({
            contest_id: this.contestID,
            search: user.username,
            rule: (this.contest.rule_type || "ACM").toLowerCase()
          }).then(rankRes => {
            console.log('[getRank] Search results:', rankRes.data.data);

            if (rankRes.data.data.results && rankRes.data.data.results.length > 0) {
              this.userRank = rankRes.data.data.results[0];
              this.userRank.total = res.data.data.total;
              console.log('[getRank] ✅ User rank found:', this.userRank.rank);
            } else {
              // User not found in rankings yet
              console.log('[getRank] ⚠️ User not found in rankings');
              this.userRank = {
                rank: null,
                total: res.data.data.total,
                user: user
              };
            }
            this.isRefreshingRank = false;
          }).catch(err => {
            console.error('[getRank] ❌ Error fetching user rank:', err);
            console.error('[getRank] Error details:', err.response);
            this.rankError = 'Failed to load rank';
            this.isRefreshingRank = false;
          });
        } else {
          console.log('[getRank] ⚠️ No user or username found');
          this.isRefreshingRank = false;
        }
      }).catch(err => {
        console.error('[getRank] ❌ Error fetching contest rank:', err);
        console.error('[getRank] Error details:', err.response);
        this.rankError = 'Failed to load rankings';
        this.isRefreshingRank = false;
      });
    },

    refreshRank() {
      this.isRefreshingRank = true;
      this.getRank();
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
    goProblem(problemID) {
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
    updateTime() {
      if (!this.contest) return;
      let targetTime = moment(this.contest.end_time);
      if (this.contestStatus === "SCHEDULED") {
        targetTime = moment(this.contest.start_time);
      }
      const now = moment(this.now);
      const duration = moment.duration(targetTime.diff(now));
      if (duration.asSeconds() <= 0) {
        this.countdown = "Ended";
      } else {
        const hours = Math.floor(duration.asHours());
        const mins = duration.minutes();
        const secs = duration.seconds();
        this.countdown = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }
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

@media (max-width: 1200px) {
  .lobby-content-wrapper {
    grid-template-columns: 1fr !important;

    .stats-sidebar {
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      display: grid !important;
    }
  }
}
</style>
