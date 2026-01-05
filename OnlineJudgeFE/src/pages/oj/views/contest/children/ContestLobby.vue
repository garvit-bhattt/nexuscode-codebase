<template>
  <div class="contest-lobby">
    <div class="lobby-header" v-if="contest">
      <div class="header-left">
        <h1 class="contest-title">{{ contest.title }}</h1>
        <div class="contest-meta">
          <Tag color="blue">{{ contest.contest_type }} Rule</Tag>
          <Tag :color="contestStatus.color">{{ contestStatus.text }}</Tag>
          <span class="timer">{{ countdown }}</span>
        </div>
      </div>
      <div class="header-right">
        <Button type="primary" size="large"
          @click="$router.push({ name: 'contest-rank', params: { contestID: contestID } })">
          View Leaderboard
        </Button>
      </div>
    </div>

    <Row :gutter="20">
      <Col :span="18">
      <Card class="problem-list-card" :padding="0">
        <div slot="title" class="card-title">Problems</div>
        <div class="problem-list">
          <div v-for="problem in problems" :key="problem.id" class="problem-item" @click="goProblem(problem._id)">
            <div class="problem-status">
              <Icon v-if="problem.my_status === 0" type="md-checkmark-circle" color="#19be6b" size="24" />
              <Icon v-else-if="problem.my_status > 0" type="md-close-circle" color="#ed4014" size="24" />
              <Icon v-else type="ios-radio-button-off" color="#dcdee2" size="24" />
            </div>
            <div class="problem-info">
              <h3 class="problem-title">
                {{ problem._id }}. {{ problem.title }}
              </h3>
              <span class="ac-rate">AC Rate:
                {{
                  problem.total_submission_number > 0
                    ? (
                      (problem.ac_number /
                        problem.total_submission_number) *
                      100
                    ).toFixed(2)
                    : 0
                }}%</span>
            </div>
            <div class="problem-action">
              <Button shape="circle" icon="md-arrow-forward"></Button>
            </div>
          </div>
          <div v-if="problems.length === 0" class="no-problems">
            No problems available.
          </div>
        </div>
      </Card>
      </Col>

      <Col :span="6">
      <Card class="user-stats-card">
        <div slot="title" class="card-title">My Performance</div>
        <div class="stats-row">
          <div class="stat-item">
            <span class="label">Rank</span>
            <span class="value">{{ (userRank && userRank.rank) || "-" }}</span>
          </div>
          <div class="stat-item">
            <span class="label">Solved</span>
            <span class="value">{{ (userOverview && userOverview.ac_number) || 0 }} / {{ problems.length }}</span>
          </div>
        </div>
        <div class="stats-row" v-if="contest.contest_type === 'OI'">
          <div class="stat-item">
            <span class="label">Total Score</span>
            <span class="value">{{ (userOverview && userOverview.total_score) || 0 }}</span>
          </div>
        </div>
      </Card>
      </Col>
    </Row>
  </div>
</template>

<script>
import api from "@oj/api";
import { mapState, mapGetters } from "vuex";
import moment from "moment";
import { types } from "@/store";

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
      }
    },
    getProblems() {
      api.getContestProblemList(this.contestID).then((res) => {
        this.problems = res.data.data;
      });
    },
    getOverview() {
      api.getContestUserOverview(this.contestID).then((res) => {
        this.userOverview = res.data.data;
      });
      // Placeholder for rank fetching, usually needs a separate call or part of overview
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
    updateTime() {
      if (!this.contest) return;
      // Simple countdown logic using moment or custom diff
      // Assuming store 'now' is updated via global timer or we just diff local time vs end time
      // For now, let's just show start/end time diff logic briefly
      let targetTime = moment(this.contest.end_time);
      if (this.contestStatus === "SCHEDULED") {
        targetTime = moment(this.contest.start_time);
      }
      const now = moment(this.now); // Synced server time from store
      const duration = moment.duration(targetTime.diff(now));
      if (duration.asSeconds() <= 0) {
        this.countdown = "Ended";
      } else {
        this.countdown =
          Math.floor(duration.asHours()) +
          ":" +
          moment.utc(duration.asMilliseconds()).format("mm:ss");
      }
    },
  },
};
</script>

<style scoped lang="less">
.contest-lobby {
  padding: 20px;

  .lobby-header {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: var(--card-bg-color);
    padding: 20px;
    border-radius: 8px;

    .contest-title {
      margin-bottom: 10px;
    }

    .contest-meta {
      display: flex;
      gap: 10px;
      align-items: center;

      .timer {
        font-size: 1.2em;
        font-weight: bold;
        color: #ff9900;
      }
    }
  }

  .problem-list {
    .problem-item {
      display: flex;
      align-items: center;
      padding: 15px 20px;
      border-bottom: 1px solid #eee;
      cursor: pointer;
      transition: background 0.2s;

      &:hover {
        background: #f8f8f9;

        .problem-action {
          opacity: 1;
          transform: translateX(0);
        }
      }

      .problem-status {
        margin-right: 15px;
        width: 30px;
        text-align: center;
      }

      .problem-info {
        flex: 1;

        .problem-title {
          font-size: 16px;
          color: #333;
        }

        .ac-rate {
          font-size: 12px;
          color: #999;
        }
      }

      .problem-action {
        opacity: 0;
        transform: translateX(-10px);
        transition: all 0.3s ease;
      }
    }

    .no-problems {
      padding: 20px;
      text-align: center;
      color: #999;
    }
  }

  .user-stats-card {
    .stats-row {
      display: flex;
      justify-content: space-around;
      margin-bottom: 15px;

      .stat-item {
        text-align: center;

        .label {
          display: block;
          color: #999;
          font-size: 12px;
        }

        .value {
          font-size: 20px;
          font-weight: bold;
          color: #2d8cf0;
        }
      }
    }
  }
}
</style>
