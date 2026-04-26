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

.contest-page {
  min-height: 100vh;
  padding: 0 20px 40px;
  max-width: 1200px;
  margin: 0 auto;
}

/* ========== Hero Section ========== */
.hero-section {
  text-align: center;
  padding: 100px 0 40px;

  .hero-trophy {
    margin-bottom: 20px;

    .trophy-img {
      height: 100px;
      filter: drop-shadow(0 0 30px rgba(255, 193, 7, 0.4));
      animation: float 3s ease-in-out infinite;
    }
  }

  .hero-title {
    font-size: 42px;
    font-weight: 700;
    margin-bottom: 12px;

    .gradient-text {
      background: linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  }

  .hero-subtitle {
    color: @nexus-text-secondary;
    font-size: 16px;
  }
}

@keyframes float {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-10px);
  }
}

/* ========== Featured Cards ========== */
.featured-section {
  margin-bottom: 50px;
}

.featured-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.featured-card {
  position: relative;
  background: var(--nexus-surface);
  backdrop-filter: blur(var(--nexus-blur));
  -webkit-backdrop-filter: blur(var(--nexus-blur));
  border: 1px solid var(--nexus-border);
  box-shadow: var(--nexus-ring);
  border-radius: var(--nexus-radius-lg);
  padding: 32px;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.2, 0, 0.2, 1);
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  &:hover {
    background: var(--nexus-surface-hover);
    transform: translateY(-4px) scale(1.02);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), var(--nexus-ring-hover);
    border-color: rgba(0, 242, 255, 0.3);
  }

  &.running {
    border-color: rgba(0, 242, 255, 0.25); /* Cyan tint */

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background: linear-gradient(90deg, var(--nexus-cyan), transparent);
    }

    &:hover {
      box-shadow: 0 0 30px rgba(0, 242, 255, 0.15);
    }
  }
}



.card-pattern {
  position: absolute;
  top: 0;
  right: 0;
  width: 50%;
  height: 100%;
  opacity: 0.1;
  pointer-events: none;

  &.pattern-0 {
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234ade80' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  }

  &.pattern-1 {
    background: url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%236366f1' fill-opacity='0.4'%3E%3Cpath d='M0 20L20 0v20H0zm20 0v20H0L20 20zm0 0L40 0v20H20zm0 0v20h20L20 20z'/%3E%3C/g%3E%3C/svg%3E");
  }

  &.pattern-2 {
    background: url("data:image/svg+xml,%3Csvg width='52' height='26' viewBox='0 0 52 26' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2322d3ee' fill-opacity='0.4'%3E%3Cpath d='M10 10c0-2.21-1.79-4-4-4-3.314 0-6-2.686-6-6h2c0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4v2c-3.314 0-6-2.686-6-6 0-2.21-1.79-4-4-4-3.314 0-6-2.686-6-6zm25.464-1.95l8.486 8.486-1.414 1.414-8.486-8.486 1.414-1.414z' /%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  }
}

.card-content {
  position: relative;
  z-index: 1;
}

.card-status {
  margin-bottom: 16px;

  .live-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;

    .live-dot {
      width: 6px;
      height: 6px;
      background: #ef4444;
      border-radius: 50%;
      animation: pulse 1.5s infinite;
    }
  }

  .countdown-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: @nexus-text-secondary;
    font-size: 13px;

    i {
      font-size: 16px;
    }
  }
}

@keyframes pulse {

  50% {
    opacity: 0.4;
  }
}

.platform-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  margin-left: 8px;

  &.desktop {
    background: rgba(99, 102, 241, 0.2);
    color: #818cf8;
    border: 1px solid rgba(99, 102, 241, 0.3);
  }
}

.desktop-icon {
  margin-left: 8px;
  color: #818cf8;
  font-size: 18px;
  vertical-align: middle;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
  line-height: 1.3;
}

.card-time {
  color: @nexus-text-secondary;
  font-size: 13px;
  margin-bottom: 16px;
}

.card-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  .tag {
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 500;
  }

  .rule-tag {
    background: rgba(99, 102, 241, 0.2);
    color: #818cf8;
  }

  .participated-tag {
    background: rgba(74, 222, 128, 0.2);
    color: @nexus-green;
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.calendar-icon {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;

  i {
    font-size: 18px;
    color: @nexus-text-secondary;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.1);

    i {
      color: #fff;
    }
  }
}

/* ========== Tabs Section ========== */
.tabs-section {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(@nexus-blur);
  -webkit-backdrop-filter: blur(@nexus-blur);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 24px;
}

.tabs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  flex-wrap: wrap;
  gap: 16px;
}

.tabs-nav {
  display: flex;
  gap: 8px;
}

.tab-btn {
  background: transparent;
  border: none;
  color: @nexus-text-secondary;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.05);
  }

  &.active {
    background: @nexus-primary;
    color: #fff;
  }
}

.filter-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: @nexus-text-secondary;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;

  &:hover {
    border-color: rgba(255, 255, 255, 0.2);
    color: #fff;
  }
}

.search-box {
  width: 180px;
}

/* ========== Contest List ========== */
.contests-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty-state {
  text-align: center;
  padding: 60px 0;
  color: @nexus-text-secondary;

  i {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.3;
  }

  p {
    font-size: 16px;
  }
}

.contest-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px 24px;
  background: var(--nexus-surface);
  backdrop-filter: blur(var(--nexus-blur));
  -webkit-backdrop-filter: blur(var(--nexus-blur));
  border: 1px solid var(--nexus-border);
  box-shadow: var(--nexus-ring);
  border-radius: var(--nexus-radius-lg);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.2, 0, 0.2, 1);
  position: relative;
  overflow: hidden;

  &:hover {
    background: var(--nexus-surface-hover);
    box-shadow: var(--nexus-ring-hover);
    transform: translateX(6px);
  }

  &.participated {
    border-left: 4px solid var(--nexus-accent);
  }
}


.status-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;

  &.running {
    background: @nexus-green;
  }

  &.upcoming {
    background: @nexus-primary;
  }

  &.ended {
    background: @nexus-text-disabled;
  }
}

.contest-icon {
  flex-shrink: 0;

  .icon-wrapper {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.05);

    img {
      width: 28px;
      height: 28px;
      opacity: 0.8;
    }

    &.running {
      background: rgba(74, 222, 128, 0.1);

      img {
        opacity: 1;
        filter: drop-shadow(0 0 4px rgba(74, 222, 128, 0.5));
      }
    }

    &.upcoming {
      background: rgba(99, 102, 241, 0.1);
    }
  }
}

.contest-details {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.contest-main {
  flex: 1;
}

.contest-name {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;

  .lock-icon {
    color: @nexus-red;
    font-size: 14px;
  }
}

.contest-meta {
  display: flex;
  gap: 16px;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 5px;
    color: @nexus-text-secondary;
    font-size: 13px;

    i {
      font-size: 14px;
      opacity: 0.7;
    }
  }
}

.contest-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.tag {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;

  &.acm {
    background: rgba(168, 85, 247, 0.2);
    color: #a855f7;
  }

  &.oi {
    background: rgba(34, 211, 238, 0.2);
    color: #22d3ee;
  }
}

.status-tag {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;

  &.running {
    background: rgba(74, 222, 128, 0.2);
    color: @nexus-green;
  }

  &.upcoming {
    background: rgba(99, 102, 241, 0.2);
    color: #818cf8;
  }

  &.ended {
    background: rgba(255, 255, 255, 0.05);
    color: @nexus-text-secondary;
  }
}

.participated-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  color: @nexus-green;
  font-size: 12px;

  i {
    font-size: 14px;
  }
}

.practice-btn-small {
  display: flex;
  align-items: center;
  gap: 4px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  i {
    font-size: 12px;
  }

  &:hover {
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
    transform: translateY(-1px);
  }
}

/* ========== Pagination ========== */
.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

/* ========== Responsive ========== */
@media screen and (max-width: 768px) {
  .hero-section {
    padding: 40px 0 30px;

    .hero-title {
      font-size: 28px;
    }

    .trophy-img {
      height: 70px;
    }
  }

  .featured-grid {
    grid-template-columns: 1fr;
  }

  .tabs-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .filter-group {
    width: 100%;

    .search-box {
      flex: 1;
    }
  }

  .contest-item {
    flex-direction: column;
    align-items: flex-start;

    .contest-details {
      flex-direction: column;
      align-items: flex-start;
      width: 100%;
    }

    .contest-actions {
      margin-top: 12px;
    }
  }
}
</style>
