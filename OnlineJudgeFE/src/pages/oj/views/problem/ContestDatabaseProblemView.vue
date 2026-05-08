<template>
  <div class="nexus-root">
    <div class="database-problem-view nexus-problem-container">
      <!-- Nexus Dock (Side Navigation) -->
      <div class="nexus-dock">
        <div class="dock-item" :class="{ active: activeTab === 'description' }" @click="activeTab = 'description'" title="Description">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
        </div>
        <div class="dock-item" :class="{ active: activeTab === 'schema' }" @click="activeTab = 'schema'" title="Database Schema">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M12 3v18"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/></svg>
        </div>
        <div class="dock-item" :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'" title="Information">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
        </div>
        <div v-if="showEditorial" class="dock-item" :class="{ active: activeTab === 'editorial' }" @click="activeTab = 'editorial'" title="Editorial">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
        </div>
        <div v-if="showDiscussion" class="dock-item" :class="{ active: activeTab === 'discussion' }" @click="activeTab = 'discussion'" title="Discussion">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </div>
        <div class="dock-item" :class="{ active: activeTab === 'submissions' }" @click="activeTab = 'submissions'" title="Submissions">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
        </div>
      </div>

      <!-- Info Panel -->
      <div class="info-panel nexus-panel" :style="{ width: sidePanelWidth + '%' }">
        <div class="panel-header nexus-forge-header">
          <span class="panel-title">{{ activeTabTitle }}</span>
          <div class="header-right">
            <div v-if="problem.difficulty" class="difficulty-badge" :class="problem.difficulty.toLowerCase()">
              {{ problem.difficulty }}
            </div>
            
            <!-- Contest Specific Controls -->
            <div class="contest-mini-controls">
              <Tooltip content="Back to Lobby">
                <button class="icon-nav-btn" @click="handleViewOverview">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 12H4M4 12L10 18M4 12L10 6" stroke="currentColor" stroke-width="2.5"
                      stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
              </Tooltip>

              <div class="contest-mini-timer" :class="{ 'warning': contestStatus === 1 }">
                <Icon type="ios-time-outline" />
                <span>{{ countdown }}</span>
              </div>
              
              <!-- Practice Mode Badge -->
              <div v-if="contestEnded && isPracticeMode" class="practice-mode-badge pulse-tiny">
                <Icon type="ios-flask" />
                <span>Practice Mode</span>
              </div>
            </div>
          </div>
        </div>

        <div class="panel-content nexus-scrollbar">
          <!-- Tab: Description -->
          <div v-if="activeTab === 'description'" class="tab-content">
            <h1 class="problem-title">{{ problem.title }}</h1>
            <div class="markdown-body nexus-markdown" v-html="problem.description" v-katex></div>
          </div>

          <!-- Tab: Schema -->
          <div v-if="activeTab === 'schema'" class="tab-content schema-tab">
            <h3 class="section-title">Database Structure</h3>
            <p class="section-desc">The following tables are available in the system:</p>
            
            <div v-for="(table, idx) in parsedSchema" :key="idx" class="table-definition">
              <div class="table-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/></svg>
                <span class="table-name">{{ table.name }}</span>
              </div>
              <div class="column-list">
                <div v-for="col in table.columns" :key="col.name" class="column-item">
                  <span class="col-name">{{ col.name }}</span>
                  <span class="col-type">{{ col.type }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Tab: Information -->
          <div v-if="activeTab === 'info'" class="tab-content">
            <div class="nexus-info-grid">
              <div class="info-card">
                <label>Difficulty</label>
                <div class="value" v-if="problem.difficulty">
                  <span :class="'diff-' + problem.difficulty.toLowerCase()">{{ problem.difficulty }}</span>
                </div>
              </div>
              <div class="info-card">
                <label>Success Rate</label>
                <div class="value">{{ getAcRate(problem.accepted_number, problem.submission_number) }}</div>
              </div>
              <div class="info-card">
                <label>Total Attempts</label>
                <div class="value">{{ problem.submission_number }}</div>
              </div>
              <div class="info-card">
                <label>Total Accepted</label>
                <div class="value">{{ problem.accepted_number }}</div>
              </div>
              <div class="info-card" v-if="problem.time_limit">
                <label>Time Limit</label>
                <div class="value">{{ problem.time_limit }}ms</div>
              </div>
              <div class="info-card" v-if="problem.memory_limit">
                <label>Memory Limit</label>
                <div class="value">{{ problem.memory_limit }}MB</div>
              </div>
            </div>
            <ProblemStatsChart v-if="problem.statistic_info" :stats="problem.statistic_info" :total="problem.submission_number" />
          </div>

          <!-- Tab: Editorial -->
          <div v-if="activeTab === 'editorial'" class="tab-content">
            <div class="editorial-view">
              <div v-if="editorialLoading" class="loading-state">
                <span class="ivu-load-loop"><Icon type="ios-loading" size="24"></Icon></span>
              </div>
              <div v-else-if="editorial" class="markdown-body" v-html="editorial"></div>
              <div v-else class="empty-state">
                <p>{{ editorialError || 'Solve this problem to unlock the solution.' }}</p>
                <button class="action-btn unlock-btn" style="margin-top: 10px;" @click="loadEditorial">Unlock Editorial</button>
              </div>
            </div>
          </div>

          <!-- Tab: Discussion -->
          <div v-if="activeTab === 'discussion'" class="tab-content">
            <ProblemDiscussion :problemID="problem._id" :contestID="contestId" :currentCode="code" />
          </div>

          <!-- Tab: Submissions -->
          <div v-if="activeTab === 'submissions'" class="tab-content submission-panel-wrapper">
            <!-- Detailed View (LeetCode Style) -->
            <transition name="fade-fast">
              <div v-if="showSubmissionDetail && selectedSubmission"
                class="submission-detail-view nexus-scrollbar">
                <div class="detail-content">
                  <!-- Verdict Card -->
                  <div class="verdict-banner" :class="getVerdictClass(selectedSubmission.result)">
                    <button class="back-btn-banner" @click="showSubmissionDetail = false"
                      title="Back to Submissions">
                      <Icon type="ios-arrow-back" />
                    </button>
                    <div class="verdict-icon">
                      <Icon
                        :type="selectedSubmission.result === 0 ? 'ios-checkmark-circle' : 'ios-close-circle'" />
                    </div>
                    <div class="verdict-info">
                      <h2 class="verdict-title">{{ getResultName(selectedSubmission.result) }}</h2>
                      <p class="submission-timestamp">Submitted on {{
                        formatSubmissionTime(selectedSubmission.create_time) }}</p>
                    </div>
                  </div>

                  <!-- Metrics Cards -->
                  <div class="metrics-grid" v-if="selectedSubmission.result === 0">
                    <div class="metric-card runtime">
                      <label>Runtime</label>
                      <div class="metric-value">{{ getTimeDisplay(selectedSubmission) }}</div>
                      <!-- Integrated Chart -->
                      <div class="performance-chart-mini" v-if="performanceData">
                        <PerformanceChart title="Runtime" :percentile="performanceData.runtime_beats || 0"
                          :is-mini="true" />
                      </div>
                      <div class="metric-beats" v-if="performanceData && performanceData.runtime_beats">
                        Beats <span>{{ performanceData.runtime_beats.toFixed(1) }}%</span> of users
                      </div>
                    </div>
                    <div class="metric-card memory">
                      <label>Memory</label>
                      <div class="metric-value">{{ getMemoryDisplay(selectedSubmission) }}</div>
                      <!-- Integrated Chart -->
                      <div class="performance-chart-mini" v-if="performanceData">
                        <PerformanceChart title="Memory" :percentile="performanceData.memory_beats || 0"
                          :is-mini="true" />
                      </div>
                      <div class="metric-beats" v-if="performanceData && performanceData.memory_beats">
                        Beats <span>{{ performanceData.memory_beats.toFixed(1) }}%</span> of users
                      </div>
                    </div>
                  </div>

                  <!-- Code Preview Section -->
                  <div class="code-preview-section">
                    <div class="preview-header">
                      <span class="lang-tag">{{ selectedSubmission.language }}</span>
                      <button class="copy-tiny-btn" v-clipboard:copy="submissionCode"
                        v-clipboard:success="onCopy">
                        <Icon type="ios-copy-outline" /> Copy
                      </button>
                    </div>
                    <div class="code-wrapper">
                      <pre class="nexus-code-block"><code>{{ submissionCode }}</code></pre>
                    </div>
                  </div>

                </div>
              </div>

              <!-- List View -->
              <div v-else class="submission-list-view">
                <div v-if="submissionsLoading" class="nexus-submissions-loading">
                  <div class="nexus-skeleton skeleton-text w-100" v-for="i in 5" :key="i"
                    style="height: 64px; margin-bottom: 8px;"></div>
                </div>
                <template v-else>
                  <div class="inner-tabs">
                    <button class="inner-tab" :class="{ active: !submissionTabMyself }"
                      @click="submissionTabMyself = false; fetchSubmissions(false)">all submissions</button>
                    <button class="inner-tab" :class="{ active: submissionTabMyself }"
                      @click="submissionTabMyself = true; fetchSubmissions(true)">my submissions</button>
                  </div>

                  <!-- My Submissions List -->
                  <div v-if="submissionTabMyself && mySubmissions.length > 0" class="older-submissions">
                    <div v-for="(submission, index) in mySubmissions" :key="submission.id" class="submission-row"
                      @click="showSolution(submission)">
                      <div class="row-verdict">
                        <Tag :color="JUDGE_STATUS[submission.result].color">{{
                          JUDGE_STATUS[submission.result].name
                          }}
                        </Tag>
                      </div>
                      <div class="row-details">
                        <span class="row-time">{{ formatSubmissionTime(submission.create_time) }}</span>
                        <span class="row-metrics">{{ getTimeDisplay(submission) }} · {{
                          getMemoryDisplay(submission)
                          }}</span>
                        <span class="row-language">{{ submission.language }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- All Submissions Table -->
                  <Table v-if="!submissionTabMyself" :columns="allSubmissionColumns" :data="allSubmissions"
                    disabled-hover size="small" class="nexus-table" @on-row-click="showSolution"></Table>
                </template>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- Draggable Resizer (v3.1) -->
      <div class="nexus-resizer" :class="{ dragging: isResizing }" @mousedown="startResizing">
        <div class="resizer-nub"></div>
      </div>

      <!-- Workspace -->
      <div class="workspace-area">
        <!-- Editor Stage -->
        <div class="editor-stage">
          <div class="stage-header nexus-forge-header">
            <div class="language-label">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
              <span>SQL Query</span>
            </div>
            <div class="stage-actions">
              <!-- <button class="action-btn run nexus-forge-btn-secondary" @click="handleRunCode" :loading="submitting">
                <Icon type="ios-play" /> Run Query
              </button> -->
              <button class="action-btn submit nexus-forge-btn-primary" @click="handleSubmitCode" :loading="submitting">
                <Icon type="ios-cloud-upload" /> Submit
              </button>
            </div>
          </div>
          <div class="editor-wrapper">
            <MonacoEditor
              v-model="code"
              language="mysql"
              theme="vs-dark"
              @change="onCodeChange"
            />
          </div>
        </div>

        <!-- Result Stage -->
        <div class="result-stage nexus-panel">
          <div class="stage-header nexus-forge-header">
            <span class="stage-title">Execution Results</span>
            <div v-if="resultStatus" class="status-badge" :class="resultStatus.type">
              {{ resultStatus.text }}
            </div>
          </div>
          <div class="result-content nexus-scrollbar">
            <div v-if="submitting" class="loader-wrapper">
               <div class="nexus-spinner"></div>
               <span>Executing your query...</span>
            </div>
            <template v-else-if="results && results.length > 0">
              <div class="table-container">
                <table class="result-table">
                  <thead>
                    <tr>
                      <th v-for="key in Object.keys(results[0])" :key="key">{{ key }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, i) in results" :key="i">
                      <td v-for="key in Object.keys(results[0])" :key="key">
                        {{ row[key] === null ? 'null' : row[key] }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>
            <div v-else-if="error" class="error-message">
              <Icon type="ios-alert-outline" />
              <pre>{{ error }}</pre>
            </div>
            <div v-else class="empty-state">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="empty-icon"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              <p>Run your query to see the results here.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import MonacoEditor from '@oj/components/MonacoEditor.vue'
import SubmissionList from '../submission/SubmissionList.vue'
import ProblemDiscussion from './ProblemDiscussion.vue'
import ProblemStatsChart from '@oj/components/ProblemStatsChart.vue'
import api from '@oj/api'
import { JUDGE_STATUS } from '@/utils/constants'
import moment from 'moment'
import PerformanceChart from '@oj/components/PerformanceChart.vue'
import { mapGetters, mapState } from 'vuex'

export default {
  name: 'ContestDatabaseProblemView',
  components: {
    PerformanceChart,
    MonacoEditor,
    SubmissionList,
    ProblemDiscussion,
    ProblemStatsChart
  },
  props: {
    problem: { type: Object, required: true },
    contestId: { type: String, required: true }
  },
  data() {
    return {
      activeTab: 'description',
      sidePanelWidth: 45,
      isResizing: false,
      editorial: null,
      editorialLoading: false,
      editorialError: null,
      code: '',
      results: null,
      error: null,
      submitting: false,
      resultStatus: null,
      JUDGE_STATUS,
      submissionsLoading: false,
      showSubmissionDetail: false,
      selectedSubmission: null,
      submissionTabMyself: false,
      mySubmissions: [],
      allSubmissions: [],
      performanceData: null,
      submissionCode: '',
      allSubmissionColumns: [
        {
          title: 'Status',
          align: 'center',
          render: (h, params) => {
            return h('Tag', {
              props: { color: JUDGE_STATUS[params.row.result].color }
            }, JUDGE_STATUS[params.row.result].name)
          }
        },
        {
          title: 'Time',
          align: 'center',
          render: (h, params) => {
            const t = params.row.algorithm_time !== undefined ? params.row.algorithm_time : (params.row.statistic_info && params.row.statistic_info.time_cost)
            return h('span', t !== undefined ? t + 'ms' : '--')
          }
        },
        {
          title: 'Language',
          align: 'center',
          key: 'language'
        },
        {
          title: 'User',
          align: 'center',
          render: (h, params) => {
            return h('a', {
              on: { click: () => { window.location.href = '/user-home?username=' + params.row.username } }
            }, params.row.username)
          }
        }
      ],
    }
  },
  
  watch: {
    activeTab(newVal) {
      if (newVal === 'editorial' && !this.editorial) {
        this.loadEditorial()
      } else if (newVal === 'submissions' && this.allSubmissions.length === 0) {
        this.fetchSubmissions(this.submissionTabMyself)
      }
    }
  },

  computed: {
    ...mapState({
      contestStatus: state => state.contest.contestStatus,
      contestEnded: state => state.contest.contestEnded,
      isPracticeMode: state => state.contest.isPracticeMode
    }),
    ...mapGetters(['countdown']),
    activeTabTitle() {
      const titles = {
        description: 'Problem Description',
        schema: 'Database Schema',
        info: 'Information',
        editorial: 'Editorial',
        discussion: 'Discussion',
        submissions: 'Submissions'
      }
      return titles[this.activeTab] || 'Problem Description'
    },
    sqlLanguage() {
      if (this.problem.languages && this.problem.languages.length > 0) {
        return this.problem.languages[0]
      }
      return 'SQL'
    },
    showEditorial() {
      return this.contestEnded
    },
    showDiscussion() {
      return this.contestEnded
    },
    parsedSchema() {
      const desc = this.problem.description || ''
      const tables = []
      const createRegex = /Create\s+table\s+(?:If\s+Not\s+Exists\s+)?(\w+)\s*\(([^)]+)\)/gi
      let match
      while ((match = createRegex.exec(desc)) !== null) {
        const tableName = match[1]
        const colDefs = match[2]
        const columns = []
        const colParts = colDefs.split(',')
        for (const part of colParts) {
          const trimmed = part.trim()
          const colMatch = trimmed.match(/^(\w+)\s+(.+)$/i)
          if (colMatch) {
            columns.push({ name: colMatch[1], type: colMatch[2].trim() })
          }
        }
        if (columns.length > 0) {
          tables.push({ name: tableName, columns })
        }
      }
      if (tables.length === 0) {
        const codeMatch = desc.match(/<code>(\w+)<\/code>/g)
        if (codeMatch) {
          const seen = new Set()
          for (const m of codeMatch) {
            const name = m.replace(/<\/?code>/g, '')
            if (!seen.has(name) && name[0] === name[0].toUpperCase()) {
              seen.add(name)
              tables.push({ name, columns: [{ name: '(see description)', type: '' }] })
            }
          }
        }
      }
      return tables
    }
  },
  created() {
    this.code = this.problem.template.SQL || this.problem.template.MySQL || '-- Write your SQL query here\n'
    if (this.code.trim() === '# Write your MySQL query statement below') {
      this.code = '-- Write your SQL query here\nSELECT '
    }
  },
  methods: {
    handleViewOverview() {
      this.$router.push({ name: 'contest-lobby', params: { contestID: this.contestId } })
    },
    getVerdictClass(result) {
      if (result === 0) return 'verdict-ac'
      if (result === 4) return 'verdict-ce'
      return 'verdict-err'
    },
    getResultName(result) {
      return (JUDGE_STATUS[result] && JUDGE_STATUS[result].name) || 'Unknown'
    },
    formatSubmissionTime(t) {
      return moment(t).format('MMM DD, YYYY HH:mm')
    },
    getTimeDisplay(submission) {
      const t = submission.algorithm_time !== undefined ? submission.algorithm_time : (submission.statistic_info && submission.statistic_info.time_cost)
      return t !== undefined ? t + 'ms' : '--'
    },
    getMemoryDisplay(submission) {
      const m = submission.statistic_info && submission.statistic_info.memory_cost
      return m ? (m / 1048576).toFixed(2) + 'MB' : '--'
    },
    onCopy(event) {
      this.$success('Code copied!')
    },
    fetchSubmissions(myself) {
      this.submissionsLoading = true
      let offset = 0
      let limit = 20
      let params = {
        problem_id: this.problem._id,
        offset,
        limit,
        myself: myself ? '1' : '0',
        contest_id: this.contestId
      }
      api.getContestSubmissionList(offset, limit, params).then(res => {
        let data = res.data.data.results
        if (myself) {
          this.mySubmissions = data
        } else {
          this.allSubmissions = data
        }
        this.submissionsLoading = false
      }).catch(() => {
        this.submissionsLoading = false
      })
    },
    showSolution(submission) {
      this.showSubmissionDetail = true
      this.selectedSubmission = submission
      api.getSubmission(submission.id).then(res => {
        let data = res.data.data
        this.submissionCode = data.code
        if (data.info && data.info.data && data.info.data.length > 0) {
          let testData = data.info.data[0]
          this.performanceData = {
            runtime_beats: testData.runtime_beats || 0,
            memory_beats: testData.memory_beats || 0
          }
        } else {
          this.performanceData = null
        }
      })
    },

    getAcRate(ac, total) {
      if (!total) return '0.0%'
      return (ac / total * 100).toFixed(1) + '%'
    },
    loadEditorial() {
      this.editorialLoading = true
      this.editorialError = null
      api.getProblemEditorial(this.problem.id).then(res => {
        this.editorial = res.data.data.editorial
        this.editorialLoading = false
      }).catch(err => {
        this.editorialLoading = false
        if (err.response && err.response.status === 403) {
          this.editorialError = 'You need to solve this problem first to view the editorial, or wait for the contest to end.'
        } else {
          this.editorialError = 'Failed to load editorial. Please try again later.'
        }
      })
    },

    startResizing(e) {
      this.isResizing = true
      document.body.style.userSelect = 'none'
      document.body.style.cursor = 'col-resize'
      window.addEventListener('mousemove', this.doResize)
      window.addEventListener('mouseup', this.stopResizing)
    },
    doResize(e) {
      if (!this.isResizing) return
      const containerRect = this.$el.getBoundingClientRect()
      let newWidth = ((e.clientX - containerRect.left - 52) / (containerRect.width - 52)) * 100
      if (newWidth < 25) newWidth = 25
      if (newWidth > 75) newWidth = 75
      this.sidePanelWidth = newWidth
    },
    stopResizing() {
      this.isResizing = false
      document.body.style.userSelect = ''
      document.body.style.cursor = 'default'
      window.removeEventListener('mousemove', this.doResize)
      window.removeEventListener('mouseup', this.stopResizing)
    },
    onCodeChange(newCode) {
      this.code = newCode
    },
    async handleRunCode() {
      this.submitting = true
      this.error = null
      this.results = null
      this.resultStatus = null
      try {
        const res = await api.submitCode({
          problem_id: this.problem.id,
          language: this.sqlLanguage,
          code: this.code,
          contest_id: this.contestId
        })
        if (res.data.data && res.data.data.submission_id) {
          this.pollSubmission(res.data.data.submission_id)
        } else {
          this.error = 'No submission ID returned'
          this.submitting = false
        }
      } catch (err) {
        this.error = (err.data && err.data.data) || 'Failed to execute query.'
        this.submitting = false
      }
    },
    async pollSubmission(id) {
      let attempts = 0
      const maxAttempts = 30
      const check = async () => {
        attempts++
        if (attempts > maxAttempts) {
          this.error = 'Judging timed out. Please try again.'
          this.submitting = false
          return
        }
        try {
          const res = await api.getSubmission(id)
          const submission = res.data.data
          const status = submission.result
          if (status === 6 || status === 7) {
            setTimeout(check, 1500)
            return
          }
          this.submitting = false
          if (status === 0) {
            this.resultStatus = { type: 'success', text: 'Accepted' }
            this._extractResults(submission)
          } else if (status === -2) {
            this.resultStatus = { type: 'error', text: 'Compile Error' }
            this.error = submission.info || 'Compilation failed'
          } else if (status === -1) {
            this.resultStatus = { type: 'error', text: 'Wrong Answer' }
            this._extractResults(submission)
          } else {
            const statusNames = {1: 'Time Limit Exceeded', 2: 'Time Limit Exceeded', 3: 'Memory Limit Exceeded', 4: 'Runtime Error', 5: 'System Error'}
            this.resultStatus = { type: 'error', text: statusNames[status] || 'Error' }
            this.error = (submission.statistic_info && submission.statistic_info.err_info) || 'Execution failed.'
          }
        } catch (e) {
          this.submitting = false
          this.error = 'Failed to fetch results.'
        }
      }
      check()
    },
    _extractResults(submission) {
      try {
        const infoData = submission.info && submission.info.data
        if (infoData && Array.isArray(infoData) && infoData[0] && infoData[0].output) {
          const parsed = JSON.parse(infoData[0].output)
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.results = parsed
            return
          }
        }
      } catch (e) {}
      if (submission.statistic_info && submission.statistic_info.err_info) {
        this.error = submission.statistic_info.err_info
      } else if (!this.results) {
        this.results = []
      }
    },
    handleSubmitCode() {
      this.handleRunCode()
    }
  }
}
</script>

<style lang="less" scoped>
@import "~@/styles/theme.less";

.nexus-root {
  height: 100vh;
  overflow: hidden;
  background: #000;
}

.nexus-problem-container {
  display: flex;
  height: 100vh;
  width: 100%;
  padding: 50px 12px 12px 12px;
  gap: 12px;
  background: #09090b;
  box-sizing: border-box;
  overflow: hidden;
  color: #f8fafc;
  font-family: 'Inter', sans-serif !important;
}

.database-problem-view {
  position: relative;
  width: 100%;
  height: 100%;
  margin: 0;
}

/* Glassmorphism Panel Base */
.nexus-panel {
  background: rgba(24, 24, 27, 0.4);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
}

/* Nexus Dock */
.nexus-dock {
  width: 52px;
  background: rgba(24, 24, 27, 0.8);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
  border-radius: 18px;
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;

  .dock-item {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    color: rgba(255, 255, 255, 0.4);

    &:hover {
      background: rgba(255, 255, 255, 0.05);
      color: #fff;
    }

    &.active {
      background: rgba(99, 102, 241, 0.15);
      color: #818cf8;
      border: var(--nexus-border-width) solid rgba(99, 102, 241, 0.3);
    }
  }
}

/* Info Panel */
.info-panel {
  flex-shrink: 0;
  
  .panel-header {
    height: 48px;
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
    background: rgba(255, 255, 255, 0.02);

    .panel-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #a1a1aa;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .difficulty-badge {
      font-size: 10px;
      padding: 2px 8px;
      border-radius: 6px;
      font-weight: 700;
      &.low { background: rgba(16, 185, 129, 0.1); color: #10b981; }
      &.mid { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
      &.high { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
    }

    .contest-mini-controls {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-left: 12px;
      border-left: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);

      .icon-nav-btn {
        background: rgba(255, 255, 255, 0.05);
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
        color: #94a3b8;
        width: 32px;
        height: 32px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s;
        &:hover { background: rgba(255, 255, 255, 0.1); color: #fff; transform: translateY(-1px); }
      }

      .contest-mini-timer {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        background: rgba(99, 102, 241, 0.1);
        border: var(--nexus-border-width) solid rgba(99, 102, 241, 0.2);
        border-radius: 8px;
        color: #818cf8;
        font-family: 'JetBrains Mono', monospace;
        font-weight: 700;
        font-size: 12px;
        &.warning { color: #f87171; border-color: rgba(248, 113, 113, 0.3); background: rgba(248, 113, 113, 0.1); }
      }
      
      .practice-mode-badge {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        background: rgba(16, 185, 129, 0.1);
        border: var(--nexus-border-width) solid rgba(16, 185, 129, 0.2);
        border-radius: 8px;
        color: #10b981;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
      }
    }
  }

  .panel-content {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
  }
}

/* Workspace */
.workspace-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.stage-header {
  height: 48px;
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);

  .language-label, .stage-title {
    font-size: 11px;
    font-weight: 600;
    color: #a1a1aa;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .stage-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    .action-btn {
      height: 28px;
      padding: 0 12px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      border: none;
      transition: all 0.2s;
      &.run { background: rgba(255, 255, 255, 0.05); color: #e4e4e7; &:hover { background: rgba(255, 255, 255, 0.1); } }
      &.submit { background: #6366f1; color: #fff; &:hover { background: #4f46e5; box-shadow: 0 0 15px rgba(99, 102, 241, 0.4); } }
    }
  }
}

.editor-stage {
  flex: 7 1 0%;
  background: #0c0c0e;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  .editor-wrapper { flex: 1; overflow: hidden; position: relative; }
}

.result-stage {
  flex: 3 1 0%;
  min-height: 280px;
  background: #0c0c0e;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.nexus-resizer {
  width: 8px;
  margin: 0 -4px;
  height: 100%;
  cursor: col-resize;
  position: relative;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &::before {
    content: '';
    position: absolute;
    width: 2px;
    height: 100%;
    background: rgba(255, 255, 255, 0.05);
    transition: all 0.3s;
  }

  &:hover, &.dragging {
    &::before { width: 3px; background: #818cf8; box-shadow: 0 0 15px rgba(129, 140, 248, 0.5); }
    .resizer-nub { height: 48px; background: #818cf8; opacity: 1; }
  }

  .resizer-nub { width: 3px; height: 24px; background: rgba(255, 255, 255, 0.2); border-radius: 4px; transition: all 0.3s; z-index: 2; }
}

/* Animations */
.fade-fast-enter-active, .fade-fast-leave-active { transition: opacity 0.15s ease; }
.fade-fast-enter, .fade-fast-leave-to { opacity: 0; }

@keyframes pulse-tiny {
  0% { opacity: 0.8; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.02); }
  100% { opacity: 0.8; transform: scale(1); }
}
.pulse-tiny { animation: pulse-tiny 2s infinite ease-in-out; }

/* Result Content */
.result-content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
}

.table-container {
  width: 100%;
  overflow-x: auto;
  border-radius: 12px;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
}

.result-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;

  th {
    background: rgba(255, 255, 255, 0.03);
    padding: 12px;
    font-weight: 700;
    color: #71717a;
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  }

  td {
    padding: 10px 12px;
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.03);
    color: #e4e4e7;
  }

  tr:last-child td { border-bottom: none; }
}

.loader-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  color: #71717a;
}

.nexus-spinner {
  width: 24px;
  height: 24px;
  border: var(--nexus-border-width) solid rgba(99, 102, 241, 0.1);
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.error-message {
  padding: 16px;
  color: #f87171;
  background: rgba(239, 68, 68, 0.05);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pre { white-space: pre-wrap; font-size: 12px; }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #3f3f46;
  gap: 12px;
  .empty-icon { opacity: 0.2; }
}

.tab-content {
  height: 100%;
}

.submission-panel-wrapper {
  position: relative;
  height: 100%;
}

.submission-detail-view {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  z-index: 10;
}

.inner-tabs {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  .inner-tab {
    background: transparent;
    border: none;
    color: #71717a;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    padding: 8px 0;
    cursor: pointer;
    position: relative;
    &.active {
      color: #fff;
      &::after { content: ''; position: absolute; bottom: -1px; left: 0; right: 0; height: 2px; background: #6366f1; }
    }
  }
}

.submission-row {
  background: rgba(255, 255, 255, 0.02);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.2s;
  &:hover { background: rgba(255, 255, 255, 0.04); border-color: rgba(255, 255, 255, 0.1); }
  .row-verdict { flex-shrink: 0; }
  .row-details { display: flex; flex-direction: column; gap: 2px; .row-time { font-size: 12px; color: #fff; font-weight: 600; } .row-metrics { font-size: 11px; color: #71717a; } .row-language { font-size: 10px; color: #6366f1; font-weight: 700; text-transform: uppercase; } }
}

.section-title { font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 8px; }
.section-desc { font-size: 14px; color: #71717a; margin-bottom: 20px; }

.nexus-markdown {
  color: rgba(255, 255, 255, 0.8);
  font-size: 15px;
  line-height: 1.7;
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 24px;
}

.metric-card {
  background: rgba(255, 255, 255, 0.03);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 16px;
  label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #71717a; margin-bottom: 8px; display: block; }
  .metric-value { font-size: 20px; font-weight: 800; color: #fff; margin-bottom: 4px; }
  .metric-beats { font-size: 11px; color: #71717a; span { color: #10b981; font-weight: 700; } }
}

.code-preview-section {
  background: #000;
  border-radius: 16px;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  overflow: hidden;
  .preview-header { background: rgba(255, 255, 255, 0.02); padding: 8px 16px; display: flex; justify-content: space-between; align-items: center; .lang-tag { font-size: 10px; font-weight: 700; color: #6366f1; text-transform: uppercase; } .copy-tiny-btn { background: transparent; border: none; color: #71717a; font-size: 11px; cursor: pointer; &:hover { color: #fff; } } }
  .code-wrapper { padding: 16px; overflow-x: auto; .nexus-code-block { margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 13px; line-height: 1.6; color: #e4e4e7; } }
}

.nexus-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 32px;
}

.info-card {
  background: rgba(255, 255, 255, 0.02);
  padding: 12px 16px;
  border-radius: 12px;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.1);
    transform: translateY(-2px);
  }

  label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #71717a;
    font-weight: 600;
    margin: 0;
  }

  .value {
    font-size: 14px;
    font-weight: 700;
    color: #fafafa;
  }
}

.diff-low { color: #10b981; }
.diff-mid { color: #f59e0b; }
.diff-high { color: #ef4444; }

/* Terracotta Forge Design System Overrides */
.nexus-forge-header {
  border-bottom: 3px solid #1a1a1a !important;
  background: #0a0a0a !important;
  display: flex;
  align-items: center;
}

.info-panel .panel-header.nexus-forge-header {
  height: 56px !important;
  padding: 0 16px !important;
}

.editor-stage .stage-header.nexus-forge-header {
  height: 52px !important;
  padding: 0 16px !important;
}

.result-stage .stage-header.nexus-forge-header {
  height: 48px !important;
  padding: 0 16px !important;
}

.panel-content {
  padding: 16px !important;
}

.action-btn {
  height: 36px !important;
  padding: 0 20px !important;
  border: 3px solid !important;
  border-radius: 0 !important;
  font-family: 'Space Grotesk', sans-serif !important;
  font-weight: 700 !important;
  font-size: 14px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.5px !important;
  transition: all 0.2s !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}

.nexus-forge-btn-primary {
  background: #c96442 !important;
  border-color: #c96442 !important;
  color: #0a0a0a !important;
  box-shadow: 4px 4px 0 rgba(201, 100, 66, 0.3) !important;
  
  &:hover {
    transform: translate(-2px, -2px) !important;
    box-shadow: 6px 6px 0 rgba(201, 100, 66, 0.4) !important;
  }
  
  &:active {
    transform: translate(0, 0) !important;
    box-shadow: 2px 2px 0 rgba(201, 100, 66, 0.2) !important;
  }
}

.nexus-forge-btn-secondary {
  background: transparent !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
  color: #e4e4e7 !important;
  
  &:hover {
    border-color: #c96442 !important;
    color: #c96442 !important;
  }
}

.problem-title {
  font-size: 28px !important;
  font-weight: 900 !important;
  font-family: 'Space Grotesk', sans-serif !important;
  margin-bottom: 16px !important;
}

.section-title {
  font-size: 18px !important;
  font-weight: 700 !important;
  font-family: 'Space Grotesk', sans-serif !important;
  margin-bottom: 12px !important;
}

.contest-mini-timer {
  background: #1a1a1a !important;
  border: 2px solid #333 !important;
  padding: 4px 12px !important;
  border-radius: 0 !important;
  font-family: 'JetBrains Mono', monospace !important;
  font-weight: 700 !important;
  font-size: 14px !important;
  color: #fff !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  
  &.warning {
    border-color: #c96442 !important;
    color: #c96442 !important;
    animation: pulse-timer 1s infinite;
  }
}

@keyframes pulse-timer {
  0% { opacity: 1; }
  50% { opacity: 0.7; }
  100% { opacity: 1; }
}

.result-table {
  width: 100%;
  border-collapse: collapse;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  
  th {
    background: #1a1a1a;
    border: 1px solid #333;
    padding: 8px 12px;
    text-align: left;
    color: #8b949e;
    font-weight: 600;
  }
  
  td {
    border: 1px solid #333;
    padding: 8px 12px;
    color: #e6edf3;
  }
  
  tr:nth-child(even) {
    background: rgba(255, 255, 255, 0.02);
  }
}

</style>
