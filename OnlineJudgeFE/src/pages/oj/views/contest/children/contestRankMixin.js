import api from "@oj/api";
import ScreenFull from "@admin/components/ScreenFull.vue";
import { mapGetters, mapState } from "vuex";
import { types } from "@/store";
import { CONTEST_STATUS } from "@/utils/constants";

export default {
  components: {
    ScreenFull,
  },
  data() {
    return {
      previousRankings: [],
      lastUpdateTime: null,
    };
  },
  methods: {
    getContestRankData(page = 1, refresh = false) {
      let offset = (page - 1) * this.limit;
      if (this.showChart && !refresh) {
        this.$refs.chart.showLoading({ maskColor: "rgba(250, 250, 250, 0.8)" });
      }
      let params = {
        offset,
        limit: this.limit,
        contest_id: this.$route.params.contestID,
        force_refresh: this.forceUpdate ? "1" : "0",
      };

      // Store previous rankings before fetching new ones
      if (refresh && this.dataRank) {
        this.previousRankings = JSON.parse(JSON.stringify(this.dataRank));
      }

      api.getContestRank(params).then((res) => {
        if (this.showChart && !refresh) {
          this.$refs.chart.hideLoading();
        }
        this.total = res.data.data.total;
        this.lastUpdateTime = Date.now();

        if (page === 1) {
          this.applyToChart(res.data.data.results.slice(0, 10));
        }
        this.applyToTable(res.data.data.results);

        // Detect rank changes after applying to table
        if (refresh && this.previousRankings.length > 0) {
          this.detectRankChanges();
        }
      });
    },
    detectRankChanges() {
      // Compare current rankings with previous to detect changes
      this.dataRank.forEach((current, index) => {
        const previous = this.previousRankings.find(
          (p) => p.user.id === current.user.id
        );
        if (previous) {
          const currentRank = index + 1;
          const previousRank = this.previousRankings.indexOf(previous) + 1;

          if (previousRank > currentRank) {
            current.rankChange = "up";
          } else if (previousRank < currentRank) {
            current.rankChange = "down";
          } else {
            current.rankChange = "same";
          }
        } else {
          current.rankChange = "new";
        }
      });

      // Force table re-render to show changes
      this.$forceUpdate();

      // Clear rank change indicators after 3 seconds
      setTimeout(() => {
        this.dataRank.forEach((rank) => {
          rank.rankChange = null;
        });
        this.$forceUpdate();
      }, 3000);
    },
    handleAutoRefresh(status) {
      if (status === true) {
        this.refreshFunc = setInterval(() => {
          this.page = 1;
          this.getContestRankData(1, true);
        }, 30000); // Changed from 10000 to 30000 (30 seconds)
      } else {
        clearInterval(this.refreshFunc);
      }
    },
  },
  computed: {
    ...mapGetters(["isContestAdmin"]),
    ...mapState({
      contest: (state) => state.contest.contest,
      contestProblems: (state) => state.contest.contestProblems,
    }),
    showChart: {
      get() {
        return this.$store.state.contest.itemVisible.chart;
      },
      set(value) {
        this.$store.commit(types.CHANGE_CONTEST_ITEM_VISIBLE, { chart: value });
      },
    },
    showMenu: {
      get() {
        return this.$store.state.contest.itemVisible.menu;
      },
      set(value) {
        this.$store.commit(types.CHANGE_CONTEST_ITEM_VISIBLE, { menu: value });
        this.$nextTick(() => {
          if (this.showChart) {
            this.$refs.chart.resize();
          }
          this.$refs.tableRank.handleResize();
        });
      },
    },
    showRealName: {
      get() {
        return this.$store.state.contest.itemVisible.realName;
      },
      set(value) {
        this.$store.commit(types.CHANGE_CONTEST_ITEM_VISIBLE, {
          realName: value,
        });
        if (value) {
          this.columns.splice(2, 0, {
            title: "RealName",
            align: "center",
            width: 150,
            render: (h, { row }) => {
              return h("span", row.user.real_name);
            },
          });
        } else {
          this.columns.splice(2, 1);
        }
      },
    },
    forceUpdate: {
      get() {
        return this.$store.state.contest.forceUpdate;
      },
      set(value) {
        this.$store.commit(types.CHANGE_RANK_FORCE_UPDATE, { value: value });
      },
    },
    limit: {
      get() {
        return this.$store.state.contest.rankLimit;
      },
      set(value) {
        this.$store.commit(types.CHANGE_CONTEST_RANK_LIMIT, {
          rankLimit: value,
        });
      },
    },
    refreshDisabled() {
      return this.contest.status === CONTEST_STATUS.ENDED;
    },
  },
  beforeDestroy() {
    clearInterval(this.refreshFunc);
  },
};
