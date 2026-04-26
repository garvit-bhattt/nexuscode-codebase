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
                  :class="['page-btn', { active: query.page === p, dots: p === '...' }]"
                  :disabled="p === '...'"
                  @click="p !== '...' && changePage(p)">
                  {{ p }}
                </button>
              </div>

              <button class="nav-btn next" :disabled="query.page * query.limit >= total" @click="changePage(query.page + 1)">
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
                  border: `1px solid ${colorMap[className]}`,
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
   NEXUS PROBLEM LIST - CLEAN IMPLEMENTATION
   ============================================== */

.problem-list-container {
  width: 100%;
  min-height: 100vh;
  padding: 20px 40px 40px; /* App.vue handles top 100px */
  background: transparent !important;
  /* Nexus Void */
  color: #f8fafc;
  position: relative;
  z-index: 1;
}

.page-content {
  display: flex;
  gap: 30px;
  max-width: 1400px;
  margin: 0 auto;
}

.main-column {
  flex: 1;
  margin-top: 82px;
  min-width: 0;
}

.grouped-tag-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
  padding: 8px 0;
  background: transparent;
  border: none;
  box-shadow: none;
}

.tag-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 12px;
  
  .header-line {
    width: 4px;
    height: 14px;
    background: var(--nexus-primary);
    border-radius: 2px;
    box-shadow: 0 0 10px var(--nexus-primary);
  }
  
  .group-label {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    color: var(--nexus-text-muted);
    letter-spacing: 1.5px;
    font-family: 'Inter', sans-serif;
  }
}

.topics-group .header-line {
  background: #f59e0b;
  box-shadow: 0 0 10px #f59e0b;
}

.tag-cloud {
  display: flex;
  flex-wrap: nowrap;
  gap: 12px;
  overflow-x: auto;
  padding: 4px 4px 12px 4px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.1) transparent;

  &::-webkit-scrollbar {
    height: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    
    &:hover {
      background: var(--nexus-primary);
    }
  }
}

.nexus-glass-pill {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    color: #fff;
    transform: translateY(-2px);
    border-color: rgba(255, 255, 255, 0.2);
  }

  .pill-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    transition: all 0.3s;
  }

  &.step-pill.active {
    background: rgba(var(--nexus-primary-rgb), 0.12);
    border-color: var(--nexus-primary);
    color: #fff;
    box-shadow: 0 0 20px rgba(var(--nexus-primary-rgb), 0.2);
    
    .pill-dot {
      background: var(--nexus-primary);
      box-shadow: 0 0 8px var(--nexus-primary);
    }
  }

  &.topic-pill.active {
    background: rgba(245, 158, 11, 0.12);
    border-color: #f59e0b;
    color: #fff;
    box-shadow: 0 0 20px rgba(245, 158, 11, 0.2);
  }
}

.clear-tag-global {
  align-self: flex-end;
  background: transparent;
  color: #f87171;
  border: 1px solid rgba(248, 113, 113, 0.2);
  padding: 6px 16px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  &:hover {
    background: rgba(248, 113, 113, 0.1);
    border-color: #f87171;
    transform: scale(1.02);
  }
}

/* Glass Card Base */
.nexus-glass-card {
  background: rgba(15, 17, 26, 0.6);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: var(--nexus-radius-lg);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.glass-inner-padding {
  padding: 24px;
}

/* ==================== TOPIC BUTTONS ==================== */
.topic-bar {
  margin-bottom: 12px;

  .topic-scroll-container {
    display: flex;
    overflow-x: auto;
    gap: 10px;
    padding-bottom: 4px;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .topic-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 99px;
      padding: 8px 22px;
      font-size: 14px;
      font-weight: 600;
      color: #94a3b8;
      cursor: pointer;
      transition: all 0.3s;
      white-space: nowrap;
      font-family: 'Inter', sans-serif;
      letter-spacing: 0.3px;

      &:hover {
        background: rgba(0, 242, 255, 0.08);
        color: #e2e8f0;
        border-color: rgba(0, 242, 255, 0.25);
      }

      &.active {
        background: rgba(0, 242, 255, 0.12);
        color: #fff;
        border-color: var(--nexus-primary);
        box-shadow: 0 0 18px rgba(0, 242, 255, 0.2), inset 0 0 8px rgba(0, 242, 255, 0.05);
      }
    }
  }
}

/* ==================== TAG PILLS (smaller, below topics) ==================== */
.tag-bar {
  margin-bottom: 20px;

  .tag-scroll-container {
    display: flex;
    overflow-x: auto;
    gap: 8px;
    padding-bottom: 4px;
    flex-wrap: wrap;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .tag-pill-sm {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 99px;
      padding: 3px 12px;
      font-size: 11px;
      color: #64748b;
      cursor: pointer;
      transition: all 0.25s;
      white-space: nowrap;
      font-family: 'Inter', sans-serif;

      &:hover {
        background: rgba(0, 242, 255, 0.06);
        color: #94a3b8;
        border-color: rgba(0, 242, 255, 0.2);
      }

      &.active {
        background: rgba(0, 242, 255, 0.1);
        color: var(--nexus-primary);
        border-color: rgba(0, 242, 255, 0.3);
        font-weight: 600;
      }

      &.clear-tag {
        color: #ef4444;
        border-color: rgba(239, 68, 68, 0.2);

        &:hover {
          background: rgba(239, 68, 68, 0.1);
          border-color: rgba(239, 68, 68, 0.4);
        }
      }
    }
  }
}

/* ==================== FILTER ROW ==================== */
.filter-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 20px;

  .left-filters {
    display: flex;
    align-items: center;
    gap: 12px;

    .sort-trigger {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 8px 16px;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s;
      color: #94a3b8;

      &:hover {
        background: rgba(0, 242, 255, 0.05);
        border-color: @nexus-primary;
        color: @nexus-primary;
        box-shadow: 0 0 15px rgba(0, 242, 255, 0.1);
      }

      .sort-label {
        font-weight: 600;
        font-size: 14px;
      }
    }
  }

  .right-controls {
    display: flex;
    align-items: center;
    gap: 12px;

    .limit-cycle-picker {
      .cycle-btn {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 5px 14px;
        height: 32px;
        border-radius: 8px;
        color: #94a3b8;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: all 0.2s;
        font-family: 'Inter', sans-serif;

        &:hover {
          border-color: @nexus-primary;
          background: rgba(0, 242, 255, 0.05);
          color: #fff;
          box-shadow: 0 0 15px rgba(0, 242, 255, 0.1);
        }

        .limit-val {
          font-weight: 700;
          color: @nexus-primary;
          font-family: monospace;
          font-size: 13px;
        }

        .limit-unit {
          font-size: 10px;
          text-transform: uppercase;
          font-weight: 600;
          opacity: 0.6;
        }
      }
    }
  }
}

/* ==================== NEXUS GRID TABLE ==================== */
.nexus-grid-table {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: transparent;
}

.nexus-grid-header {
  display: grid;
  grid-template-columns: 80px 1fr 120px 120px;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(var(--nexus-blur));
  border-bottom: 1px solid var(--pro-border);
  padding: 16px;

  div {
    color: @nexus-text-secondary;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
}

.nexus-grid-row {
  display: grid;
  grid-template-columns: 80px 1fr 120px 120px;
  padding: 16px 20px;
  align-items: center;
  border-bottom: 1px solid var(--nexus-border);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  background: transparent;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 2px;
    height: 0%;
    background: var(--nexus-cyan);
    transition: height 0.3s ease;
  }

  &:hover {
    background: var(--nexus-surface);
    z-index: 1;

    &::before {
      height: 60%;
    }
  }
}

/* Column Utilities */
.cell-center {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Status Icons */
.status-icon {
  &.success {
    color: var(--nexus-cyan) !important;
    text-shadow: 0 0 12px rgba(0, 242, 255, 0.4);
  }

  &.warning {
    color: var(--nexus-warning) !important;
    text-shadow: 0 0 12px rgba(255, 193, 7, 0.3);
  }
}

/* Title Column */
.cell-title {
  display: flex;
  align-items: center;
  gap: 12px;

  .id-num {
    color: #94a3b8;
    font-family: monospace;
    font-size: 14px;
  }

  .title-txt {
    color: var(--nexus-text-primary);
    font-family: inherit;
    font-weight: 700;
    font-size: 1.05rem;
    letter-spacing: -0.01em;
  }

  .row-tags {
    display: flex;
    gap: 6px;
    margin-left: 12px;
    opacity: 0;
    transition: opacity 0.2s;

    .mini-tag {
      font-size: 10px;
      padding: 0 6px;
      height: 20px;
      line-height: 20px;
      background: rgba(255, 255, 255, 0.1);
      border: none;
      color: #94a3b8;
    }
  }
}

.nexus-grid-row:hover .row-tags {
  opacity: 1;
}

/* Acceptance */
.acc-value {
  color: #cbd5e1;
  font-size: 13px;
  font-family: monospace;
}

/* Difficulty Badges */
.diff-badge {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
  border-width: 1px;
  border-style: solid;

  &.low {
    color: #4ADE80;
    background: rgba(74, 222, 128, 0.15);
    border-color: rgba(74, 222, 128, 0.4);
    box-shadow: 0 0 10px rgba(74, 222, 128, 0.2);
  }

  &.mid {
    color: #F59E0B;
    background: rgba(245, 158, 11, 0.15);
    border-color: rgba(245, 158, 11, 0.4);
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.2);
  }

  &.high {
    color: #F87171;
    background: rgba(248, 113, 113, 0.15);
    border-color: rgba(248, 113, 113, 0.4);
    box-shadow: 0 0 10px rgba(248, 113, 113, 0.2);
  }
}

/* ==================== SIDEBAR ==================== */
.sidebar-column {
  width: 340px;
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
  padding: 20px;

  .widget-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h3 {
      font-size: 1.1rem;
      color: var(--nexus-primary);
      font-weight: 800;
      letter-spacing: -0.02em;
      text-transform: uppercase;
    }

    .streak-count {
      font-size: 12px;
      font-weight: 700;
      color: var(--nexus-warning);
      background: rgba(255, 255, 255, 0.02);
      padding: 4px 10px;
      border-radius: 12px;
      border: 1px solid var(--nexus-border);
    }
  }
}

/* Calendar */
.calendar-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 0 4px;

  .view-month {
    font-size: 13px;
    font-weight: 700;
    color: #f1f5f9;
    letter-spacing: 0.02em;
  }

  button {
    color: #64748b;
    padding: 2px;
    height: auto;

    &:hover:not(:disabled) {
      color: @nexus-primary;
      background: rgba(0, 242, 255, 0.1);
    }

    &:disabled {
      color: #334155;
      cursor: not-allowed;
    }
  }
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;

  .day-cell {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    color: #475569;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.02);

    &.current {
      color: #fff;
      font-weight: bold;
      background: rgba(59, 130, 246, 0.3);
    }

    &.active {
      background: @nexus-primary;
      color: #000;
      box-shadow: 0 0 12px rgba(0, 242, 255, 0.5);
      border: 1px solid @nexus-primary;
    }
  }
}

/* Company Tags */
.company-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 15px;
}

/* ==================== CARD VIEW ==================== */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.problem-card {
  background: var(--nexus-surface);
  backdrop-filter: blur(var(--nexus-blur));
  -webkit-backdrop-filter: blur(var(--nexus-blur));
  border: 1px solid var(--nexus-border);
  border-radius: var(--nexus-radius-lg);
  padding: 24px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.2, 0, 0.2, 1);
  box-shadow: var(--nexus-ring);

  &:hover {
    background: var(--nexus-surface-hover);
    box-shadow: var(--nexus-ring-hover);
    transform: translateY(-4px);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;

    .problem-title {
      font-size: 16px;
      font-weight: 600;
      color: #f8fafc;
      flex: 1;
    }
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.05);

    .acceptance {
      font-size: 12px;
      color: #64748b;

      .value {
        color: #fff;
        font-weight: 600;
        margin-left: 4px;
      }
    }
  }
}

/* ==================== DROPDOWNS ==================== */
.nexus-dropdown-menu {
  background: #0f172a !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 12px !important;
  padding: 8px !important;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5) !important;

  .ivu-dropdown-item {
    color: #94a3b8 !important;
    border-radius: 8px !important;
    margin: 2px 0 !important;
    font-weight: 500 !important;
    transition: all 0.2s !important;

    &:hover {
      background: rgba(249, 115, 22, 0.1) !important;
      color: @nexus-primary !important;
    }

    &.active {
      background: rgba(249, 115, 22, 0.2) !important;
      color: #fff !important;
    }
  }
}
</style>

<style lang="less">
/* Global Overrides for ProblemList Components */

/* Override iView Select/Input for Dark Theme within this page context */
.problem-list-container {
  .ivu-select-selection {
    background-color: #0f172a !important;
    /* Midnight Blue */
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
    color: #cbd5e1 !important;
  }

  .ivu-select-dropdown {
    background-color: #0f172a !important;

    .ivu-select-item {
      color: #94a3b8 !important;

      &:hover,
      &.ivu-select-item-selected {
        background-color: rgba(255, 255, 255, 0.05) !important;
        color: #fff !important;
      }
    }
  }
}
</style>

<style scoped lang="less">
@import '../../../../styles/theme.less';
.trend-tag {
  display: inline-block;
  height: auto !important;
  /* Override iView fixed height */
  line-height: 1.5 !important;
  /* Allow growing */
  padding: 6px 16px !important;
  /* Capsule padding */
  font-size: 13px;
  border-radius: 99px;
  font-weight: 500;
  transition: all 0.2s;
  cursor: pointer;
  background: transparent;

  /* Reset iView Tag defaults */
  .ivu-tag-text {
    color: inherit;
  }

  &:hover {
    transform: translateY(-1px);
    filter: brightness(1.2);
  }
}

.trend-color-0 {
  background: rgba(255, 107, 129, 0.15) !important;
  border: 1px solid rgba(255, 107, 129, 0.5) !important;
  color: #ff6b81 !important;
}

.trend-color-1 {
  background: rgba(46, 213, 115, 0.15) !important;
  border: 1px solid rgba(46, 213, 115, 0.5) !important;
  color: #2ed573 !important;
}

.trend-color-2 {
  background: rgba(255, 165, 2, 0.15) !important;
  border: 1px solid rgba(255, 165, 2, 0.5) !important;
  color: #ffa502 !important;
}

.trend-color-3 {
  background: rgba(201, 100, 66, 0.15) !important;
  border: 1px solid rgba(201, 100, 66, 0.5) !important;
  color: #c96442 !important;
}

.trend-color-4 {
  background: rgba(176, 174, 165, 0.15) !important;
  border: 1px solid rgba(176, 174, 165, 0.5) !important;
  color: #b0aea5 !important;
}

/* ==================== PERFORMANCE WIDGET ==================== */
.performance-widget {
  padding: 24px;
  margin-bottom: 24px;

  .widget-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h3 {
      font-size: 16px;
      font-weight: 700;
      color: #f8fafc;
      margin: 0;
    }

    .rank-badge {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      padding: 4px 10px;
      border-radius: 99px;
      font-size: 12px;
      font-weight: 700;
      color: #fff;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
    }
  }

  .stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 24px;

    .stat-item {
      display: flex;
      flex-direction: column;
      gap: 6px;

      .stat-label {
        font-size: 12px;
        color: #94a3b8;
        font-weight: 600;
        text-transform: uppercase;
      }

      .stat-value {
        font-size: 24px;
        font-weight: 700;
        color: #f8fafc;
        font-family: 'Inter', sans-serif;

        &.highlight {
          color: @nexus-primary;
          text-shadow: 0 0 20px rgba(249, 115, 22, 0.3);
        }
      }
    }
  }

  .progress-bar-container {
    .progress-info {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: #cbd5e1;
      margin-bottom: 8px;
    }

    .nexus-progress-bar {
      width: 100%;
      height: 8px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 8px;

      .progress-fill {
        height: 100%;
        background: var(--nexus-primary);
        border-radius: 4px;
        transition: width 0.6s ease-out;
        box-shadow: 0 0 10px rgba(0, 242, 255, 0.3);
      }
    }

    .rate-label {
      font-size: 11px;
      color: #94a3b8;
      text-align: right;
    }
  }
}

.trend-color-1 {
  background: rgba(79, 195, 247, 0.15) !important;
  border: 1px solid rgba(79, 195, 247, 0.5) !important;
  color: #4fc3f7 !important;
}

.trend-color-2 {
  background: rgba(105, 240, 174, 0.15) !important;
  border: 1px solid rgba(105, 240, 174, 0.5) !important;
  color: #69f0ae !important;
}

.trend-color-3 {
  background: rgba(255, 171, 64, 0.15) !important;
  border: 1px solid rgba(255, 171, 64, 0.5) !important;
  color: #ffab40 !important;
}

.trend-color-4 {
  background: rgba(179, 157, 219, 0.15) !important;
  border: 1px solid rgba(179, 157, 219, 0.5) !important;
  color: #b39ddb !important;
}

/* ==================== PREMIUM NEXUS PAGINATION ==================== */
.nexus-pagination {
  margin-top: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  gap: 20px;
  flex-wrap: wrap;

  .pagination-left {
    display: flex;
    align-items: center;

    .total-count {
      color: #94a3b8;
      font-size: 13px;

      strong {
        color: @nexus-primary;
        font-family: monospace;
        font-size: 15px;
      }
    }
  }

  .pagination-center {
    display: flex;
    align-items: center;
    gap: 12px;

    .nav-btn {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #94a3b8;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      transition: all 0.2s;

      &:hover:not(:disabled) {
        border-color: @nexus-primary;
        color: @nexus-primary;
        background: rgba(249, 115, 22, 0.05);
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
        border-radius: 12px;
        background: transparent;
        border: 1px solid transparent;
        color: #94a3b8;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;

        &:hover:not(.dots) {
          background: rgba(255, 255, 255, 0.05);
          color: #fff;
        }

        &.active {
          background: rgba(0, 242, 255, 0.1);
          border-color: @nexus-primary;
          color: @nexus-primary;
          box-shadow: 0 0 15px rgba(0, 242, 255, 0.2);
        }

        &.dots {
          cursor: default;
          opacity: 0.5;
        }
      }
    }
  }
}
</style>
