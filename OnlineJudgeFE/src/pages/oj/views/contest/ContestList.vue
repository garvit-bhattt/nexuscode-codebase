<template>
  <div class="contest-page">
    <!-- Hero Section with Trophy -->
    <div class="hero-section">
      <div class="hero-trophy">
        <TrophyIcon :size="140" glow />
      </div>
      <h1 class="hero-title">
        <span class="gradient-text">NexusCode</span> Contests
      </h1>
      <p class="hero-subtitle">Compete biweekly. Improve your skills. See your ranking!</p>
    </div>

    <!-- Featured Contests (Running & Upcoming) -->
    <div class="featured-section" v-if="featuredContests.length > 0">
      <div class="featured-grid">
        <div v-for="(contest, index) in featuredContests" :key="'featured-' + contest.id" class="featured-card"
          :class="{ 'running': contest.status == 0, 'upcoming': contest.status == 1 }" @click="goContest(contest)">
          <!-- Background Pattern -->
          <div class="card-pattern" :class="'pattern-' + (index % 3)"></div>

          <!-- Card Content -->
          <div class="card-content">
            <!-- Status Badge -->
            <div class="card-status">
              <span v-if="contest.status == 0" class="live-badge">
                <span class="live-dot"></span> LIVE
              </span>
              <span v-else class="countdown-badge">
                <Icon type="ios-time-outline" /> {{ getCountdown(contest.start_time) }}
              </span>
              <span v-if="contest.platform_type === 'Desktop Only'" class="platform-badge desktop">
                <Icon type="md-desktop" /> App Only
              </span>
            </div>

            <!-- Contest Info -->
            <h3 class="card-title">{{ contest.title }}</h3>
            <p class="card-time">
              {{ formatContestTime(contest.start_time) }}
            </p>

            <!-- Tags -->
            <div class="card-tags">
              <span class="tag rule-tag">{{ contest.rule_type }}</span>
              <span v-if="isParticipated(contest.id)" class="tag participated-tag">
                <Icon type="ios-checkmark-circle" /> Joined
              </span>
            </div>
          </div>

          <!-- Calendar Icon -->
          <div class="calendar-icon" @click.stop="addToCalendar(contest)">
            <Icon type="ios-calendar-outline" />
          </div>
        </div>
      </div>
    </div>

    <!-- Tabs Section -->
    <div class="tabs-section">
      <div class="tabs-header">
        <div class="tabs-nav">
          <button class="tab-btn" :class="{ active: activeTab === 'all' }" @click="activeTab = 'all'">
            All Contests
          </button>
          <button class="tab-btn" :class="{ active: activeTab === 'my' }" @click="activeTab = 'my'"
            v-if="isAuthenticated">
            My Contests
          </button>
        </div>

        <!-- Filters -->
        <div class="filter-group">
          <Dropdown @on-click="onRuleChange" trigger="click" class="filter-dropdown">
            <button class="filter-btn">
              {{ query.rule_type || 'Rule' }}
              <Icon type="ios-arrow-down" />
            </button>
            <Dropdown-menu slot="list">
              <Dropdown-item name="">All</Dropdown-item>
              <Dropdown-item name="OI">OI</Dropdown-item>
              <Dropdown-item name="ACM">ACM</Dropdown-item>
            </Dropdown-menu>
          </Dropdown>

          <Input v-model="query.keyword" @on-enter="changeRoute" icon="ios-search" placeholder="Search..."
            class="search-box" />
        </div>
      </div>

      <!-- Contest List -->
      <div class="contests-list">
        <div v-if="displayedContests.length === 0" class="empty-state">
          <TrophyIcon :size="80" style="opacity: 0.3; margin-bottom: 16px" />
          <p>No contests found</p>
        </div>

        <div v-for="contest in displayedContests" :key="contest.id" class="contest-item"
          :class="{ 'participated': isParticipated(contest.id) }" @click="goContest(contest)">
          <!-- Left: Status Indicator -->
          <div class="status-bar" :class="getStatusClass(contest.status)"></div>

          <!-- Contest Image/Icon -->
          <div class="contest-icon">
            <div class="icon-wrapper" :class="getStatusClass(contest.status)">
              <TrophyIcon :size="36" />
            </div>
          </div>

          <!-- Contest Details -->
          <div class="contest-details">
            <div class="contest-main">
            <h4 class="contest-name">
                {{ contest.title }}
                <Icon v-if="contest.contest_type !== 'Public'" type="ios-lock" class="lock-icon" />
                <Icon v-if="contest.platform_type === 'Desktop Only'" type="md-desktop" class="desktop-icon"
                  title="Desktop App Only" />
              </h4>
              <div class="contest-meta">
                <span class="meta-item">
                  <Icon type="ios-calendar-outline" />
                  {{ contest.start_time | localtime("MMM DD, YYYY") }}
                </span>
                <span class="meta-item">
                  <Icon type="ios-time-outline" />
                  {{ getDuration(contest.start_time, contest.end_time) }}
                </span>
              </div>
            </div>

            <!-- Right Side: Tags & Status -->
            <div class="contest-actions">
              <span class="tag" :class="contest.rule_type.toLowerCase()">{{ contest.rule_type }}</span>
              <span class="status-tag" :class="getStatusClass(contest.status)">
                {{ getStatusLabel(contest.status) }}
              </span>
              <span v-if="isParticipated(contest.id)" class="participated-badge">
                <Icon type="ios-checkmark-circle" /> Participated
              </span>
              <!-- Practice button for ended contests -->
              <button v-if="contest.status == -1" class="practice-btn-small" @click.stop="goContest(contest)">
                <Icon type="ios-play" /> Practice
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="pagination-wrapper" v-if="total > limit">
        <Button type="primary" @click="handleNextPage" :disabled="(page * limit) >= total" class="next-page-btn">
          Next Page <Icon type="chevron-right"></Icon>
        </Button>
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
import { CONTEST_TYPE } from '@/utils/constants'

export default {
  name: 'ContestList',
  components: {
    Pagination,
    TrophyIcon: () => import('@oj/components/TrophyIcon.vue')
  },
  data() {
    return {
      activeTab: 'all',
      page: 1,
      limit: 70,
      total: 0,
      query: {
        status: '',
        keyword: '',
        rule_type: ''
      },
      contests: [],
      userAttempts: [], // Contest IDs user has participated in
      countdownTimers: {}
    }
  },
  computed: {
    ...mapGetters(['isAuthenticated', 'user']),

    // Featured = Running (0) + Upcoming (1), max 4
    featuredContests() {
      return this.contests
        .filter(c => c.status == 0 || c.status == 1)
        .sort((a, b) => a.status - b.status) // Running first
        .slice(0, 4)
    },

    // Display based on active tab
    displayedContests() {
      let list = this.contests

      // If "My Contests" tab, filter to participated only
      if (this.activeTab === 'my') {
        list = list.filter(c => this.isParticipated(c.id))
      }

      // For All tab, show past contests (exclude featured which are shown above)
      if (this.activeTab === 'all') {
        list = list.filter(c => c.status == -1)
      }

      return list
    }
  },
  beforeRouteEnter(to, from, next) {
    api.getContestList(0, 50).then(
      res => {
        next(vm => {
          vm.contests = res.data.data.results
          vm.total = res.data.data.total
          vm.loadUserAttempts()
        })
      },
      () => next()
    )
  },
  mounted() {
    this.startCountdownUpdater()
  },
  beforeDestroy() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval)
    }
  },
  methods: {
    init() {
      let route = this.$route.query
      this.query.status = route.status || ''
      this.query.rule_type = route.rule_type || ''
      this.query.keyword = route.keyword || ''
      this.page = parseInt(route.page) || 1
      this.limit = parseInt(route.limit) || 70
      this.getContestList()
    },

    getContestList() {
      let offset = (this.page - 1) * this.limit
      api.getContestList(offset, this.limit, this.query).then(res => {
        this.contests = res.data.data.results
        this.total = res.data.data.total
        this.$store.dispatch('changeDomTitle', {
          title: 'Contests',
          description: 'Compete in high-stakes coding contests on NexusCode. Solve algorithm challenges, track your ranking in real-time, and join the elite ranks of top programmers.'
        })
      })
    },

    handleNextPage() {
      this.page++
      this.changeRoute()
    },

    loadUserAttempts() {
      if (!this.isAuthenticated) return
      api.getContestUserAttempts().then(res => {
        // Extract contest IDs from attempts
        if (res.data.data) {
          this.userAttempts = res.data.data.map(a => a.contest_id || a.contest)
        }
      }).catch(() => { })
    },

    isParticipated(contestId) {
      return this.userAttempts.includes(contestId)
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

    goContest(contest) {
      if (contest.contest_type !== CONTEST_TYPE.PUBLIC && !this.isAuthenticated) {
        this.$error(this.$i18n.t('m.Please_login_first'))
        this.$router.push({
          name: 'login',
          query: { redirect: this.$route.fullPath }
        })
      } else {
        this.$router.push({
          name: 'contest-details',
          params: { contestID: contest.id }
        })
      }
    },

    getDuration(start, end) {
      return time.duration(start, end)
    },

    getStatusLabel(status) {
      const labels = { 0: 'Running', 1: 'Upcoming', '-1': 'Ended' }
      return labels[String(status)] || 'Unknown'
    },

    getStatusClass(status) {
      const classes = { 0: 'running', 1: 'upcoming', '-1': 'ended' }
      return classes[String(status)] || ''
    },

    formatContestTime(dateStr) {
      const d = new Date(dateStr)
      const options = { weekday: 'long', hour: '2-digit', minute: '2-digit' }
      return d.toLocaleDateString('en-US', options)
    },

    getCountdown(dateStr) {
      const now = new Date()
      const target = new Date(dateStr)
      const diff = target - now

      if (diff <= 0) return 'Starting...'

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

      if (days > 0) return `Starts in ${days}d ${hours}h`
      if (hours > 0) return `Starts in ${hours}h ${mins}m`
      return `Starts in ${mins}m`
    },

    startCountdownUpdater() {
      this.countdownInterval = setInterval(() => {
        this.$forceUpdate()
      }, 60000) // Update every minute
    },

    addToCalendar(contest) {
      // Create Google Calendar URL
      const title = encodeURIComponent(contest.title)
      const start = new Date(contest.start_time).toISOString().replace(/-|:|\.\d+/g, '')
      const end = new Date(contest.end_time).toISOString().replace(/-|:|\.\d+/g, '')
      const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}`
      window.open(url, '_blank')
    }
  },
  watch: {
    $route() {
      this.init()
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../../../styles/theme.less';

/* CONTEST LIST — TERRACOTTA FORGE */

.contest-page {
  min-height: 100vh;
  padding: 0 20px 40px;
  max-width: 1200px;
  margin: 0 auto;
}

.hero-section {
  text-align: center;
  padding: 100px 0 48px;

  .hero-trophy { margin-bottom: 20px; }

  .hero-title {
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-size: 42px;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.02em;
    color: var(--nexus-text-primary);
    margin-bottom: 12px;

    .gradient-text {
      color: var(--nexus-primary);
    }
  }

  .hero-subtitle {
    color: var(--nexus-text-secondary);
    font-size: 15px;
    font-family: var(--font-body, 'JetBrains Mono', monospace);
  }
}

.featured-section { margin-bottom: 40px; }

.featured-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.featured-card {
  position: relative;
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border-solid);
  box-shadow: var(--nexus-shadow-brutal);
  padding: 28px;
  cursor: pointer;
  overflow: hidden;
  transition: var(--nexus-transition);
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  &::before {
    content: '';
    position: absolute;
    top: 0; left: 0;
    width: 4px; height: 100%;
    background: var(--nexus-border-solid);
    transition: var(--nexus-transition);
  }

  &:hover {
    transform: translate(-4px, -4px);
    box-shadow: var(--nexus-shadow-brutal-hover);
    border-color: var(--nexus-primary);
    &::before { background: var(--nexus-primary); }
  }

  &.running {
    border-color: var(--nexus-success);
    &::before { background: var(--nexus-success); }
  }

  &.upcoming {
    border-color: var(--nexus-primary);
    &::before { background: var(--nexus-primary); }
  }
}

.card-pattern {
  position: absolute;
  top: 0; right: 0;
  width: 40%; height: 100%;
  opacity: 0.04;
  pointer-events: none;
  background-image: repeating-linear-gradient(
    -45deg,
    var(--nexus-primary) 0px,
    var(--nexus-primary) 1px,
    transparent 1px,
    transparent 8px
  );
}

.card-content { position: relative; z-index: 1; }

.card-status {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;

  .live-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(239, 68, 68, 0.15);
    color: var(--nexus-danger);
    border: var(--nexus-border-width) solid var(--nexus-danger);
    padding: 4px 12px;
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;

    .live-dot {
      width: 6px;
      height: 6px;
      background: var(--nexus-danger);
      border-radius: 50%;
      animation: forge-pulse 1.5s infinite;
    }
  }

  .countdown-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--nexus-text-secondary);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 13px;
  }
}

@keyframes forge-pulse {
  50% { opacity: 0.3; transform: scale(1.3); }
}

.platform-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border: var(--nexus-border-width) solid var(--nexus-border);
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--nexus-text-secondary);
}

.desktop-icon {
  margin-left: 6px;
  color: var(--nexus-text-secondary);
  font-size: 16px;
  vertical-align: middle;
}

.card-title {
  font-family: var(--font-subheading, 'Inter', sans-serif);
  font-size: 18px;
  font-weight: 700;
  color: var(--nexus-text-primary);
  margin-bottom: 8px;
  line-height: 1.3;
}

.card-time {
  color: var(--nexus-text-secondary);
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 12px;
  margin-bottom: 14px;
}

.card-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  .tag {
    padding: 4px 10px;
    border: var(--nexus-border-width) solid var(--nexus-border);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--nexus-text-secondary);
  }

  .rule-tag {
    border-color: var(--nexus-primary);
    color: var(--nexus-primary);
    background: rgba(var(--nexus-primary-rgb), 0.08);
  }

  .participated-tag {
    border-color: var(--nexus-success);
    color: var(--nexus-success);
    background: rgba(74, 222, 128, 0.08);
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.calendar-icon {
  position: absolute;
  top: 14px; right: 14px;
  width: 32px; height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: var(--nexus-border-width) solid var(--nexus-border);
  cursor: pointer;
  transition: var(--nexus-transition);

  i { font-size: 16px; color: var(--nexus-text-secondary); }

  &:hover {
    border-color: var(--nexus-primary);
    i { color: var(--nexus-primary); }
    transform: translate(-1px, -1px);
    box-shadow: 2px 2px 0px rgba(var(--nexus-primary-rgb), 0.3);
  }
}

.tabs-section {
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border-solid);
  box-shadow: var(--nexus-shadow-brutal);
  padding: 24px;
}

.tabs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: var(--nexus-border-width) solid var(--nexus-border);
  flex-wrap: wrap;
  gap: 16px;
}

.tabs-nav { display: flex; gap: 6px; }

.tab-btn {
  background: transparent;
  border: var(--nexus-border-width) solid var(--nexus-border);
  color: var(--nexus-text-secondary);
  padding: 8px 20px;
  cursor: pointer;
  font-family: var(--font-subheading, 'Inter', sans-serif);
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: var(--nexus-transition);

  &:hover {
    border-color: var(--nexus-primary);
    color: var(--nexus-primary);
    background: rgba(var(--nexus-primary-rgb), 0.08);
  }

  &.active {
    background: var(--nexus-primary);
    border-color: var(--nexus-primary-dark);
    color: var(--nexus-bg);
    box-shadow: 3px 3px 0px rgba(0, 0, 0, 0.5);
  }
}

.filter-group { display: flex; gap: 10px; align-items: center; }

.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: var(--nexus-border-width) solid var(--nexus-border);
  color: var(--nexus-text-secondary);
  padding: 8px 14px;
  cursor: pointer;
  font-family: var(--font-subheading, 'Inter', sans-serif);
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  transition: var(--nexus-transition);

  &:hover {
    border-color: var(--nexus-primary);
    color: var(--nexus-primary);
    background: rgba(var(--nexus-primary-rgb), 0.08);
  }
}

.search-box { width: 180px; }

.contests-list { display: flex; flex-direction: column; gap: 10px; }

.empty-state {
  text-align: center;
  padding: 60px 0;
  color: var(--nexus-text-secondary);

  p {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 13px;
    margin-top: 12px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
}

.contest-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  background: transparent;
  border: var(--nexus-border-width) solid var(--nexus-border);
  cursor: pointer;
  transition: var(--nexus-transition);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0; top: 0;
    width: 3px; height: 0%;
    background: var(--nexus-primary);
    transition: height 0.25s ease;
  }

  &:hover {
    background: var(--nexus-surface-hover);
    border-color: var(--nexus-primary);
    transform: translateX(4px);
    &::before { height: 100%; }
  }

  &.participated {
    border-left: var(--nexus-border-width) solid var(--nexus-success);
  }
}

.status-bar {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 3px;

  &.running { background: var(--nexus-success); }
  &.upcoming { background: var(--nexus-primary); }
  &.ended { background: var(--nexus-text-muted); }
}

.contest-icon {
  flex-shrink: 0;

  .icon-wrapper {
    width: 44px; height: 44px;
    border: var(--nexus-border-width) solid var(--nexus-border);
    display: flex;
    align-items: center;
    justify-content: center;

    &.running { border-color: var(--nexus-success); }
    &.upcoming { border-color: var(--nexus-primary); }
    &.ended { border-color: var(--nexus-text-muted); opacity: 0.5; }
  }
}

.contest-details {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.contest-main { flex: 1; }

.contest-name {
  font-family: var(--font-subheading, 'Inter', sans-serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--nexus-text-primary);
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 8px;

  .lock-icon { color: var(--nexus-danger); font-size: 14px; }
}

.contest-meta {
  display: flex;
  gap: 14px;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 4px;
    color: var(--nexus-text-secondary);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 12px;
  }
}

.contest-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

.tag {
  padding: 3px 10px;
  border: var(--nexus-border-width) solid var(--nexus-border);
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--nexus-text-secondary);

  &.acm { border-color: var(--nexus-primary); color: var(--nexus-primary); }
  &.oi { border-color: var(--nexus-info); color: var(--nexus-info); }
}

.status-tag {
  padding: 3px 10px;
  border: var(--nexus-border-width) solid;
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  &.running { border-color: var(--nexus-success); color: var(--nexus-success); }
  &.upcoming { border-color: var(--nexus-primary); color: var(--nexus-primary); }
  &.ended { border-color: var(--nexus-text-muted); color: var(--nexus-text-muted); }
}

.participated-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--nexus-success);
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}

.practice-btn-small {
  display: flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  border: var(--nexus-border-width) solid var(--nexus-primary);
  color: var(--nexus-primary);
  padding: 5px 12px;
  font-family: var(--font-subheading, 'Inter', sans-serif);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: var(--nexus-transition);

  &:hover {
    background: var(--nexus-primary);
    color: var(--nexus-bg);
    transform: translate(-1px, -1px);
    box-shadow: 2px 2px 0px rgba(var(--nexus-primary-rgb), 0.5);
  }
}

.pagination-wrapper { margin-top: 24px; display: flex; justify-content: center; }

.next-page-btn {
  font-family: var(--font-subheading, 'Inter', sans-serif) !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.05em !important;
  border-radius: 0 !important;
}

@media screen and (max-width: 768px) {
  .hero-section { padding: 50px 0 30px; .hero-title { font-size: 28px; } }
  .featured-grid { grid-template-columns: 1fr; }
  .tabs-header { flex-direction: column; align-items: flex-start; }
  .filter-group { width: 100%; }
  .search-box { flex: 1; }
  .contest-item {
    flex-direction: column;
    align-items: flex-start;
    .contest-details { flex-direction: column; align-items: flex-start; width: 100%; }
    .contest-actions { margin-top: 8px; }
  }
}


</style>
