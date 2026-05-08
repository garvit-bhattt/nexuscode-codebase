<template>
  <div class="database-problem-view">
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
      <div class="dock-item" :class="{ active: activeTab === 'editorial' }" @click="activeTab = 'editorial'" title="Editorial">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="dock-svg"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
      </div>
      <div class="dock-item" :class="{ active: activeTab === 'discussion' }" @click="activeTab = 'discussion'" title="Discussion">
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
        <div class="difficulty-badge" :class="problem.difficulty.toLowerCase()">
          {{ problem.difficulty }}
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
            <button class="action-btn submit nexus-forge-btn-primary" @click="handleSubmitCode" :loading="submitting">
              <Icon type="ios-cloud-upload" /> Submit Query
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
import time from '@/utils/time'

export default {
  name: 'DatabaseProblemView',
  components: {
    PerformanceChart,
    MonacoEditor,
    SubmissionList,
    ProblemDiscussion,
    ProblemStatsChart
  },
  props: {
    problem: { type: Object, required: true },
    contestId: { type: String, default: '' }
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
      // Use whichever language key the problem actually supports
      if (this.problem.languages && this.problem.languages.length > 0) {
        return this.problem.languages[0]
      }
      return 'SQL'
    },
    parsedSchema() {
      // Parse CREATE TABLE statements from the description HTML
      const desc = this.problem.description || ''
      const tables = []

      // Match CREATE TABLE statements
      const createRegex = /Create\s+table\s+(?:If\s+Not\s+Exists\s+)?(\w+)\s*\(([^)]+)\)/gi
      let match
      while ((match = createRegex.exec(desc)) !== null) {
        const tableName = match[1]
        const colDefs = match[2]
        const columns = []

        // Parse column definitions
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

      // Fallback: if no CREATE TABLE found, try to find table names mentioned in code blocks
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
    // Load template — try SQL first, then MySQL for backward compatibility
    this.code = this.problem.template.SQL || this.problem.template.MySQL || '-- Write your SQL query here\n'
    // Strip the comment placeholder if that's all there is
    if (this.code.trim() === '# Write your MySQL query statement below') {
      this.code = '-- Write your SQL query here\nSELECT '
    }
  },
  methods: {
    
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
      let func = this.contestId ? 'getContestSubmissionList' : 'getSubmissionList'
      let params = {
        problem_id: this.problem._id,
        offset,
        limit,
        myself: myself ? '1' : '0'
      }
      if (this.contestId) {
        params.contest_id = this.contestId
      }
      api[func](offset, limit, params).then(res => {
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
        } else if (err.response && err.response.data && err.response.data.error) {
          this.editorialError = err.response.data.error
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
      // account for dock width (52px)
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
    toggleSettings() {
      this.$emit('toggle-settings')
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
          contest_id: this.contestId || undefined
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
            // 6 = PENDING, 7 = JUDGING — keep polling
            setTimeout(check, 1500)
            return
          }

          this.submitting = false

          if (status === 0) {
            // ACCEPTED — extract the output from info.data
            this.resultStatus = { type: 'success', text: 'Accepted' }
            this._extractResults(submission)
          } else if (status === -2) {
            // COMPILE ERROR
            this.resultStatus = { type: 'error', text: 'Compile Error' }
            this.error = submission.info || 'Compilation failed'
          } else if (status === -1) {
            // WRONG ANSWER
            this.resultStatus = { type: 'error', text: 'Wrong Answer' }
            this._extractResults(submission)
          } else {
            // Other errors (TLE, MLE, RE, SE)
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
      // Try to parse the output from the judge's response
      // The output is in info.data[0].output for the first test case
      try {
        const infoData = submission.info && submission.info.data
        if (infoData && Array.isArray(infoData) && infoData[0] && infoData[0].output) {
          const parsed = JSON.parse(infoData[0].output)
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.results = parsed
            return
          }
        }
      } catch (e) {
        // Fallback
      }

      // Fallback: try statistic_info.err_info for error output
      if (submission.statistic_info && submission.statistic_info.err_info) {
        this.error = submission.statistic_info.err_info
      } else if (!this.results) {
        this.results = []
      }
    },
    handleSubmitCode() {
      // Use the same flow as Run — submit creates a submission
      this.handleRunCode()
    }
  }
}
</script>

<style lang="less" scoped>
.database-problem-view {
  position: relative;
  width: 100%;
  height: calc(100vh - 50px);
  margin-top: 50px;
  padding: 8px;
  gap: 8px;
  background: #09090b;
  display: flex;
  overflow: hidden;
  color: #e4e4e7;
}

/* Glassmorphism Panel Base */
.nexus-panel {
  background: rgba(15, 15, 18, 0.6);
  backdrop-filter: blur(12px);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Nexus Dock */
.nexus-dock {
  width: 52px;
  background: rgba(9, 9, 11, 0.8);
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

  .dock-spacer { flex: 1; }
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

    .panel-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #71717a;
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
  height: 42px;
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
}

.editor-stage {
  flex: 3;
  background: #0c0c0e;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .editor-wrapper {
    flex: 1;
    overflow: hidden;
  }

  .stage-actions {
    display: flex;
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

      &.run {
        background: rgba(255, 255, 255, 0.05);
        color: #e4e4e7;
        &:hover { background: rgba(255, 255, 255, 0.1); }
      }

      &.submit {
        background: #6366f1;
        color: #fff;
        &:hover { background: #4f46e5; box-shadow: 0 0 15px rgba(99, 102, 241, 0.4); }
      }
    }
  }
}

.result-stage {
  flex: 2;
  
  .result-content {
    flex: 1;
    padding: 20px;
    display: flex;
    flex-direction: column;
  }

  .table-container {
    overflow-x: auto;
    border-radius: 12px;
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
  }

  .result-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;

    th {
      background: rgba(255, 255, 255, 0.03);
      padding: 10px 16px;
      text-align: left;
      font-weight: 600;
      color: #71717a;
      border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
    }

    td {
      padding: 10px 16px;
      border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.04);
      color: #e4e4e7;
    }

    tr:last-child td { border-bottom: none; }
  }

  .status-badge {
    font-size: 10px;
    font-weight: 700;
    padding: 2px 10px;
    border-radius: 999px;
    &.success { background: rgba(16, 185, 129, 0.15); color: #10b981; }
    &.error { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
  }

  .empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #3f3f46;
    gap: 12px;
    p { font-size: 13px; }
  }
}

.nexus-resizer {
  width: 10px;
  margin: 0 -3px;
  height: 100%;
  cursor: col-resize;
  position: relative;
  transition: background 0.2s, width 0.2s;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  flex-shrink: 0;
}

.nexus-resizer::before {
  content: '';
  position: absolute;
  width: 2px;
  height: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.2s;
  border-radius: 2px;
}

.nexus-resizer:hover::before,
.nexus-resizer.dragging::before {
  background: rgba(99, 102, 241, 0.5);
  width: 4px;
}

.resizer-nub {
  width: 4px;
  height: 32px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  z-index: 2;
  transition: all 0.2s;
}

.nexus-resizer:hover .resizer-nub,
.nexus-resizer.dragging .resizer-nub {
  background: rgba(255, 255, 255, 0.8);
  height: 40px;
}

.schema-tab {
  .section-title { font-size: 15px; margin-bottom: 6px; color: #fafafa; }
  .section-desc { font-size: 12px; color: #71717a; margin-bottom: 24px; }

  .table-definition {
    background: rgba(255, 255, 255, 0.02);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
    border-radius: 12px;
    margin-bottom: 16px;
    overflow: hidden;

    .table-header {
      padding: 10px 16px;
      background: rgba(255, 255, 255, 0.03);
      display: flex;
      align-items: center;
      gap: 10px;
      color: #818cf8;
      font-weight: 700;
      font-size: 13px;
    }

    .column-list {
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;

      .column-item {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        .col-name { color: #e4e4e7; font-weight: 500; }
        .col-type { color: #52525b; font-family: monospace; }
      }
    }
  }
}

.loader-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: #71717a;
}


.nexus-tabs {
  display: flex;
  background: transparent;
}
.nexus-tabs .tab-item {
  background: transparent;
  border: none;
  padding: 8px 4px;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}
.nexus-tabs .tab-item:hover { color: #fafafa; }
.nexus-tabs .tab-item.active { color: #6366f1; }
.nexus-tabs .tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: #6366f1;
  border-radius: 2px 2px 0 0;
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
}
.info-card:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}
.info-card label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #71717a;
  font-weight: 600;
  margin: 0;
}
.info-card .value {
  font-size: 14px;
  font-weight: 700;
  color: #fafafa;
}
.diff-low { color: #10b981; }
.diff-mid { color: #f59e0b; }
.diff-high { color: #ef4444; }

/* Submissions Sleek Design */
.submission-panel-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.inner-tabs {
  display: flex;
  background: rgba(0, 0, 0, 0.2);
  padding: 4px;
  border-radius: 8px;
  margin-bottom: 16px;
  width: fit-content;
}
.inner-tab {
  background: transparent;
  color: #71717a;
  border: none;
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.inner-tab.active {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.submission-list-view .nexus-table {
  background: transparent !important;
}
.nexus-table th {
  background: rgba(255, 255, 255, 0.03) !important;
  color: #a1a1aa !important;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05) !important;
}
.nexus-table td {
  background: transparent !important;
  color: #e4e4e7 !important;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.03) !important;
}
.nexus-table tr:hover td {
  background: rgba(255, 255, 255, 0.02) !important;
}

.older-submissions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.submission-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.02);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.04);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.submission-row:hover {
  background: rgba(255, 255, 255, 0.05);
  transform: translateY(-1px);
  border-color: rgba(99, 102, 241, 0.3);
}
.row-details {
  display: flex;
  align-items: center;
  gap: 16px;
}
.row-time { color: #a1a1aa; font-size: 12px; }
.row-metrics { color: #71717a; font-size: 12px; font-family: monospace; }
.row-language { 
  font-size: 11px; 
  padding: 2px 8px; 
  background: rgba(99, 102, 241, 0.15); 
  color: #818cf8; 
  border-radius: 4px;
}

/* Editorial Sleek Design */
.editorial-view .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.1);
  text-align: center;
  color: #a1a1aa;
}
.action-btn.unlock-btn {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
  transition: all 0.2s ease;
  margin-top: 16px;
}
.action-btn.unlock-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4);
}

/* Detailed Submission View */
.submission-detail-view {
  background: rgba(255, 255, 255, 0.02);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
}
.verdict-banner {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
}
.verdict-banner.verdict-ac { background: rgba(16, 185, 129, 0.1); color: #10b981; border: var(--nexus-border-width) solid rgba(16, 185, 129, 0.2); }
.verdict-banner.verdict-err { background: rgba(239, 68, 68, 0.1); color: #ef4444; border: var(--nexus-border-width) solid rgba(239, 68, 68, 0.2); }
.verdict-banner.verdict-ce { background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: var(--nexus-border-width) solid rgba(245, 158, 11, 0.2); }
.back-btn-banner {
  background: transparent;
  border: none;
  color: inherit;
  font-size: 20px;
  cursor: pointer;
  opacity: 0.7;
}
.back-btn-banner:hover { opacity: 1; }
.verdict-title { font-size: 20px; font-weight: 700; margin: 0; }
.submission-timestamp { font-size: 12px; opacity: 0.8; margin: 4px 0 0 0; }
.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}
.metric-card {
  background: rgba(0, 0, 0, 0.2);
  padding: 16px;
  border-radius: 8px;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
}
.metric-card label { color: #a1a1aa; font-size: 12px; font-weight: 600; text-transform: uppercase; }
.metric-card .metric-value { font-size: 24px; font-weight: 700; color: #fafafa; margin-top: 8px; }
.code-preview-section {
  background: #1e1e1e;
  border-radius: 8px;
  overflow: hidden;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
}
.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
}
.nexus-code-block {
  margin: 0;
  padding: 16px;
  font-family: 'Fira Code', monospace;
  font-size: 13px;
  color: #d4d4d4;
  overflow-x: auto;
}
.copy-tiny-btn {
  background: transparent;
  color: #a1a1aa;
  border: none;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}
.copy-tiny-btn:hover { color: #fff; }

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

.tab-content {
  padding: 0 !important;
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

.nexus-info-grid {
  gap: 12px !important;
  .info-card {
    padding: 12px !important;
  }
}

.submission-row {
  height: 56px !important;
  padding: 8px 12px !important;
}

.inner-tabs .inner-tab {
  height: 40px !important;
  padding: 8px 16px !important;
}

.table-definition {
  border: 3px solid #1a1a1a !important;
  border-radius: 0 !important;
  margin-bottom: 12px !important;
  background: #0d0d0d !important;
  
  .table-header {
    background: #1a1a1a !important;
    height: 40px !important;
    padding: 0 12px !important;
    border-radius: 0 !important;
  }
  
  .column-item {
    height: 32px !important;
    padding: 0 12px !important;
    border-bottom: 1px solid rgba(255,255,255,0.05) !important;
  }
}

.result-table {
  border: 3px solid #1a1a1a !important;
  
  thead th {
    background: #1a1a1a !important;
    height: 36px !important;
    padding: 0 12px !important;
  }
  
  tbody td {
    height: 32px !important;
    padding: 0 12px !important;
    border-bottom: 1px solid rgba(255,255,255,0.05) !important;
  }
}

</style>
