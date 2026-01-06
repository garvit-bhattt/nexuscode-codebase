<template>
  <div class="contest-lobby-premium">
    <!-- Compact Glass Header -->
    <div class="lobby-header-glass" v-if="contest && contestStatus">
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

      <div class="header-center">
        <div class="digital-timer">
          <span class="timer-label">TIME REMAINING</span>
          <span class="timer-value">{{ countdown }}</span>
        </div>
      </div>

      <div class="header-right">
        <button class="nexus-btn secondary"
          @click="$router.push({ name: 'contest-rank', params: { contestID: contestID } })">
          <Icon type="md-trophy" />
          Leaderboard
        </button>
      </div>
    </div>

    <!-- Bento Grid Layout -->
    <div class="bento-grid">
      <!-- Problems Section (60%) -->
      <div class="bento-item problems-main">
        <div class="item-header">
          <Icon type="md-list-box" />
          <h2>Challenges</h2>
          <span class="count-badge">{{ problems.length }}</span>
        </div>

        <div class="problem-cards-container">
          <div v-for="problem in problems" :key="problem.id" class="problem-glass-card" @click="goProblem(problem._id)">
            <div class="card-status">
              <div v-if="problem.my_status === 0" class="status-icon success">
                <Icon type="md-checkmark" />
              </div>
              <div v-else-if="problem.my_status > 0" class="status-icon error">
                <Icon type="md-close" />
              </div>
              <div v-else class="status-icon unvisited"></div>
            </div>

            <div class="card-details">
              <span class="problem-id">#{{ problem._id }}</span>
              <h3 class="problem-name">{{ problem.title }}</h3>
              <div class="problem-meta">
                <span v-if="!isACM" class="problem-score">
                  <Icon type="md-star" />
                  {{ problem.my_score || 0 }} pts
                </span>
                <span class="ac-rate">
                  <Icon type="md-stats" />
                  {{ getACRate(problem) }}% AC Rate
                </span>
                <span class="difficulty-tag" :class="getDifficultyClass(problem)">
                  {{ getDifficulty(problem) }}
                </span>
              </div>
            </div>

            <div class="card-action">
              <Icon type="ios-arrow-forward" />
            </div>
          </div>

          <div v-if="problems.length === 0" class="empty-state">
            <Icon type="md-folder-open" size="48" />
            <p>Scanning for challenges...</p>
          </div>
        </div>
      </div>

      <!-- Stats Sidebar (40%) -->
      <div class="stats-sidebar">
        <!-- Rank Card -->
        <div class="bento-item rank-card">
          <div class="rank-content">
            <span class="label">Current Rank</span>
            <div class="rank-value">
              <span class="hash">#</span>
              {{ (userRank && userRank.rank) || "-" }}
            </div>
            <div class="rank-trend" v-if="userRank && userRank.rank">
              Top {{ getRankPercentile() }}%
            </div>
          </div>
          <div class="rank-visual">
            <Icon type="md-ribbon" />
          </div>
        </div>

        <!-- Score Card with Circular Progress -->
        <div class="bento-item score-card">
          <div class="score-header">
            <h3>Current Score</h3>
          </div>
          <div class="circular-progress-container">
            <svg viewBox="0 0 100 100" class="progress-ring">
              <circle class="progress-ring-bg" cx="50" cy="50" r="45" />
              <circle class="progress-ring-fill" cx="50" cy="50" r="45" :style="scoreProgressStyle" />
            </svg>
            <div class="score-display">
              <span class="current">{{ (userOverview && userOverview.total_score) || 0 }}</span>
              <span class="separator">/</span>
              <span class="total">{{ totalPossibleScore }}</span>
            </div>
          </div>
        </div>

        <!-- Solved Card -->
        <div class="bento-item solved-card">
          <div class="solved-header">
            <h3>Problem Solved</h3>
            <span class="solved-ratio">{{ solvedCount }} / {{ problems.length }}</span>
          </div>
          <div class="progress-bar-nexus">
            <div class="progress-fill" :style="{ width: solvedPercentage + '%' }"></div>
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
      countdown: "",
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
    }
  },
  mounted() {
    this.contestID = this.$route.params.contestID;
    this.init();
    this.timer = setInterval(() => {
      this.updateTime();
    }, 1000);
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    init() {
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
      api.getContestRank({
        contest_id: this.contestID,
        offset: 0,
        limit: 1,
        rule: (this.contest.rule_type || "ACM").toLowerCase()
      }).then(res => {
        const user = this.$store.getters.user;
        if (user) {
          api.getContestRank({
            contest_id: this.contestID,
            search: user.username,
            rule: (this.contest.rule_type || "ACM").toLowerCase()
          }).then(rankRes => {
            if (rankRes.data.data.results && rankRes.data.data.results.length > 0) {
              this.userRank = rankRes.data.data.results[0];
              this.userRank.total = res.data.data.total;
            }
          })
        }
      })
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
.contest-lobby-premium {
  padding: 30px;
  background: #0a0e1a;
  min-height: 100vh;
  color: #fff;
  font-family: 'Inter', -apple-system, sans-serif;

  // Glass Header
  .lobby-header-glass {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 25px;
    background: rgba(255, 255, 255, 0.03);
    backdrop-filter: blur(15px);
    border: 1px solid rgba(0, 255, 204, 0.1);
    border-radius: 20px;
    margin-bottom: 30px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);

    .contest-title {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.5px;
      margin-bottom: 5px;
      background: linear-gradient(135deg, #fff 0%, #00ffcc 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .contest-sub-meta {
      display: flex;
      gap: 12px;
      align-items: center;

      .meta-tag {
        background: rgba(0, 255, 204, 0.1);
        color: #00ffcc;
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
          background: #00ffcc;
          border-radius: 50%;
          box-shadow: 0 0 10px #00ffcc;
          animation: pulse 2s infinite;
        }

        &.success {
          color: #19be6b;

          .pulse-dot {
            background: #19be6b;
            box-shadow: 0 0 10px #19be6b;
          }
        }

        &.warning {
          color: #ff9900;

          .pulse-dot {
            background: #ff9900;
            box-shadow: 0 0 10px #ff9900;
          }
        }
      }
    }

    .digital-timer {
      text-align: center;

      .timer-label {
        display: block;
        font-size: 10px;
        color: rgba(255, 255, 255, 0.5);
        letter-spacing: 2px;
        margin-bottom: 2px;
      }

      .timer-value {
        font-family: 'JetBrains Mono', monospace;
        font-size: 36px;
        font-weight: 700;
        color: #00ffcc;
        text-shadow: 0 0 20px rgba(0, 255, 204, 0.4);
      }
    }
  }

  // Bento Grid
  .bento-grid {
    display: grid;
    grid-template-columns: 1fr 400px;
    gap: 25px;

    .bento-item {
      background: rgba(255, 255, 255, 0.03);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 20px;
      padding: 25px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        border-color: rgba(0, 255, 204, 0.2);
        background: rgba(255, 255, 255, 0.05);
      }
    }

    .problems-main {
      .item-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 25px;

        i {
          color: #00ffcc;
          font-size: 24px;
        }

        h2 {
          font-size: 20px;
          font-weight: 700;
        }

        .count-badge {
          background: rgba(255, 255, 255, 0.1);
          padding: 2px 10px;
          border-radius: 10px;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.7);
        }
      }

      .problem-cards-container {
        display: flex;
        flex-direction: column;
        gap: 15px;
      }

      .problem-glass-card {
        display: flex;
        align-items: center;
        padding: 20px;
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 16px;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          transform: translateX(8px);
          background: rgba(0, 255, 204, 0.03);
          border-color: rgba(0, 255, 204, 0.3);

          .card-action {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .card-status {
          margin-right: 20px;

          .status-icon {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;

            &.success {
              background: rgba(25, 190, 107, 0.1);
              color: #19be6b;
              border: 1px solid rgba(25, 190, 107, 0.2);
            }

            &.error {
              background: rgba(237, 64, 20, 0.1);
              color: #ed4014;
              border: 1px solid rgba(237, 64, 20, 0.2);
            }

            &.unvisited {
              border: 2px dashed rgba(255, 255, 255, 0.2);
            }
          }
        }

        .card-details {
          flex: 1;

          .problem-id {
            font-size: 12px;
            color: rgba(255, 255, 255, 0.4);
            font-weight: 600;
          }

          .problem-name {
            font-size: 17px;
            font-weight: 600;
            margin: 2px 0 8px;
          }

          .problem-meta {
            display: flex;
            gap: 15px;
            align-items: center;

            .ac-rate {
              font-size: 12px;
              color: rgba(255, 255, 255, 0.5);
              display: flex;
              align-items: center;
              gap: 4px;
            }

            .difficulty-tag {
              font-size: 10px;
              padding: 2px 8px;
              border-radius: 4px;
              text-transform: uppercase;
              font-weight: 700;

              &.diff-easy {
                color: #19be6b;
                background: rgba(25, 190, 107, 0.1);
              }

              &.diff-medium {
                color: #ff9900;
                background: rgba(255, 153, 0, 0.1);
              }

              &.diff-hard {
                color: #ed4014;
                background: rgba(237, 64, 20, 0.1);
              }
            }
          }
        }

        .card-action {
          opacity: 0.3;
          font-size: 24px;
          transition: all 0.3s ease;
          transform: translateX(-5px);
        }
      }
    }

    .stats-sidebar {
      display: flex;
      flex-direction: column;
      gap: 25px;
    }

    .rank-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(135deg, rgba(0, 255, 204, 0.1) 0%, rgba(255, 255, 255, 0.03) 100%) !important;

      .label {
        color: rgba(255, 255, 255, 0.5);
        font-size: 13px;
      }

      .rank-value {
        font-size: 48px;
        font-weight: 900;
        line-height: 1;
        margin: 5px 0;

        .hash {
          font-size: 24px;
          color: #00ffcc;
          vertical-align: super;
        }
      }

      .rank-trend {
        font-size: 14px;
        color: #00ffcc;
        font-weight: 600;
      }

      .rank-visual {
        i {
          font-size: 80px;
          color: rgba(0, 255, 204, 0.15);
        }
      }
    }

    .score-card {
      text-align: center;

      h3 {
        font-size: 16px;
        margin-bottom: 20px;
        color: rgba(255, 255, 255, 0.7);
      }

      .circular-progress-container {
        position: relative;
        width: 180px;
        margin: 0 auto;

        .progress-ring {
          transform: rotate(-90deg);

          circle {
            fill: transparent;
            stroke-width: 8;
            stroke-linecap: round;
          }

          .progress-ring-bg {
            stroke: rgba(255, 255, 255, 0.05);
          }

          .progress-ring-fill {
            stroke: #00ffcc;
            filter: drop-shadow(0 0 8px rgba(0, 255, 204, 0.5));
            transition: stroke-dashoffset 1s ease-out;
          }
        }

        .score-display {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          display: flex;
          flex-direction: column;

          .current {
            font-size: 32px;
            font-weight: 800;
            color: #fff;
          }

          .separator {
            font-size: 12px;
            color: rgba(255, 255, 255, 0.2);
            margin: -5px 0;
          }

          .total {
            font-size: 16px;
            color: rgba(255, 255, 255, 0.5);
            font-weight: 600;
          }
        }
      }
    }

    .solved-card {
      h3 {
        font-size: 16px;
        color: rgba(255, 255, 255, 0.7);
        margin-bottom: 15px;
      }

      .solved-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;

        .solved-ratio {
          font-weight: 700;
          color: #00ffcc;
        }
      }

      .progress-bar-nexus {
        height: 10px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 5px;
        overflow: hidden;

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #00ffcc 0%, #19be6b 100%);
          box-shadow: 0 0 15px rgba(0, 255, 204, 0.4);
          transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
        }
      }
    }
  }
}

@keyframes pulse {
  0% {
    transform: scale(0.95);
    opacity: 0.8;
  }

  50% {
    transform: scale(1.1);
    opacity: 1;
  }

  100% {
    transform: scale(0.95);
    opacity: 0.8;
  }
}

@media (max-width: 1200px) {
  .bento-grid {
    grid-template-columns: 1fr;

    .stats-sidebar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    }
  }
}

.nexus-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;

  &.secondary {
    background: rgba(0, 255, 204, 0.1);
    color: #00ffcc;
    border: 1px solid rgba(0, 255, 204, 0.2);

    &:hover {
      background: rgba(0, 255, 204, 0.2);
      box-shadow: 0 0 20px rgba(0, 255, 204, 0.2);
      transform: translateY(-2px);
    }
  }
}
</style>
