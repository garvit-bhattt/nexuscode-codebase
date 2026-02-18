<template>
  <div class="contest-list-wrapper">
    <div class="nexus-glass-card main-list-container">
      <!-- Header Section -->
      <div class="list-header">
        <h1 class="nexus-title">
          {{ query.rule_type === "" ? $t("m.All") : query.rule_type }}
          {{ $t("m.Contests") }}
        </h1>

        <!-- Filters -->
        <div class="filter-controls">
          <!-- Rule Type Dropdown -->
          <Dropdown @on-click="onRuleChange" trigger="click" class="nexus-dropdown">
            <span class="nexus-filter-btn">
              {{ query.rule_type === "" ? $t("m.Rule") : $t("m." + query.rule_type) }}
              <Icon type="arrow-down-b"></Icon>
            </span>
            <Dropdown-menu slot="list" class="nexus-dropdown-menu">
              <Dropdown-item name="">{{ $t("m.All") }}</Dropdown-item>
              <Dropdown-item name="OI">{{ $t("m.OI") }}</Dropdown-item>
              <Dropdown-item name="ACM">{{ $t("m.ACM") }}</Dropdown-item>
            </Dropdown-menu>
          </Dropdown>

          <!-- Status Dropdown -->
          <Dropdown @on-click="onStatusChange" trigger="click" class="nexus-dropdown">
            <span class="nexus-filter-btn">
              {{ query.status === "" ? $t("m.Status") : getContestStatusLabel(query.status) }}
              <Icon type="arrow-down-b"></Icon>
            </span>
            <Dropdown-menu slot="list" class="nexus-dropdown-menu">
              <Dropdown-item name="">{{ $t("m.All") }}</Dropdown-item>
              <Dropdown-item name="0">{{ $t("m.Underway") }}</Dropdown-item>
              <Dropdown-item name="1">{{ $t("m.Not_Started") }}</Dropdown-item>
              <Dropdown-item name="-1">{{ $t("m.Ended") }}</Dropdown-item>
            </Dropdown-menu>
          </Dropdown>

          <!-- Search Input -->
          <Input v-model="query.keyword" @on-enter="changeRoute" @on-click="changeRoute" icon="ios-search-strong"
            placeholder="Search Contests..." class="dark-input search-input" />
        </div>
      </div>

      <!-- Content Section -->
      <div class="list-content">
        <p v-if="contests.length == 0" class="no-data-msg">{{ $t("m.No_contest") }}</p>

        <div class="contest-grid">
          <div v-for="contest in contests" :key="contest.title" class="contest-row" @click="goContest(contest)">
            <!-- Status Indicator Line -->
            <div class="status-indicator" :class="'status-' + contest.status"></div>

            <Row type="flex" justify="space-between" align="middle" class="row-inner">
              <!-- Trophy Icon -->
              <Col :span="2" class="icon-col">
              <div class="trophy-box">
                <img src="../../../../assets/Cup.png" alt="trophy" />
              </div>
              </Col>

              <!-- Main Info -->
              <Col :span="14" class="info-col">
              <h3 class="contest-title">
                {{ contest.title }}
                <Icon v-if="contest.contest_type != 'Public'" type="ios-locked-outline" class="lock-icon"></Icon>
              </h3>

              <div class="meta-info">
                <span class="meta-item">
                  <Icon type="calendar"></Icon>
                  {{ contest.start_time | localtime("DD-MM-YYYY HH:mm") }}
                </span>
                <span class="meta-item">
                  <Icon type="android-time"></Icon>
                  {{ getDuration(contest.start_time, contest.end_time) }}
                </span>
                <span class="meta-item">
                  <Icon type="person"></Icon>
                  {{ contest.created_by && contest.created_by.username ? contest.created_by.username : "Unknown" }}
                </span>
              </div>
              </Col>

              <!-- Tags/Action -->
              <Col :span="8" class="action-col">
              <div class="tags-group">
                <span class="nexus-tag purple">{{ contest.rule_type }}</span>
                <span class="nexus-tag" :class="getStatusColor(contest.status)">
                  {{ statusLabel(contest.status) }}
                </span>
              </div>
              <Button class="enter-btn">ENTER</Button>
              </Col>
            </Row>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="list-footer">
        <Pagination :total="total" :page-size.sync="limit" @on-change="changeRoute" :current.sync="page"
          :show-sizer="true" @on-page-size-change="changeRoute"></Pagination>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@oj/api'
import { mapGetters } from 'vuex'
import utils from '@/utils/utils'
import Pagination from '@/pages/oj/components/Pagination'
import time from '@/utils/time'
import { CONTEST_STATUS_REVERSE, CONTEST_TYPE } from '@/utils/constants'

const limit = 10

export default {
  name: 'contest-list',
  components: {
    Pagination
  },
  data() {
    return {
      page: 1,
      query: {
        status: '',
        keyword: '',
        rule_type: ''
      },
      limit: limit,
      total: 0,
      rows: '',
      contests: [],
      CONTEST_STATUS_REVERSE: CONTEST_STATUS_REVERSE,
      //      for password modal use
      cur_contest_id: ''
    }
  },
  beforeRouteEnter(to, from, next) {
    api.getContestList(0, limit).then(
      (res) => {
        next((vm) => {
          vm.contests = res.data.data.results
          vm.total = res.data.data.total
        })
      },
      (res) => {
        next()
      }
    )
  },
  methods: {
    init() {
      let route = this.$route.query
      this.query.status = route.status || ''
      this.query.rule_type = route.rule_type || ''
      this.query.keyword = route.keyword || ''
      this.page = parseInt(route.page) || 1
      this.limit = parseInt(route.limit) || 10
      this.getContestList(this.page)
    },
    getContestList(page = 1) {
      let offset = (page - 1) * this.limit
      api.getContestList(offset, this.limit, this.query).then((res) => {
        let contests = res.data.data.results
        // Inject dummy contests for UI/UX validation as requested
        contests = contests.concat(this.generateDummyContests())
        // Sort: Running (0) first, Scheduled (1) in middle, Completed (-1) last
        this.contests = contests.sort((a, b) => {
          const order = { 0: 0, 1: 1, '-1': 2 }
          return (
            (order[String(a.status)] || 999) - (order[String(b.status)] || 999)
          )
        })
        this.total = res.data.data.total
      })
    },
    changeRoute() {
      let query = Object.assign({}, this.query)
      query.page = this.page
      query.limit = this.limit

      this.$router.push({
        name: 'contest-list',
        query: utils.filterEmptyValue(query)
      })
    },
    onRuleChange(rule) {
      this.query.rule_type = rule
      this.page = 1
      this.changeRoute()
    },
    onStatusChange(status) {
      this.query.status = status
      this.page = 1
      this.changeRoute()
    },
    goContest(contest) {
      this.cur_contest_id = contest.id
      if (
        contest.contest_type !== CONTEST_TYPE.PUBLIC &&
        !this.isAuthenticated
      ) {
        this.$error(this.$i18n.t('m.Please_login_first'))
        this.$store.dispatch('changeModalStatus', { visible: true })
      } else {
        this.$router.push({
          name: 'contest-details',
          params: { contestID: contest.id }
        })
      }
    },

    getDuration(startTime, endTime) {
      return time.duration(startTime, endTime)
    },
    statusLabel(statusCode) {
      // Map internal statuses to requested wording
      // 0 -> Running, 1 -> Scheduled, -1 -> Completed
      const map = {
        0: 'Running',
        1: 'Scheduled',
        '-1': 'Completed'
      }
      return map[String(statusCode)] || 'Scheduled'
    },
    getContestStatusLabel(status) {
      return this.$t('m.' + this.CONTEST_STATUS_REVERSE[status].name.replace(/ /g, '_'))
    },
    getStatusColor(status) {
      if (status == '0') return 'green'
      if (status == '1') return 'purple'
      if (status == '-1') return 'red'
      return ''
    },
    generateDummyContests() {
      // Create 6 dummy contests with question id cb102 to test UI
      const now = new Date()
      const pad = (n) => (n < 10 ? '0' + n : '' + n)
      const addDays = (d, days) => new Date(d.getTime() + days * 86400000)
      const mkTime = (d) =>
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
          d.getHours()
        )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
      const statuses = ['0', '1', '-1', '1', '0', '-1']
      const rules = ['ACM', 'OI']
      const list = []
      for (let i = 0; i < 6; i++) {
        const start = addDays(now, -i)
        const end = addDays(start, 3)
        list.push({
          id: `dummy-${i}`,
          title: `CB102 Practice Contest #${i + 1}`,
          contest_type: 'Public',
          status: statuses[i % statuses.length],
          start_time: mkTime(start),
          end_time: mkTime(end),
          rule_type: rules[i % rules.length],
          created_by: { username: 'cb102-author' },
          question_id: 'CB102'
        })
      }
      return list
    }
  },
  computed: {
    ...mapGetters(['isAuthenticated', 'user'])
  },
  watch: {
    $route(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.init()
      }
    }
  }
}
</script>
<style lang="less" scoped>
@import '../../../../styles/nexus-theme.less';

.contest-list-wrapper {
  padding: 20px;
  min-height: 80vh;
  display: flex;
  justify-content: center;
}

.main-list-container {
  width: 100%;
  max-width: 1200px;
  /* Constrain width for elegance */
  padding: 30px;
}

/* --- Header Section --- */
.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding-bottom: 20px;

  h1 {
    font-size: 28px;
    margin: 0;
  }

  .filter-controls {
    display: flex;
    gap: 15px;
    align-items: center;
  }
}

.nexus-filter-btn {
  color: @nexus-text-secondary;
  cursor: pointer;
  font-size: 14px;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.05);
  }

  i {
    margin-left: 6px;
  }
}

.search-input {
  width: 200px;
}

/* --- Contest List --- */
.contest-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contest-row {
  position: relative;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;

  /* Status Indicator Line */
  .status-indicator {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: @nexus-text-disabled;

    &.status-0 {
      background: @nexus-green;
      box-shadow: 0 0 10px @nexus-green;
    }

    /* Running */
    &.status-1 {
      background: @nexus-purple;
    }

    /* Scheduled */
    &.status--1 {
      background: @nexus-red;
    }

    /* Ended */
  }

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.1);
    transform: translateX(4px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);

    .enter-btn {
      opacity: 1;
      transform: translateX(0);
    }
  }
}

.row-inner {
  padding-left: 12px;
  /* Space for status line */
}

/* Trophy Icon */
.trophy-box {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle, rgba(255, 215, 0, 0.1) 0%, transparent 70%);
  border-radius: 50%;

  img {
    height: 32px;
    filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.5));
  }
}

/* Info Column */
.contest-title {
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 10px;

  .lock-icon {
    color: @nexus-red;
    font-size: 16px;
  }
}

.meta-info {
  display: flex;
  gap: 20px;
  font-size: 13px;
  color: @nexus-text-secondary;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 6px;

    i {
      color: @nexus-primary;
      opacity: 0.8;
    }
  }
}

/* Action Column */
.action-col {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
}

.tags-group {
  display: flex;
  gap: 8px;
}

.enter-btn {
  opacity: 0;
  transform: translateX(10px);
  transition: all 0.3s ease;
  background: transparent;
  border: 1px solid @nexus-green;
  color: @nexus-green;
  font-weight: 700;
  letter-spacing: 1px;
  border-radius: 4px;

  &:hover {
    background: @nexus-green;
    color: #000;
    box-shadow: 0 0 15px rgba(74, 222, 128, 0.4);
  }
}

/* Responsive */
@media screen and (max-width: 768px) {
  .list-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;

    .filter-controls {
      flex-wrap: wrap;
      width: 100%;
    }

    .search-input {
      width: 100%;
    }
  }

  .row-inner {
    flex-direction: column;
    align-items: flex-start;
  }

  .icon-col {
    display: none;
  }

  .info-col,
  .action-col {
    width: 100%;
    margin-bottom: 15px;
  }

  .action-col {
    justify-content: space-between;
  }

  .enter-btn {
    opacity: 1;
    transform: none;
  }
}
</style>
