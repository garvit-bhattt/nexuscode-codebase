<template>
  <transition name="drawer-fade">
    <div v-if="visible" class="problem-list-drawer-overlay" @click.self="close">
      <transition name="drawer-slide">
        <div v-if="visible" class="problem-list-drawer-content nexus-glass-card">
          <!-- Header -->
          <div class="drawer-header">
            <div class="header-left">
              <h2 class="drawer-title">Problem List <Icon type="ios-arrow-right" size="16" /></h2>
            </div>
            <div class="header-right">
              <div class="solved-stats">
                <div class="progress-circle">
                  <svg viewBox="0 0 36 36" class="circle-svg">
                    <path class="circle-bg"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path class="circle-progress"
                      :stroke-dasharray="progressDash"
                      d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                </div>
                <span class="stats-text">{{ solvedCount }}/{{ total || 0 }} Solved</span>
              </div>
              <div class="close-icon" @click="close">
                <Icon type="close-round" size="20"></Icon>
              </div>
            </div>
          </div>

          <!-- Filters -->
          <div class="drawer-filters">
            <div class="search-box">
              <Icon type="ios-search" size="18" class="search-icon" />
              <input type="text" v-model="keyword" placeholder="Search questions" @input="debouncedGetProblems" />
            </div>
            <div class="filter-actions">
              <Dropdown trigger="click" @on-click="handleSort" :transfer="false">
                <div class="action-btn" :class="{ active: currentSort !== 'id' }" title="Sort">
                  <Icon type="shuffle" size="18" />
                </div>
                <DropdownMenu slot="list" class="nexus-dropdown-menu">
                  <DropdownItem name="id" :class="{ selected: currentSort === 'id' }">Question ID</DropdownItem>
                  <DropdownItem name="difficulty" :class="{ selected: currentSort === 'difficulty' }">Difficulty</DropdownItem>
                  <DropdownItem name="acceptance" :class="{ selected: currentSort === 'acceptance' }">Acceptance</DropdownItem>
                  <DropdownItem name="frequency" disabled class="locked-item">
                    Frequency <Icon type="locked" size="14" />
                  </DropdownItem>
                  <DropdownItem name="last_submitted" disabled class="locked-item">
                    Last Submitted Time <Icon type="locked" size="14" />
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
              
              <div class="filter-wrapper">
                <div class="action-btn" :class="{ active: showFilterPopover }" title="Filter" @click="showFilterPopover = !showFilterPopover">
                  <Icon type="funnel" size="18" />
                </div>
                
                <!-- Advanced Filter Popover -->
                <transition name="fade">
                  <div v-if="showFilterPopover" class="filter-popover nexus-glass-card">
                    <div class="filter-popover-header">
                      <span>Match</span>
                      <Select v-model="filterConfig.match" size="small" style="width: 70px" :transfer="false">
                        <Option value="all">All</Option>
                        <Option value="any">Any</Option>
                      </Select>
                      <span>of the following filters:</span>
                    </div>
                    
                    <div class="filter-rows">
                      <!-- Status Filter -->
                      <div class="filter-row">
                        <Checkbox v-model="statusEnabled"></Checkbox>
                        <span class="row-label">Status</span>
                        <Select v-model="statusOp" size="small" style="width: 80px" :transfer="false">
                          <Option value="is">is</Option>
                          <Option value="isnot">is not</Option>
                        </Select>
                        <Select v-model="filterConfig.status" size="small" style="flex: 1" placeholder="Select status" :transfer="false">
                          <Option value="solved">Solved</Option>
                          <Option value="unsolved">Unsolved</Option>
                        </Select>
                      </div>

                      <!-- Difficulty Filter -->
                      <div class="filter-row">
                        <Checkbox v-model="diffEnabled"></Checkbox>
                        <span class="row-label">Difficulty</span>
                        <Select v-model="diffOp" size="small" style="width: 80px" :transfer="false">
                          <Option value="is">is</Option>
                          <Option value="isnot">is not</Option>
                        </Select>
                        <Select v-model="filterConfig.difficulty" size="small" style="flex: 1" placeholder="Select difficulty" :transfer="false">
                          <Option value="Low">Easy</Option>
                          <Option value="Mid">Medium</Option>
                          <Option value="High">Hard</Option>
                        </Select>
                      </div>

                      <!-- Topics Filter -->
                      <div class="filter-row">
                        <Checkbox v-model="tagsEnabled"></Checkbox>
                        <span class="row-label">Topics</span>
                        <Select size="small" style="width: 80px" disabled><Option value="is">is</Option></Select>
                        <Select v-model="filterConfig.tags" multiple size="small" style="flex: 1" placeholder="Select tags" :transfer="false">
                          <Option v-for="tag in tagList" :key="tag.name" :value="tag.name">{{ tag.name }}</Option>
                        </Select>
                      </div>
                    </div>

                    <div class="filter-popover-footer">
                      <Button type="text" icon="refresh" @click="resetFilters">Reset</Button>
                      <Button type="primary" size="small" @click="applyFilters">Apply</Button>
                    </div>
                  </div>
                </transition>
              </div>
            </div>
          </div>

          <!-- Problem List -->
          <div class="drawer-list-container" ref="listScroll">
            <div v-if="loading" class="drawer-loading">
              <Icon type="load-c" size="30" class="spin-icon"></Icon>
            </div>
            <div v-else class="problem-items">
              <div v-for="problem in problemsList" :key="problem._id" 
                   class="problem-item" 
                   @click="toProblem(problem._id)">
                <div class="problem-info">
                  <div class="status-indicator">
                    <div v-if="problem.my_status === 0" class="status-dot success">
                      <Icon type="md-checkmark" size="12" />
                    </div>
                  </div>
                  <span class="problem-number">{{ problem._id }}.</span>
                  <span class="problem-title">{{ problem.title }}</span>
                </div>
                <div class="problem-meta">
                  <span :class="['difficulty-text', getDifficultyClass(problem.difficulty)]">
                    {{ getDifficultyLabel(problem.difficulty) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </transition>
</template>

<script>
import { mapGetters, mapActions, mapState } from 'vuex'
import api from '@oj/api'
import _ from 'lodash'

export default {
  name: 'ProblemListDrawer',
  data() {
    return {
      problems: [],
      loading: false,
      platformTotal: 0,
      keyword: '',
      showFilterPopover: false,
      currentSort: 'id',
      filterConfig: {
        match: 'all',
        status: '',
        difficulty: '',
        tags: []
      },
      statusEnabled: false,
      statusOp: 'is',
      diffEnabled: false,
      diffOp: 'is',
      tagsEnabled: false,
      tagList: []
    }
  },
  computed: {
    ...mapGetters({
      visible: 'problemListDrawerVisible',
      profile: 'profile'
    }),
    ...mapState({
      contestProblems: function (state) { return state.contest.contestProblems || [] },
      userOverview: function (state) { return state.contest.userOverview || {} }
    }),
    ...mapGetters(['contestAcCount']),
    solvedCount() {
      if (this.isContestMode) {
        return this.contestAcCount
      }
      return this.profile.accepted_number || 0
    },
    // Use store problems for contest mode, local problems for global mode
    problemsList() {
      if (this.isContestMode) {
        return this.contestProblems || []
      }
      return this.problems || []
    },
    total() {
      if (this.isContestMode) {
        return (this.contestProblems || []).length
      }
      return this.platformTotal || (this.problems || []).length
    },
    progressDash() {
      var solved = this.solvedCount
      var totalProblems = this.total || 1
      var percentage = (solved / totalProblems) * 100
      return percentage + ', 100'
    },
    isContestMode() {
      return !!this.$route.params.contestID
    },
    contestID() {
      return this.$route.params.contestID
    }
  },
  mounted() {
    if (this.visible) {
      this.getProblems()
    }
  },
  methods: {
    ...mapActions(['toggleProblemListDrawer']),
    close() {
      this.toggleProblemListDrawer(false)
    },
    getProblems() {
      this.loading = true
      if (this.isContestMode) {
        this.getContestProblems()
        return
      }
      let params = {
        keyword: this.keyword,
        page: 1,
        limit: 150 // Fetch more for local filtering
      }

      // Handle Difficulty Filter
      if (this.diffEnabled && this.diffOp === 'is') {
        params.difficulty = this.filterConfig.difficulty
      }

      // Handle Tags Filter
      if (this.tagsEnabled) {
        params.tag = this.filterConfig.tags.join(',')
      }

      // Handle Status Filter (Backend only supports 'myself=1' for solved)
      if (this.statusEnabled && this.statusOp === 'is' && this.filterConfig.status === 'solved') {
        params.myself = 1
      }

      api.getProblemList(0, 150, params).then(res => {
        let results = res.data.data.results
        this.platformTotal = res.data.data.total

        // Local Filtering for "is not" and complex Status
        let filtered = results.filter(p => {
          let keep = true
          
          // Difficulty "is not"
          if (this.diffEnabled && this.diffOp === 'isnot') {
            if (p.difficulty === this.filterConfig.difficulty) keep = false
          }
          
          // Status "is not" or "is unsolved"
          if (this.statusEnabled) {
            const isSolved = p.my_status === 0
            if (this.statusOp === 'is') {
              if (this.filterConfig.status === 'solved' && !isSolved) keep = false
              if (this.filterConfig.status === 'unsolved' && isSolved) keep = false
            } else { // isnot
              if (this.filterConfig.status === 'solved' && isSolved) keep = false
              if (this.filterConfig.status === 'unsolved' && !isSolved) keep = false
            }
          }
          
          return keep
        })

        this.problems = this.sortProblems(filtered)
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },
    async getContestProblems() {
      this.loading = true
      try {
        await Promise.all([
          this.$store.dispatch('getContestProblems'),
          this.$store.dispatch('getContestUserOverview', this.contestID)
        ])
      } catch (e) {
        this.$error('Failed to load contest problems')
      } finally {
        this.loading = false
      }
    },
    sortProblems(problems) {
      const sorted = [...problems]
      if (this.currentSort === 'id') {
        return sorted.sort((a, b) => parseInt(a._id) - parseInt(b._id))
      } else if (this.currentSort === 'difficulty') {
        const order = { 'Low': 1, 'Mid': 2, 'High': 3 }
        return sorted.sort((a, b) => order[a.difficulty] - order[b.difficulty])
      } else if (this.currentSort === 'acceptance') {
        return sorted.sort((a, b) => {
          const acA = a.accepted_number / (a.submission_number || 1)
          const acB = b.accepted_number / (b.submission_number || 1)
          return acB - acA
        })
      }
      return sorted
    },
    handleSort(name) {
      this.currentSort = name
      this.problems = this.sortProblems(this.problems)
    },
    applyFilters() {
      this.showFilterPopover = false
      this.getProblems()
    },
    resetFilters() {
      this.filterConfig = {
        match: 'all',
        status: '',
        difficulty: '',
        tags: []
      }
      this.statusEnabled = false
      this.diffEnabled = false
      this.tagsEnabled = false
      this.getProblems()
    },
    getTagList() {
      api.getProblemTagList().then(res => {
        this.tagList = res.data.data
      })
    },
    debouncedGetProblems: _.debounce(function() {
      this.getProblems()
    }, 500),
    toProblem(problemID) {
      if (this.isContestMode) {
        this.$router.push({ name: 'contest-problem-details', params: { contestID: this.contestID, problemID: problemID } })
      } else {
        this.$router.push({ name: 'problem-details', params: { problemID: problemID } })
      }
      this.close()
    },
    getDifficultyClass(difficulty) {
      if (difficulty === 'Low') return 'easy'
      if (difficulty === 'Mid') return 'medium'
      if (difficulty === 'High') return 'hard'
      return ''
    },
    getDifficultyLabel(difficulty) {
      if (difficulty === 'Low') return 'Easy'
      if (difficulty === 'Mid') return 'Med.'
      if (difficulty === 'High') return 'Hard'
      return difficulty
    }
  },
  watch: {
    visible(val) {
      if (val) {
        if (this.isContestMode || this.problems.length === 0 || this.platformTotal === 0) this.getProblems()
        if (this.isAuthenticated) this.$store.dispatch('getProfile')
        if (this.tagList.length === 0) this.getTagList()
        document.body.style.overflow = 'hidden'
      } else {
        document.body.style.overflow = ''
      }
    }
  }
}
</script>

<style scoped lang="less">
.problem-list-drawer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  z-index: 20000;
  display: flex;
  justify-content: flex-start;
}

.problem-list-drawer-content {
  width: 580px;
  max-width: 90vw;
  height: 100%;
  background: rgba(10, 10, 10, 0.8) !important;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-right: var(--nexus-border-width) solid var(--nexus-border);
  display: flex;
  flex-direction: column;
  box-shadow: 20px 0 50px rgba(0, 0, 0, 0.5);
}

.drawer-header {
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  .drawer-title {
    font-size: 18px;
    font-weight: 700;
    color: white;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 16px;

    .solved-stats {
      display: flex;
      align-items: center;
      gap: 8px;
      color: rgba(255, 255, 255, 0.6);
      font-size: 13px;

      .progress-circle {
        width: 18px;
        height: 18px;
        position: relative;
        
        .circle-svg {
          width: 100%;
          height: 100%;
        }

        .circle-bg {
          fill: none;
          stroke: rgba(255, 255, 255, 0.1);
          stroke-width: 3.8;
        }

        .circle-progress {
          fill: none;
          stroke: var(--nexus-primary);
          stroke-width: 3.8;
          stroke-linecap: round;
          transition: stroke-dasharray 0.5s ease;
        }
      }
    }

    .close-icon {
      color: rgba(255, 255, 255, 0.4);
      cursor: pointer;
      transition: color 0.2s;

      &:hover {
        color: white;
      }
    }
  }
}

.drawer-filters {
  padding: 16px 24px;
  display: flex;
  gap: 12px;

  .search-box {
    flex: 1;
    position: relative;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    padding: 0 12px;

    .search-icon {
      color: rgba(255, 255, 255, 0.3);
    }

    input {
      background: transparent;
      border: none;
      color: white;
      padding: 8px 12px;
      width: 100%;
      outline: none;
      font-size: 14px;

      &::placeholder {
        color: rgba(255, 255, 255, 0.2);
      }
    }
  }

  .filter-actions {
    display: flex;
    gap: 8px;
    align-items: center;

    .filter-wrapper {
      position: relative;
    }

    .action-btn {
      width: 38px;
      height: 38px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(255, 255, 255, 0.6);
      cursor: pointer;
      border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
      transition: all 0.2s;

      &:hover, &.active {
        background: rgba(255, 255, 255, 0.1);
        color: var(--nexus-primary);
        border-color: var(--nexus-primary);
      }
    }
  }
}

.filter-popover {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 340px;
  background: var(--nexus-surface-solid);
  border: var(--nexus-border-width) solid var(--nexus-border);
  border-radius: 16px;
  padding: 16px;
  z-index: 100;
  box-shadow: var(--nexus-shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 16px;

  .filter-popover-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--nexus-text-secondary);
  }

  .filter-rows {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .filter-row {
      display: flex;
      align-items: center;
      gap: 10px;

      .row-label {
        width: 65px;
        font-size: 13px;
        color: var(--nexus-text-primary);
      }
    }
  }

  .filter-popover-footer {
    border-top: var(--nexus-border-width) solid var(--nexus-border);
    padding-top: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.locked-item {
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
  opacity: 0.5 !important;
  cursor: not-allowed !important;

  i {
    margin-left: 8px;
    color: var(--nexus-warning);
  }
}

.drawer-list-container {
  flex: 1;
  overflow-y: auto;
  padding: 0 12px 24px;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
  }

  .drawer-loading {
    display: flex;
    justify-content: center;
    padding: 40px 0;
    color: rgba(255, 255, 255, 0.3);

    .spin-icon {
      animation: spin 1s linear infinite;
    }
  }

  .problem-items {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .problem-item {
    padding: 12px 16px;
    border-radius: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: rgba(255, 255, 255, 0.05);
    }

    &.active {
      background: rgba(255, 255, 255, 0.08);
    }

    .problem-info {
      display: flex;
      gap: 12px;
      align-items: baseline;

      .problem-number {
        color: rgba(255, 255, 255, 0.3);
        font-family: monospace;
        font-size: 14px;
        min-width: 24px;
      }

      .problem-title {
        color: rgba(255, 255, 255, 0.85);
        font-weight: 500;
        font-size: 14px;
      }
    }

    .difficulty-text {
      font-size: 12px;
      font-weight: 600;

      &.easy { color: #10b981; }
      &.medium { color: #f59e0b; }
      &.hard { color: #ef4444; }
    }
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* iView Dropdown Base Correction */
/deep/ .ivu-dropdown-transfer,
/deep/ .ivu-select-dropdown,
/deep/ .ivu-dropdown-menu,
/deep/ .ivu-select-dropdown-list,
/deep/ .ivu-select-dropdown-transfer {
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  margin: 0 !important;
}

/* Premium Dropdown Overrides */
.nexus-dropdown-menu {
  background: var(--nexus-surface-solid) !important;
  border: var(--nexus-border-width) solid var(--nexus-border) !important;
  border-radius: 12px !important;
  padding: 6px !important;
  box-shadow: var(--nexus-shadow-lg) !important;
  min-width: 170px !important;
  backdrop-filter: blur(var(--nexus-blur));
  overflow: hidden;

  /deep/ .ivu-dropdown-item {
    color: var(--nexus-text-secondary) !important;
    padding: 10px 16px !important;
    font-size: 14px !important;
    border-radius: 8px !important;
    transition: all 0.2s !important;
    margin: 2px 0;

    &:hover {
      background: var(--nexus-surface-hover) !important;
      color: white !important;
    }

    &.selected {
      background: rgba(var(--nexus-primary-rgb), 0.15) !important;
      color: var(--nexus-primary) !important;
      font-weight: 600;
    }

    &.locked-item {
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
      opacity: 0.4 !important;
      cursor: not-allowed !important;

      &:hover {
        background: transparent !important;
        color: var(--nexus-text-secondary) !important;
      }

      i {
        color: var(--nexus-warning);
        font-size: 12px;
      }
    }
  }
}

/* Filter Popover Content Fix */
.filter-popover {
  /deep/ .ivu-select-selection {
    background: rgba(var(--nexus-surface-rgb), 0.3) !important;
    border-color: var(--nexus-border) !important;
    color: var(--nexus-text-primary) !important;
    border-radius: 8px !important;
    backdrop-filter: blur(10px);

    &:hover {
      border-color: var(--nexus-primary) !important;
    }

    .ivu-select-placeholder {
      color: rgba(255, 255, 255, 0.3) !important;
    }
  }

  /deep/ .ivu-tag {
    background: rgba(var(--nexus-primary-rgb), 0.1) !important;
    border: var(--nexus-border-width) solid rgba(var(--nexus-primary-rgb), 0.2) !important;
    color: var(--nexus-primary) !important;
    border-radius: 4px;
    
    .ivu-icon-ios-close-empty {
      color: var(--nexus-primary) !important;
      opacity: 0.6;
      &:hover { opacity: 1; }
    }
  }

  /deep/ .ivu-select-visible .ivu-select-selection {
    box-shadow: 0 0 0 2px rgba(var(--nexus-primary-rgb), 0.2) !important;
    border-color: var(--nexus-primary) !important;
  }

  /deep/ .ivu-select-dropdown {
    background: var(--nexus-surface-solid) !important;
    border: var(--nexus-border-width) solid var(--nexus-border) !important;
    border-radius: 12px !important;
    box-shadow: var(--nexus-shadow-lg) !important;
    backdrop-filter: blur(30px);
    z-index: 1000 !important;

    .ivu-select-item {
      color: var(--nexus-text-secondary) !important;
      padding: 8px 12px !important;
      border-radius: 6px !important;
      margin: 2px 4px;
      transition: all 0.2s;

      &:hover {
        background: var(--nexus-surface-hover) !important;
        color: white !important;
      }

      &-selected {
        background: rgba(var(--nexus-primary-rgb), 0.15) !important;
        color: var(--nexus-primary) !important;
      }
    }
  }

  /deep/ .ivu-checkbox-inner {
    background-color: rgba(255, 255, 255, 0.05) !important;
    border-color: var(--nexus-border) !important;
  }

  /deep/ .ivu-checkbox-checked .ivu-checkbox-inner {
    background-color: var(--nexus-primary) !important;
    border-color: var(--nexus-primary) !important;
  }

  /deep/ .ivu-btn {
    border-radius: 10px;
  }
  
  /deep/ .ivu-btn-text {
    color: var(--nexus-text-secondary) !important;
    &:hover {
      color: var(--nexus-primary) !important;
      background: transparent !important;
    }
  }
}

/* Pulse Animation for active indicators */
.action-btn.active {
  position: relative;
  &::after {
    content: '';
    position: absolute;
    top: -2px; right: -2px;
    width: 8px; height: 8px;
    background: var(--nexus-primary);
    border-radius: 50%;
    border: var(--nexus-border-width) solid var(--nexus-surface-solid);
    box-shadow: 0 0 10px var(--nexus-primary);
  }
}

/* Transitions */
.drawer-fade-enter-active, .drawer-fade-leave-active {
  transition: opacity 0.3s;
}
.drawer-fade-enter, .drawer-fade-leave-to {
  opacity: 0;
}

.drawer-slide-enter-active, .drawer-slide-leave-active {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.drawer-slide-enter, .drawer-slide-leave-to {
  transform: translateX(-100%);
}
</style>
