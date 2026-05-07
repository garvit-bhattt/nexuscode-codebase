<template>
  <div class="problem-list-container" :key="$route.fullPath">
    <div class="page-content">
      <!-- Left Column: Problem List & Filters -->
      <div class="main-column nexus-glass-card">
        <div class="glass-inner-padding">
          <!-- Top Topic Buttons -->
          <div class="topic-bar">
            <div class="topic-scroll-container">
              <button :class="['topic-btn', { active: activeTopic === '' }]" @click="setTopic('')">
                All Topics
              </button>
              <button :class="['topic-btn', { active: activeTopic === 'Algorithms' }]" @click="setTopic('Algorithms')">
                Algorithms
              </button>
              <button :class="['topic-btn', { active: activeTopic === 'Databases' }]" @click="setTopic('Databases')">
                Databases
              </button>
            </div>
          </div>

          <!-- Grouped Tags -->
          <div class="grouped-tag-section" v-if="tagList.length">
            <!-- Step Tags -->
            <div class="tag-group steps-group" v-if="groupedTags.Steps.length">
              <div class="tag-cloud">
                <button v-for="tag in groupedTags.Steps" :key="tag.name"
                  :class="['nexus-glass-pill', 'step-pill', { active: query.tag === tag.name }]"
                  @click="filterByTag(tag.name)">
                  <span class="pill-dot"></span>
                  {{ tag.displayName }}
                </button>
              </div>
            </div>

            <!-- Topic Tags (Disabled for now)
            <div class="tag-group topics-group" v-if="groupedTags.Topics.length">
              <div class="group-header">
                <div class="header-line"></div>
                <span class="group-label">TOPIC FILTERS</span>
              </div>
              <div class="tag-cloud">
                <button v-for="tag in groupedTags.Topics" :key="tag.name"
                  :class="['nexus-glass-pill', 'topic-pill', { active: query.tag === tag.name }]"
                  @click="filterByTag(tag.name)">
                  {{ tag.displayName }}
                </button>
              </div>
            </div>
            -->

            <button v-if="query.tag" class="tag-pill-sm clear-tag-global" @click="filterByTag('')">
              ✕ Clear Filter: {{ query.tag }}
            </button>
          </div>

          <!-- Filter Controls -->
          <div class="filter-row">
            <div class="left-filters">
              <Dropdown trigger="click" @on-click="handleSortCommand" placement="bottom-start">
                <div class="sort-trigger">
                  <SortIcon :size="20" class="sort-icon" />
                  <span class="sort-label">Sort By</span>
                </div>
                <DropdownMenu slot="list" class="nexus-dropdown-menu">
                  <DropdownItem name="difficulty" :class="{ active: currentSort === 'difficulty' }">Difficulty
                  </DropdownItem>
                  <DropdownItem name="solved" :class="{ active: currentSort === 'solved' }">Solved</DropdownItem>
                  <DropdownItem name="unsolved" :class="{ active: currentSort === 'unsolved' }">Unsolved</DropdownItem>
                  <DropdownItem name="default" :class="{ active: currentSort === 'default' }">Default</DropdownItem>
                </DropdownMenu>
              </Dropdown>

              <Button type="primary" @click="pickone" class="nexus-btn-primary pick-one-btn">
                <Icon type="shuffle"></Icon> Pick One
              </Button>
            </div>

            <div class="right-controls">
              <div class="limit-cycle-picker">
                <button class="cycle-btn" @click="cycleLimit">
                  <span class="limit-val">{{ query.limit }}</span>
                  <span class="limit-unit">per page</span>
                </button>
              </div>
              <Button :icon="viewMode === 'list' ? 'grid' : 'navicon-round'"
                @click="viewMode = viewMode === 'list' ? 'card' : 'list'" class="nexus-icon-button view-toggle-btn">
              </Button>
            </div>
          </div>

          <!-- List View -->
          <div v-if="viewMode === 'list'" class="problem-list-view nexus-table-container">
            <div class="nexus-grid-table">
              <!-- Header -->
              <div class="nexus-grid-header">
                <div class="col-status">Status</div>
                <div class="col-title">Title</div>
                <div class="col-acceptance">Acceptance</div>
                <div class="col-difficulty">Difficulty</div>
              </div>

              <!-- Rows -->
              <div class="nexus-grid-body">
                <div v-for="problem in filteredProblemList" :key="problem._id" class="nexus-grid-row"
                  @click="toProblem(problem._id)">

                  <!-- Status -->
                  <div class="col-status cell-center">
                    <Icon v-if="problem.my_status === 0" type="checkmark-circled" size="20" class="status-icon success">
                    </Icon>
                    <Icon v-else-if="problem.my_status > 0" type="minus-circled" size="20" class="status-icon warning">
                    </Icon>
                  </div>

                  <!-- Title -->
                  <div class="col-title cell-title">
                    <span class="title-txt">{{ problem.title }}</span>
                    <div v-if="problem.tags && problem.tags.length" class="row-tags">
                      <Tag v-for="tag in problem.tags.slice(0, 3)" :key="tag" class="mini-tag">{{ tag }}</Tag>
                    </div>
                  </div>

                  <!-- Acceptance -->
                  <div class="col-acceptance cell-center">
                    <span class="acc-value">{{ getACRate(problem.accepted_number, problem.submission_number) }}</span>
                  </div>

                  <!-- Difficulty -->
                  <div class="col-difficulty cell-center">
                    <div class="diff-badge" :class="getDifficultyClass(problem.difficulty)">
                      {{ getDifficultyLetter(problem.difficulty) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Card View -->
          <div v-else class="problem-card-view">
            <div class="card-grid">
              <div v-for="problem in filteredProblemList" :key="problem._id" class="problem-card"
                @click="toProblem(problem._id)">
                <div class="card-header">
                  <h3 class="problem-title">{{ problem.title }}</h3>
                  <Tag :color="getDifficultyColor(problem.difficulty)" class="difficulty-tag">
                    {{ problem.difficulty === 'Low' ? 'Easy' : problem.difficulty === 'Mid' ? 'Medium' : 'Hard' }}
                  </Tag>
                </div>
                <div class="card-tags">
                  <Tag v-for="tag in problem.tags.slice(0, 3)" :key="tag" class="tag-pill">{{ tag }}</Tag>
                </div>
                <div class="card-footer">
                  <div class="acceptance">
                    <span class="label">Acceptance:</span>
                    <span class="value">{{ getACRate(problem.accepted_number, problem.submission_number) }}</span>
                  </div>
                  <Button type="primary" size="small" class="solve-btn">Solve Now</Button>
                </div>
              </div>
            </div>
          </div>

          <!-- Premium Nexus Pagination -->
          <div class="nexus-pagination">
            <div class="pagination-left">
              <span class="total-count">Total <strong>{{ total }}</strong> problems</span>
            </div>

            <div class="pagination-center">
              <button class="nav-btn prev" :disabled="query.page === 1" @click="changePage(query.page - 1)">
                <Icon type="ios-arrow-back" />
              </button>

              <div class="page-numbers">
                <button v-for="p in pageNumbers" :key="p"
                  :class="['page-btn', { active: query.page === p, dots: p === '...' }]" :disabled="p === '...'"
                  @click="p !== '...' && changePage(p)">
                  {{ p }}
                </button>
              </div>

              <button class="nav-btn next" :disabled="query.page * query.limit >= total"
                @click="changePage(query.page + 1)">
                <Icon type="ios-arrow-forward" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Sidebar -->
      <div class="sidebar-column">
        <!-- Daily Coding Streak Calendar -->
        <div class="sidebar-widget calendar-widget nexus-glass-card">
          <div class="widget-header">
            <div class="header-content">
              <h3>Daily Streak</h3>
              <Tooltip
                content="Track your daily coding activity. Solve at least one problem each day to maintain your streak!"
                placement="bottom">
                <Icon type="ios-information-circle-outline" size="16"
                  style="color: var(--nexus-text-secondary); cursor: help;"></Icon>
              </Tooltip>
            </div>
            <span class="streak-count">🔥 {{ currentStreak }}</span>
          </div>
          <div class="calendar-placeholder">
            <div class="calendar-nav">
              <Button type="text" size="small" :disabled="!canGoPrev" @click="changeMonth(-1)">
                <Icon type="ios-arrow-back" />
              </Button>
              <span class="view-month">{{ viewMonthDisplay }}</span>
              <Button type="text" size="small" :disabled="!canGoNext" @click="changeMonth(1)">
                <Icon type="ios-arrow-forward" />
              </Button>
            </div>
            <div class="calendar-grid">
              <div v-for="dayData in calendarDays" :key="dayData.day"
                :class="['day-cell', { 'current': dayData.isToday, 'active': dayData.hasActivity }]">
                {{ dayData.day }}
              </div>
            </div>
          </div>
        </div>

        <!-- Trending Companies -->
        <div class="sidebar-widget trending-widget nexus-glass-card">
          <div class="widget-header">
            <h3>Trending Companies</h3>
          </div>
          <div class="search-company">
            <Input placeholder="Search for a company..." icon="ios-search" class="dark-input" />
          </div>
          <div class="company-tags">
            <Tag v-for="(company, index) in ['Google', 'Meta', 'Amazon', 'Microsoft', 'Apple', 'Uber']" :key="company"
              class="trend-tag" :class="'trend-color-' + (index % 5)">
              {{ company }}
            </Tag>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import api from '@oj/api'
import utils from '@/utils/utils'
import { ProblemMixin } from '@oj/components/mixins'
import Pagination from '@oj/components/Pagination'

export default {
  name: 'ProblemList',
  mixins: [ProblemMixin],
  components: {
    Pagination,
    SortIcon: () => import('@oj/components/SortIcon.vue')
  },
  data() {
    return {
      tagList: [],
      problemTableColumns: [
        {
          title: 'Status',
          width: 80,
          align: 'center',
          render: (h, params) => {
            let status = params.row.my_status
            let icon = ''
            let color = 'var(--nexus-primary)' // Default Cyan
            if (status === 0) {
              icon = 'checkmark-circled'
              color = 'var(--nexus-primary)'
            } else if (status > 0) {
              icon = 'minus-circled'
              color = 'var(--nexus-warning)'
            } else {
              return h('div', '')
            }
            return h('Icon', {
              props: { type: icon, size: 20 },
              style: { color: color, textShadow: `0 0 12px ${color}44` }
            })
          }
        },
        {
          title: 'Title',
          minWidth: 250,
          render: (h, params) => {
            return h('div', {
              class: 'problem-title-cell',
              style: { display: 'flex', alignItems: 'center', cursor: 'pointer' },
              on: { click: () => this.toProblem(params.row._id) }
            }, [
              h('span', {
                class: 'id-num',
                style: { marginRight: '12px', color: 'var(--nexus-text-muted)', fontFamily: 'monospace' }
              }, params.row._id + '.'),
              h('span', {
                class: 'title-txt',
                style: { fontWeight: '600', color: 'var(--nexus-text-primary)', fontSize: '15px', fontFamily: '"Inter", sans-serif' }
              }, params.row.title)
            ])
          }
        },
        {
          title: 'Acceptance',
          width: 120,
          render: (h, params) => {
            return h('span', {
              style: { color: 'var(--nexus-text-secondary)', fontSize: '14px' }
            }, this.getACRate(params.row.accepted_number, params.row.submission_number))
          }
        },
        {
          title: 'Difficulty',
          width: 120,
          render: (h, params) => {
            let t = params.row.difficulty
            let className = 'low'
            let text = 'E'
            if (t === 'Mid') {
              className = 'mid'
              text = 'M'
            } else if (t === 'High') {
              className = 'high'
              text = 'H'
            }

            // Status colors from theme
            const colorMap = {
              low: 'var(--nexus-primary)',
              mid: 'var(--nexus-warning)',
              high: 'var(--nexus-danger)'
            }

            const bgMap = {
              low: 'rgba(0, 242, 255, 0.15)',
              mid: 'rgba(255, 204, 0, 0.15)',
              high: 'rgba(255, 62, 62, 0.15)'
            }

            return h('div', {
              style: {
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%'
              }
            }, [
              h('div', {
                style: {
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: colorMap[className],
                  fontWeight: '700',
                  background: bgMap[className],
                  fontSize: '14px',
                  border: `var(--nexus-border-width) solid ${colorMap[className]}`,
                  opacity: '0.9',
                  boxShadow: `0 0 10px ${bgMap[className]}`
                }
              }, text)
            ])
          }
        }
      ],
      problemList: [],
      limit: 70,
      total: 0,
      loadings: {
        table: true,
        tag: true
      },
      routeName: '',
      viewMode: 'list',
      sortBy: 'default',
      currentSort: 'default',
      filterStatus: 'all',
      query: {
        keyword: '',
        difficulty: '',
        tag: '',
        page: 1,
        limit: 10,
        problem_type: ''
      },
      // Calendar data
      calendarDays: [],
      currentStreak: 0,
      submissionDates: new Set(),
      viewDate: new Date(), // Date tracking the month being viewed
      activeTopic: '' // Hardcoded topic filter: '', 'Algorithms', 'Databases'
    }
  },
  mounted() {
    this.init()
    this.viewDate = new Date()
    this.viewDate.setDate(1) // Avoid month jumping issues
    this.initCalendar()
    // Refresh user profile to get latest stats (score, solved count)
    if (this.isAuthenticated) {
      this.$store.dispatch('getProfile')
    }
  },
  methods: {
    init(simulate = false) {

      this.routeName = this.$route.name
      let query = this.$route.query
      this.query.difficulty = query.difficulty || ''
      this.query.keyword = query.keyword || ''
      this.query.tag = query.tag || ''
      this.query.page = parseInt(query.page) || 1
      if (this.query.page < 1) {
        this.query.page = 1
      }
      this.query.limit = parseInt(query.limit) || 10
      this.query.problem_type = query.problem_type || ''
      if (this.query.problem_type === 'SQL') {
        this.activeTopic = 'Databases'
      } else if (this.query.problem_type === 'DSA') {
        this.activeTopic = 'Algorithms'
      } else {
        this.activeTopic = ''
      }
      if (!simulate) {
        this.getTagList()
      }
      this.getProblemList()
    },
    pushRouter() {
      this.$router.push({
        name: 'problem-list',
        query: utils.filterEmptyValue(this.query)
      })
    },
    getProblemList() {
      let offset = (this.query.page - 1) * this.query.limit
      this.loadings.table = true
      api.getProblemList(offset, this.query.limit, this.query).then(res => {
        this.loadings.table = false
        this.total = res.data.data.total
        this.problemList = res.data.data.results
        // Note: addStatusColumn logic is handled in the column render now
      }, res => {
        this.loadings.table = false
      })
    },
    getTagList() {
      api.getProblemTagList().then(res => {
        this.tagList = res.data.data
        this.loadings.tag = false
      }, res => {
        this.loadings.tag = false
      })
    },
    setTopic(topic) {
      this.activeTopic = topic
      if (topic === 'Databases') {
        this.query.problem_type = 'SQL'
      } else if (topic === 'Algorithms') {
        this.query.problem_type = 'DSA'
      } else {
        this.query.problem_type = ''
      }
      this.query.page = 1
      this.pushRouter()
    },
    filterByTag(tagName) {
      this.query.tag = tagName
      this.query.page = 1
      this.pushRouter()
    },
    handleSortCommand(command) {
      this.currentSort = command
      if (command === 'solved') {
        this.filterStatus = 'solved'
        this.query.difficulty = ''
      } else if (command === 'unsolved') {
        this.filterStatus = 'unsolved'
        this.query.difficulty = ''
      } else if (command === 'difficulty') {
        this.filterStatus = 'all'
        // Cycle: Default -> Low -> Mid -> High -> Default
        if (this.query.difficulty === '') {
          this.query.difficulty = 'Low'
        } else if (this.query.difficulty === 'Low') {
          this.query.difficulty = 'Mid'
        } else if (this.query.difficulty === 'Mid') {
          this.query.difficulty = 'High'
        } else {
          this.query.difficulty = ''
        }
      } else {
        this.filterStatus = 'all'
        this.query.difficulty = ''
      }
      this.query.page = 1
      this.pushRouter()
    },
    filterByKeyword() {
      this.query.page = 1
      this.pushRouter()
    },
    handleTagsVisible(value) {
      if (value) {
        this.problemTableColumns.push(
          {
            title: this.$i18n.t('m.Tags'),
            align: 'left',
            minWidth: 200,
            render: (h, params) => {
              let tags = []
              params.row.tags.forEach(tag => {
                tags.push(h('Tag', {
                  props: {
                    color: 'default'
                  },
                  style: {
                    marginRight: '4px',
                    marginBottom: '4px'
                  }
                }, tag))
              })
              return h('div', {
                style: {
                  margin: '8px 0',
                  display: 'flex',
                  flexWrap: 'wrap'
                }
              }, tags)
            }
          })
      } else {
        this.problemTableColumns.splice(this.problemTableColumns.length - 1, 1)
      }
    },
    onReset() {
      this.$router.push({ name: 'problem-list' })
    },
    pickone() {
      api.pickone().then(res => {
        this.$success('Good Luck')
        this.$router.push({ name: 'problem-details', params: { problemID: res.data.data } })
      })
    },
    toProblem(problemID) {
      this.$router.push({ name: 'problem-details', params: { problemID: problemID } })
    },
    getDifficultyColor(difficulty) {
      if (difficulty === 'Low') return 'var(--nexus-primary)'
      if (difficulty === 'Mid') return 'var(--nexus-warning)'
      if (difficulty === 'High') return 'var(--nexus-danger)'
      return 'default'
    },
    initCalendar() {
      // Generate calendar for the viewed month
      const year = this.viewDate.getFullYear()
      const month = this.viewDate.getMonth()
      const daysInMonth = new Date(year, month + 1, 0).getDate()
      const today = new Date()

      this.calendarDays = []
      for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(year, month, day)
        const isToday = day === today.getDate() &&
          month === today.getMonth() &&
          year === today.getFullYear()

        this.calendarDays.push({
          day: day,
          date: dateObj,
          isToday: isToday,
          hasActivity: false
        })
      }

      // Fetch submission activity if user is authenticated
      if (this.isAuthenticated) {
        this.fetchSubmissionActivity()
      }
    },
    changeMonth(delta) {
      const newDate = new Date(this.viewDate)
      newDate.setMonth(newDate.getMonth() + delta)
      this.viewDate = newDate
      this.initCalendar()
    },
    fetchSubmissionActivity() {
      // Fetch user's recent submissions to mark active days
      const params = {
        myself: 1,
        username: this.$store.getters.user.username
      }

      // Increased limit to 250 to cover more historical activity
      api.getSubmissionList(0, 250, params).then(res => {
        const submissions = res.data.data.results
        const viewMonth = this.viewDate.getMonth()
        const viewYear = this.viewDate.getFullYear()

        // Process submissions to find unique days for the viewed month
        const activeDates = new Set()
        submissions.forEach(sub => {
          if (sub.result === 0) { // Accepted
            const subDate = new Date(sub.create_time)
            if (subDate.getMonth() === viewMonth && subDate.getFullYear() === viewYear) {
              activeDates.add(subDate.getDate())
            }
          }
        })

        // Update calendar days with activity
        this.calendarDays.forEach(day => {
          day.hasActivity = activeDates.has(day.day)
        })

        // Always calculate streak from the most recent submissions
        this.calculateStreak(submissions)
      }).catch(err => {
        console.error('Failed to fetch submission activity:', err)
      })
    },
    calculateStreak(submissions) {
      // Sort submissions by date (newest first)
      const sortedSubs = submissions
        .filter(sub => sub.result === 0) // Only accepted
        .sort((a, b) => new Date(b.create_time) - new Date(a.create_time))

      if (sortedSubs.length === 0) {
        this.currentStreak = 0
        return
      }

      // Get unique days
      const uniqueDays = new Set()
      sortedSubs.forEach(sub => {
        const date = new Date(sub.create_time)
        const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
        uniqueDays.add(dayKey)
      })

      const daysArray = Array.from(uniqueDays).map(key => {
        const parts = key.split('-')
        return new Date(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]))
      }).sort((a, b) => b - a)

      // Calculate streak from today backwards
      let streak = 0
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      for (let i = 0; i < daysArray.length; i++) {
        const checkDate = new Date(today)
        checkDate.setDate(checkDate.getDate() - i)
        checkDate.setHours(0, 0, 0, 0)

        const hasActivityOnDay = daysArray.some(d => {
          d.setHours(0, 0, 0, 0)
          return d.getTime() === checkDate.getTime()
        })

        if (hasActivityOnDay) {
          streak++
        } else if (i > 0) {
          // Break streak if we miss a day (but allow today to be empty)
          break
        }
      }

      this.currentStreak = streak
    },
    getACRate(acCount, subCount) {
      if (subCount === 0) return '0.00%'
      return ((acCount / subCount) * 100).toFixed(2) + '%'
    },
    getDifficultyClass(difficulty) {
      if (difficulty === 'Low') return 'low'
      if (difficulty === 'Mid') return 'mid'
      if (difficulty === 'High') return 'high'
      return ''
    },
    getDifficultyLetter(difficulty) {
      if (difficulty === 'Low') return 'E'
      if (difficulty === 'Mid') return 'M'
      if (difficulty === 'High') return 'H'
      return '?'
    },
    changePage(page) {
      this.query.page = page
      this.pushRouter()
    },
    changeLimit(limit) {
      if (![10, 20, 50].includes(limit)) return
      this.query.limit = limit
      this.query.page = 1
      this.pushRouter()
    },
    cycleLimit() {
      const limits = [10, 20, 50]
      const currentIndex = limits.indexOf(this.query.limit)
      const nextIndex = (currentIndex + 1) % limits.length
      this.changeLimit(limits[nextIndex])
    }
  },
  computed: {
    ...mapGetters(['isAuthenticated']),
    pageNumbers() {
      const totalPages = Math.ceil(this.total / this.query.limit)
      const current = this.query.page
      const pages = []

      if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pages.push(i)
      } else {
        pages.push(1)
        if (current > 4) pages.push('...')

        const start = Math.max(2, current - 2)
        const end = Math.min(totalPages - 1, current + 2)

        for (let i = start; i <= end; i++) {
          if (!pages.includes(i)) pages.push(i)
        }

        if (current < totalPages - 3) pages.push('...')
        if (!pages.includes(totalPages)) pages.push(totalPages)
      }
      return pages
    },
    filteredProblemList() {
      if (this.filterStatus === 'all') {
        return this.problemList
      }

      return this.problemList.filter(problem => {
        if (this.filterStatus === 'solved') {
          // Check if problem is solved (my_status === 0)
          return problem.my_status === 0
        } else if (this.filterStatus === 'unsolved') {
          // Check if problem is not solved (my_status !== 0 or undefined)
          return problem.my_status !== 0
        }
        return true
      })
    },
    viewMonthDisplay() {
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      return `${months[this.viewDate.getMonth()]} ${this.viewDate.getFullYear()}`
    },
    canGoPrev() {
      if (!this.isAuthenticated) return false
      const joinDateStr = this.$store.getters.user.create_time
      if (!joinDateStr) return true // Fallback if no join date
      const joinDate = new Date(joinDateStr)
      // Only check month/year
      if (this.viewDate.getFullYear() > joinDate.getFullYear()) return true
      if (this.viewDate.getFullYear() === joinDate.getFullYear()) {
        return this.viewDate.getMonth() > joinDate.getMonth()
      }
      return false
    },
    canGoNext() {
      const today = new Date()
      if (this.viewDate.getFullYear() < today.getFullYear()) return true
      if (this.viewDate.getFullYear() === today.getFullYear()) {
        return this.viewDate.getMonth() < today.getMonth()
      }
      return false
    },
    groupedTags() {
      const groups = {
        Steps: [],
        Topics: [],
        Others: []
      }
      this.tagList.forEach(tag => {
        if (tag.name.startsWith('Step: ')) {
          groups.Steps.push({ ...tag, displayName: tag.name.replace('Step: ', '') })
        } else if (tag.name.startsWith('Topic: ')) {
          groups.Topics.push({ ...tag, displayName: tag.name.replace('Topic: ', '') })
        } else if (!tag.name.startsWith('Sub-topic: ')) {
          groups.Others.push({ ...tag, displayName: tag.name })
        }
      })
      return groups
    }
  },
  watch: {
    '$route'(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.init(true)
      }
    },
    'isAuthenticated'(newVal) {
      if (newVal === true) {
        this.init()
      }
    }
  }
}
</script>

<style scoped lang="less">
@import '../../../../styles/theme.less';

/* ==============================================
   PROBLEM LIST — TERRACOTTA FORGE DESIGN SYSTEM
   ============================================== */

.problem-list-container {
  width: 100%;
  min-height: 100vh;
  padding: 20px 20px 40px;
  background: transparent;
  color: var(--nexus-text-primary);
  position: relative;
  z-index: 1;
}

.page-content {
  display: flex;
  gap: 28px;
  max-width: 100%;
  margin: 0 auto;
}

.main-column {
  flex: 1;
  margin-top: 82px;
  min-width: 0;
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border-solid);
  box-shadow: var(--nexus-shadow-brutal);
  padding: 24px;
  transition: var(--nexus-transition);
}

.glass-inner-padding {
  padding: 0;
}

/* Topic Bar */
.topic-bar {
  margin-bottom: 16px;

  .topic-scroll-container {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  /* Tier 2: Category selector buttons — 11px caps mono */
  .topic-btn {
    background: transparent;
    border: var(--nexus-border-width) solid var(--nexus-border);
    padding: 6px 16px;
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--nexus-text-secondary);
    cursor: pointer;
    transition: var(--nexus-transition);
    white-space: nowrap;

    &:hover {
      border-color: var(--nexus-primary);
      color: var(--nexus-primary);
      background: rgba(var(--nexus-primary-rgb), 0.08);
    }

    &.active {
      background: var(--nexus-primary);
      border-color: var(--nexus-primary-dark);
      color: var(--nexus-bg);
      box-shadow: 4px 4px 0px rgba(0, 0, 0, 0.5);
      font-size: 11px;
    }
  }
}

/* Tag Section */
.grouped-tag-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.tag-cloud {
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 6px;
  scrollbar-width: thin;
  scrollbar-color: var(--nexus-border) transparent;

  &::-webkit-scrollbar {
    height: 3px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--nexus-border);
  }
}

/* Tier 3: Tag cloud pills — 10px micro-caps */
.nexus-glass-pill {
  background: transparent;
  border: var(--nexus-border-width) solid var(--nexus-border);
  padding: 4px 10px;
  font-size: 10px;
  font-weight: 700;
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--nexus-text-muted);
  cursor: pointer;
  transition: var(--nexus-transition);
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;

  &:hover {
    border-color: var(--nexus-primary);
    color: var(--nexus-primary);
    background: rgba(var(--nexus-primary-rgb), 0.08);
    transform: translate(-1px, -1px);
  }

  .pill-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--nexus-text-muted);
    transition: var(--nexus-transition);
  }

  &.step-pill.active {
    background: rgba(var(--nexus-primary-rgb), 0.15);
    border-color: var(--nexus-primary);
    color: var(--nexus-primary);
    box-shadow: 3px 3px 0px rgba(var(--nexus-primary-rgb), 0.3);

    .pill-dot {
      background: var(--nexus-primary);
    }
  }
}

.clear-tag-global {
  background: transparent;
  color: var(--nexus-danger);
  border: var(--nexus-border-width) solid var(--nexus-danger);
  padding: 4px 12px;
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  cursor: pointer;
  transition: var(--nexus-transition);
  white-space: nowrap;
  align-self: flex-start;

  &:hover {
    background: rgba(239, 68, 68, 0.12);
    transform: translate(-1px, -1px);
    box-shadow: 2px 2px 0px rgba(239, 68, 68, 0.3);
  }
}

/* Filter Row */
.filter-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: var(--nexus-border-width) solid var(--nexus-border);

  .left-filters {
    display: flex;
    align-items: center;
    gap: 10px;

    /* Tier 2: Filter/sort controls — 11px Inter caps */
    .sort-trigger {
      display: flex;
      align-items: center;
      gap: 8px;
      background: transparent;
      border: var(--nexus-border-width) solid var(--nexus-border);
      padding: 6px 14px;
      color: var(--nexus-text-secondary);
      cursor: pointer;
      transition: var(--nexus-transition);
      font-family: var(--font-subheading, 'Inter', sans-serif);
      font-weight: 700;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.07em;

      &:hover {
        border-color: var(--nexus-primary);
        color: var(--nexus-primary);
        background: rgba(var(--nexus-primary-rgb), 0.08);
      }
    }
  }

  .right-controls {
    display: flex;
    align-items: center;
    gap: 10px;

    .limit-cycle-picker {
      .cycle-btn {
        background: transparent;
        border: var(--nexus-border-width) solid var(--nexus-border);
        padding: 6px 14px;
        color: var(--nexus-text-secondary);
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: var(--nexus-transition);

        &:hover {
          border-color: var(--nexus-primary);
          color: var(--nexus-primary);
          background: rgba(var(--nexus-primary-rgb), 0.08);
        }

        /* Limit value — prominent mono number */
        .limit-val {
          font-weight: 900;
          color: var(--nexus-primary);
          font-family: var(--font-heading, 'Space Grotesk', sans-serif);
          font-size: 16px;
          line-height: 1;
        }

        .limit-unit {
          font-size: 9px;
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: var(--nexus-text-muted);
        }
      }
    }
  }
}

/* Problem Table */
.nexus-grid-table {
  width: 100%;
  background: transparent;
}

/* Tier 4: Column headers — 9px ultra-spaced caps, recedes behind content */
.nexus-grid-header {
  display: grid;
  grid-template-columns: 70px 1fr 110px 110px;
  background: var(--nexus-bg);
  border-bottom: var(--nexus-border-width) solid var(--nexus-border-solid);
  padding: 14px 16px;

  div {
    color: var(--nexus-text-muted);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.15em;
    opacity: 0.7;
  }
}

.nexus-grid-row {
  display: grid;
  grid-template-columns: 70px 1fr 110px 110px;
  padding: 10px 16px;
  align-items: center;
  border-bottom: var(--nexus-border-width) solid var(--nexus-border);
  cursor: pointer;
  transition: var(--nexus-transition);
  background: transparent;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    width: 3px;
    height: 0%;
    background: var(--nexus-primary);
    transition: height 0.25s ease;
  }

  &:hover {
    background: var(--nexus-surface-hover);
    transform: translateX(2px);

    &::before {
      height: 100%;
    }

    .title-txt {
      color: var(--nexus-primary);
    }

    .row-tags {
      opacity: 1;
    }
  }
}

.cell-center {
  display: flex;
  justify-content: center;
  align-items: center;
}

.status-icon {
  &.success {
    color: var(--nexus-success) !important;
    filter: drop-shadow(0 0 6px var(--nexus-success));
  }

  &.warning {
    color: var(--nexus-warning) !important;
    filter: drop-shadow(0 0 6px var(--nexus-warning));
  }
}

/* Tier 1: Problem title — dominant, 18px bold Inter. Biggest element on the row. */
.cell-title {
  display: flex;
  flex-direction: column;
  gap: 2px;

  .title-txt {
    color: var(--nexus-text-primary);
    font-family: var(--font-subheading, 'Inter', sans-serif);
    font-weight: 700;
    font-size: 16px;
    line-height: 1.3;
    letter-spacing: 0.01em;
    transition: color 0.2s;
  }

  .row-tags {
    display: flex;
    gap: 5px;
    opacity: 0;
    transition: opacity 0.2s;
  }

  /* Tier 5: Inline hover tags — 9px, absolute smallest, pure metadata */
  .mini-tag {
    font-size: 9px;
    padding: 0px 5px;
    background: rgba(var(--nexus-primary-rgb), 0.08);
    border: var(--nexus-border-width) solid var(--nexus-border);
    color: var(--nexus-text-muted);
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    line-height: 1.4;
  }
}

/* Tier 3: Acceptance rate — mono, slightly smaller than title, clearly secondary */
.acc-value {
  color: var(--nexus-text-secondary);
  font-family: var(--font-body, 'JetBrains Mono', monospace);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

/* Hexagonal Difficulty Badge */
/* Difficulty hex badge — slightly larger to balance the bigger title */
.diff-badge {
  width: 42px;
  height: 42px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-family: var(--font-heading, 'Space Grotesk', sans-serif);
  font-weight: 900;
  font-size: 13px;
  color: var(--nexus-bg);
  clip-path: polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%);

  &.low {
    background: var(--nexus-success);
    filter: drop-shadow(0 0 8px var(--nexus-success));
  }

  &.mid {
    background: var(--nexus-warning);
    filter: drop-shadow(0 0 8px var(--nexus-warning));
  }

  &.high {
    background: var(--nexus-danger);
    filter: drop-shadow(0 0 8px var(--nexus-danger));
  }
}

/* Card View */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.problem-card {
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border-solid);
  box-shadow: var(--nexus-shadow-brutal);
  padding: 20px;
  cursor: pointer;
  transition: var(--nexus-transition);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(var(--nexus-primary-rgb), 0.12), transparent);
    transition: width 0.5s ease;
    pointer-events: none;
  }

  &:hover {
    transform: translate(-4px, -4px);
    box-shadow: var(--nexus-shadow-brutal-hover);
    border-color: var(--nexus-primary-hover);

    &::before {
      width: 100%;
    }
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;

    /* Card view title — same Tier 1 scale as table */
    .problem-title {
      font-family: var(--font-subheading, 'Inter', sans-serif);
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.01em;
      line-height: 1.3;
      color: var(--nexus-text-primary);
      flex: 1;
    }
  }

  .card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 14px;
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 12px;
    border-top: var(--nexus-border-width) solid var(--nexus-border);

    .acceptance {
      font-size: 10px;
      color: var(--nexus-text-muted);
      font-family: var(--font-body, 'JetBrains Mono', monospace);
      text-transform: uppercase;
      letter-spacing: 0.05em;

      .value {
        color: var(--nexus-text-secondary);
        font-weight: 700;
        margin-left: 4px;
        font-size: 12px;
      }
    }
  }
}

/* Sidebar */
.sidebar-column {
  width: 320px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
  position: sticky;
  top: 100px;
  align-self: flex-start;
  max-height: calc(100vh - 120px);

  @media (max-width: 1100px) {
    display: none;
  }
}

.sidebar-widget {
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border-solid);
  box-shadow: var(--nexus-shadow-brutal);
  padding: 20px;

  .widget-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: var(--nexus-border-width) solid var(--nexus-border);

    /* Sidebar widget headers — small heading label */
    h3 {
      font-family: var(--font-heading, 'Space Grotesk', sans-serif);
      font-size: 11px;
      font-weight: 900;
      color: var(--nexus-primary);
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Streak number — large and prominent to feel like a stat */
    .streak-count {
      font-family: var(--font-heading, 'Space Grotesk', sans-serif);
      font-size: 18px;
      font-weight: 900;
      color: var(--nexus-warning);
      border: var(--nexus-border-width) solid var(--nexus-warning);
      padding: 2px 10px;
      line-height: 1.2;
    }
  }
}

.calendar-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;

  .view-month {
    font-family: var(--font-subheading, 'Inter', sans-serif);
    font-size: 13px;
    font-weight: 700;
    color: var(--nexus-text-primary);
  }

  button {
    color: var(--nexus-text-muted);
    background: transparent;
    border: none;
    padding: 4px;
    cursor: pointer;
    transition: var(--nexus-transition);

    &:hover:not(:disabled) {
      color: var(--nexus-primary);
    }

    &:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
  }
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;

  .day-cell {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 11px;
    color: var(--nexus-text-muted);
    background: rgba(255, 255, 255, 0.02);
    border: var(--nexus-border-width) solid transparent;
    transition: var(--nexus-transition);

    &.current {
      color: var(--nexus-info);
      border-color: var(--nexus-info);
      font-weight: 700;
    }

    &.active {
      background: var(--nexus-primary);
      color: var(--nexus-bg);
      font-weight: 700;
      filter: drop-shadow(0 0 6px var(--nexus-primary));
    }
  }
}

.company-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.search-company {
  margin-bottom: 12px;
}

.trend-tag {
  display: inline-block;
  height: auto !important;
  line-height: 1.5 !important;
  padding: 5px 14px !important;
  font-family: var(--font-body, 'JetBrains Mono', monospace) !important;
  font-size: 11px !important;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: var(--nexus-border-width) solid var(--nexus-border) !important;
  background: rgba(var(--nexus-primary-rgb), 0.08) !important;
  color: var(--nexus-primary) !important;
  cursor: pointer;
  transition: var(--nexus-transition);

  .ivu-tag-text {
    color: inherit;
  }

  &:hover {
    transform: translate(-1px, -1px);
    border-color: var(--nexus-primary) !important;
    box-shadow: 2px 2px 0px rgba(var(--nexus-primary-rgb), 0.3) !important;
  }
}

.trend-color-0 {
  background: rgba(239, 68, 68, 0.1) !important;
  border-color: var(--nexus-danger) !important;
  color: var(--nexus-danger) !important;
}

.trend-color-1 {
  background: rgba(74, 222, 128, 0.1) !important;
  border-color: var(--nexus-success) !important;
  color: var(--nexus-success) !important;
}

.trend-color-2 {
  background: rgba(251, 191, 36, 0.1) !important;
  border-color: var(--nexus-warning) !important;
  color: var(--nexus-warning) !important;
}

.trend-color-3 {
  background: rgba(var(--nexus-primary-rgb), 0.1) !important;
  border-color: var(--nexus-primary) !important;
  color: var(--nexus-primary) !important;
}

.trend-color-4 {
  background: rgba(96, 165, 250, 0.1) !important;
  border-color: var(--nexus-info) !important;
  color: var(--nexus-info) !important;
}

/* Pagination */
.nexus-pagination {
  margin-top: 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: var(--nexus-border-width) solid var(--nexus-border);
  gap: 16px;
  flex-wrap: wrap;

  .pagination-left {
    .total-count {
      font-family: var(--font-body, 'JetBrains Mono', monospace);
      color: var(--nexus-text-secondary);
      font-size: 13px;

      strong {
        color: var(--nexus-primary);
        font-size: 15px;
      }
    }
  }

  .pagination-center {
    display: flex;
    align-items: center;
    gap: 8px;

    .nav-btn {
      width: 40px;
      height: 40px;
      background: transparent;
      border: var(--nexus-border-width) solid var(--nexus-border);
      color: var(--nexus-text-secondary);
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      transition: var(--nexus-transition);

      &:hover:not(:disabled) {
        border-color: var(--nexus-primary);
        color: var(--nexus-primary);
        background: rgba(var(--nexus-primary-rgb), 0.08);
        transform: translate(-1px, -1px);
        box-shadow: 2px 2px 0px rgba(var(--nexus-primary-rgb), 0.3);
      }

      &:disabled {
        opacity: 0.3;
        cursor: not-allowed;
      }
    }

    .page-numbers {
      display: flex;
      gap: 6px;

      .page-btn {
        min-width: 40px;
        height: 40px;
        padding: 0 8px;
        background: transparent;
        border: var(--nexus-border-width) solid transparent;
        color: var(--nexus-text-secondary);
        font-family: var(--font-body, 'JetBrains Mono', monospace);
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        transition: var(--nexus-transition);

        &:hover:not(.dots) {
          border-color: var(--nexus-border);
          color: var(--nexus-text-primary);
        }

        &.active {
          background: var(--nexus-primary);
          border-color: var(--nexus-primary-dark);
          color: var(--nexus-bg);
          box-shadow: 3px 3px 0px rgba(0, 0, 0, 0.5);
        }

        &.dots {
          cursor: default;
          opacity: 0.4;
        }
      }
    }
  }
}

/* iView Overrides */
.nexus-dropdown-menu {
  background: var(--nexus-surface) !important;
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0 !important;
  padding: 6px !important;
  box-shadow: var(--nexus-shadow-brutal) !important;

  .ivu-dropdown-item {
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    color: var(--nexus-text-secondary) !important;
    border-radius: 0 !important;
    font-size: 13px !important;
    font-weight: 500 !important;
    transition: var(--nexus-transition) !important;

    &:hover {
      background: rgba(var(--nexus-primary-rgb), 0.1) !important;
      color: var(--nexus-primary) !important;
    }

    &.active {
      background: rgba(var(--nexus-primary-rgb), 0.2) !important;
      color: var(--nexus-text-primary) !important;
    }
  }
}

.problem-list-container {
  .ivu-select-selection {
    background: var(--nexus-surface) !important;
    border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
    border-radius: 0 !important;
    color: var(--nexus-text-primary) !important;
  }

  .ivu-select-dropdown {
    background: var(--nexus-surface) !important;
    border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
    border-radius: 0 !important;

    .ivu-select-item {
      color: var(--nexus-text-secondary) !important;
      font-family: var(--font-body, 'JetBrains Mono', monospace) !important;

      &:hover,
      &.ivu-select-item-selected {
        background: rgba(var(--nexus-primary-rgb), 0.1) !important;
        color: var(--nexus-primary) !important;
      }
    }
  }
}

.pick-one-btn {
  font-family: var(--font-subheading, 'Inter', sans-serif) !important;
  font-weight: 700 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.05em !important;
  border-radius: 0 !important;
}
</style>
