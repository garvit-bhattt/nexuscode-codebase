<template>
  <div>
    <div class="nexus-problem-container">
      <!-- Left Panel: Problem Discovery (50%) -->
      <div class="problem-intel nexus-panel">
        <div class="panel-header">
          <h1 class="problem-title">{{ problem.title }}</h1>
        </div>

        <!-- Minimalist Multi-Tabs -->
        <div class="nexus-tabs">
          <button class="tab-item" :class="{ active: activePanel === 'description' }"
            @click="activePanel = 'description'">Description</button>
          <button class="tab-item" :class="{ active: activePanel === 'info' }"
            @click="activePanel = 'info'">Information</button>
          <button class="tab-item" :class="{ active: activePanel === 'editorial' }"
            @click="activePanel = 'editorial'">Editorial</button>
          <button class="tab-item"
            :class="{ active: activePanel === 'submissions' || activePanel === 'my-submissions' }"
            @click="activePanel = 'submissions'">Submissions</button>
          <button class="tab-item" :class="{ active: activePanel === 'discussion' }"
            @click="activePanel = 'discussion'">Discussion</button>
        </div>

        <div class="panel-content nexus-scrollbar">
          <transition name="fade-fast" mode="out-in">
            <div :key="activePanel">
              <!-- Description Tab -->
              <template v-if="activePanel === 'description'">
                <section class="content-section">
                  <div class="section-heading">
                    <FlameIcon :size="18" color="#f87171" style="margin-right: 8px;"></FlameIcon>
                    Question
                  </div>
                  <div class="markdown-body" v-html="problem.description" v-katex></div>
                </section>
                <section class="content-section" v-if="problem.input_description">
                  <div class="section-heading">
                    <FlameIcon :size="18" color="#fb923c" style="margin-right: 8px;"></FlameIcon>
                    Input
                  </div>
                  <div class="markdown-body" v-html="problem.input_description"></div>
                </section>
                <section class="content-section" v-if="problem.output_description">
                  <div class="section-heading">
                    <FlameIcon :size="18" color="#fbbf24" style="margin-right: 8px;"></FlameIcon>
                    Output
                  </div>
                  <div class="markdown-body" v-html="problem.output_description"></div>
                </section>
                <section v-if="problem.samples && problem.samples.length" class="content-section">
                  <div class="section-heading">
                    <FlameIcon :size="18" color="#f472b6" style="margin-right: 8px;"></FlameIcon>
                    Example Cases
                  </div>
                  <div v-for="(sample, index) in problem.samples" :key="index" class="sample-pair">
                    <div class="sample-box">
                      <header><span class="box-label">Input</span><button class="copy-btn"
                          v-clipboard:copy="sample.input" v-clipboard:success="onCopy">
                          <Icon type="ios-copy-outline"></Icon>
                        </button></header>
                      <pre class="code-block">{{ sample.input }}</pre>
                    </div>
                    <div class="sample-box">
                      <header><span class="box-label">Output</span></header>
                      <pre class="code-block">{{ sample.output }}</pre>
                    </div>
                  </div>
                </section>
                <section v-if="problem.hint" class="content-section">
                  <div class="section-heading">
                    <FlameIcon :size="18" color="#a78bfa" style="margin-right: 8px;"></FlameIcon>
                    Hint
                  </div>
                  <div class="markdown-body" v-html="problem.hint"></div>
                </section>
              </template>

              <!-- Information Tab -->
              <template v-if="activePanel === 'info'">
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
                  <div class="info-card">
                    <label>Time Limit</label>
                    <div class="value">{{ problem.time_limit }}ms</div>
                  </div>
                  <div class="info-card">
                    <label>Memory Limit</label>
                    <div class="value">{{ problem.memory_limit }}MB</div>
                  </div>
                </div>

                <div class="nexus-tags-container">
                  <div class="section-heading">Tags</div>
                  <div class="tags-list">
                    <span v-for="(tag, index) in problem.tags" :key="tag" class="nexus-chip"
                      :class="'nexus-tag-' + (index % 6 + 1)">
                      {{ tag }}
                    </span>
                  </div>
                </div>
              </template>

              <!-- Editorial Panel -->
              <template v-if="activePanel === 'editorial'">
                <div class="editorial-view">
                  <div v-if="editorialLoading" class="loading-state">
                    <Spin size="large"></Spin>
                  </div>
                  <div v-else-if="editorial" class="markdown-body" v-html="editorial"></div>
                  <div v-else class="empty-state">
                    <p>Solve this problem to unlock the solution.</p>
                    <Button type="primary" ghost @click="loadEditorial">Unlock Editorial</Button>
                  </div>
                </div>
              </template>

              <!-- Submissions Panel with Inner Tabs -->
              <template v-if="activePanel === 'submissions' || activePanel === 'my-submissions'">
                <div class="submission-list-view">
                  <div class="inner-tabs">
                    <button class="inner-tab" :class="{ active: !submissionTabMyself }"
                      @click="submissionTabMyself = false; fetchSubmissions(false); showAnalysis = false">All
                      Submissions</button>
                    <button class="inner-tab" :class="{ active: submissionTabMyself }"
                      @click="submissionTabMyself = true; fetchSubmissions(true)">My Submissions</button>
                  </div>

                  <!-- Post-Submission Analysis Panel -->
                  <SubmissionAnalysis v-if="submissionTabMyself && showAnalysis && latestSubmission"
                    :submission="latestSubmission" @on-close="showAnalysis = false">
                  </SubmissionAnalysis>

                  <Table :columns="submissionTabMyself ? mySubmissionColumns : allSubmissionColumns"
                    :data="submissionTabMyself ? mySubmissions : allSubmissions" disabled-hover size="small"
                    class="nexus-table" @on-row-click="showSolution"></Table>
                </div>
              </template>

              <!-- Discussion Panel -->
              <template v-if="activePanel === 'discussion'">
                <ProblemDiscussion :problemID="problem._id" :contestID="contestID" :currentCode="code">
                </ProblemDiscussion>
              </template>
            </div>
          </transition>
        </div>
      </div>

      <!-- Right Panel: Code Hub (50%) -->
      <div class="code-hub">
        <!-- Editor Panel -->
        <div class="editor-sub-panel nexus-panel">
          <div class="hub-header">
            <div class="lang-selector">
              <Select :value="language" @on-change="onChangeLang" size="small" class="nexus-select"
                style="width: 120px;">
                <Option v-for="item in problem.languages" :value="item" :key="item">{{ item }}</Option>
              </Select>
            </div>
            <div class="hub-controls">
              <button class="icon-btn" @click="formatCode" title="Format Code">
                <Icon type="ios-code-working" />
              </button>
              <button class="icon-btn" @click="onResetToTemplate" title="Reset Code">
                <Icon type="ios-refresh" />
              </button>
            </div>
          </div>
          <div class="editor-container">
            <MonacoEditor ref="monacoEditor" v-model="code" :language="language" theme="vs-dark" @change="onCodeChange">
            </MonacoEditor>
          </div>
        </div>

        <!-- Terminal Panel -->
        <div class="terminal-sub-panel nexus-panel">
          <div class="terminal-header">
            <div class="terminal-tabs">
              <button class="term-tab active">
                <Icon type="ios-terminal" />
                <span>Console</span>
              </button>
            </div>
            <div class="terminal-actions">
              <button class="nexus-btn secondary" @click="runCode" :disabled="runningCode">
                <Icon v-if="runningCode" type="load-c" class="ivu-load-loop"></Icon>
                <Icon v-else type="ios-play"></Icon>
                <span>Run</span>
              </button>
              <button class="nexus-btn primary" @click="submitCode" :disabled="submitting">
                <Icon v-if="submitting" type="load-c" class="ivu-load-loop"></Icon>
                <Icon v-else type="ios-rocket"></Icon>
                <span>Submit</span>
              </button>
            </div>
          </div>

          <!-- Status Indicator Bar -->
          <div v-if="submitting || submitted || runningCode" class="status-indicator-bar"
            :class="{ 'submitting': submitting, 'running': runningCode, 'accepted': result.result === 0, 'error': result.result !== 0 && result.result !== 9 && !submitting && !runningCode }">
            <template v-if="submitting">
              <Icon type="load-c" class="ivu-load-loop"></Icon>
              <span>Submitting to Judge...</span>
            </template>
            <template v-else-if="runningCode">
              <Icon type="load-c" class="ivu-load-loop"></Icon>
              <span>Executing Code...</span>
            </template>
            <template v-else-if="result.result === 9">
              <Icon type="load-c" class="ivu-load-loop"></Icon>
              <span>Pending in Queue...</span>
            </template>
            <template v-else-if="result.result === 0">
              <Icon type="ios-checkmark-circle"></Icon>
              <span>Accepted</span>
            </template>
            <template v-else>
              <Icon type="ios-close-circle"></Icon>
              <span>{{ getResultName(result.result) }}</span>
            </template>
          </div>

          <div class="terminal-body nexus-scrollbar" ref="terminalLogs">
            <div v-if="logs.length === 0" class="terminal-placeholder">
              Ready to execute. Select a language and click 'Run' to test your code.
            </div>
            <div v-else class="logs">
              <div v-for="(log, idx) in logs" :key="idx" class="log-entry" :class="log.type">
                <span class="prompt noselect">></span>
                <span v-html="log.message"></span>
              </div>
            </div>

            <div class="custom-input-section">
              <label>Custom Input</label>
              <textarea v-model="customInput" placeholder="Enter standard input here..."></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Submission Modal -->
    <Modal v-model="codeModalVisible" title="Submission Detail" width="800" class-name="nexus-modal">
      <div v-if="submissionModalLoading" class="loading-state">
        <Spin size="large"></Spin>
      </div>
      <div v-else class="modal-editor-container">
        <MonacoEditor v-model="submissionCode" :language="language" :options="{ readOnly: true, automaticLayout: true }"
          theme="vs-dark"></MonacoEditor>
      </div>
      <div slot="footer">
        <Button ghost v-clipboard:copy="submissionCode" v-clipboard:success="onCopy">Copy Code</Button>
        <Button type="primary" @click="codeModalVisible = false">Close</Button>
      </div>
    </Modal>
  </div>
</template>

<script>
// Rebuild trigger 2025-12-07
import { mapGetters, mapActions } from 'vuex'
import { types } from '../../../../store'
import MonacoEditor from '@oj/components/MonacoEditor.vue'
import storage from '@/utils/storage'
import { FormMixin } from '@oj/components/mixins'
import { JUDGE_STATUS, CONTEST_STATUS, buildProblemCodeKey } from '@/utils/constants'
import api from '@oj/api'
import ojUtils from '@/utils/utils'
import { pie, largePie } from './chartData'
import FlameIcon from '@oj/components/FlameIcon.vue'
import ProblemDiscussion from './ProblemDiscussion.vue'
import SubmissionAnalysis from './SubmissionAnalysis.vue'

// 只显示这些状态的图形占用
const filtedStatus = ['-1', '-2', '0', '1', '2', '3', '4', '8']

export default {
  name: 'Problem',
  components: {
    MonacoEditor,
    FlameIcon,
    ProblemDiscussion,
    SubmissionAnalysis
  },
  mixins: [FormMixin],
  data() {
    return {
      statusVisible: false,
      captchaRequired: false,
      graphVisible: false,

      // ...
      mySubmissionCount: 0,
      mySubmissions: [],
      allSubmissions: [],
      codeModalVisible: false,
      submissionCode: '',
      submissionModalLoading: false,
      mySubmissionColumns: [
        {
          title: 'Status',
          align: 'center',
          render: (h, params) => {
            return h('Tag', {
              props: {
                color: JUDGE_STATUS[params.row.result].color
              }
            }, JUDGE_STATUS[params.row.result].name)
          }
        },
        {
          title: 'Time',
          align: 'center',
          render: (h, params) => {
            if (!params.row.statistic_info) {
              console.log('Missing statistic_info for row:', params.row)
            }
            const time = params.row.statistic_info && params.row.statistic_info.time_cost
            return h('span', time !== undefined ? time + 'ms' : '--')
          }
        },
        {
          title: 'Memory',
          align: 'center',
          render: (h, params) => {
            const memory = params.row.statistic_info && params.row.statistic_info.memory_cost
            return h('span', memory !== undefined ? (parseInt(memory) / 1024 / 1024).toFixed(0) + 'MB' : '--')
          }
        },
        {
          title: 'Language',
          align: 'center',
          key: 'language'
        }
      ],
      allSubmissionColumns: [
        {
          title: 'User',
          align: 'center',
          render: (h, params) => {
            return h('span', params.row.username)
          }
        },
        {
          title: 'Status',
          align: 'center',
          render: (h, params) => {
            return h('Tag', {
              props: {
                color: JUDGE_STATUS[params.row.result].color
              }
            }, JUDGE_STATUS[params.row.result].name)
          }
        },
        {
          title: 'Time',
          align: 'center',
          render: (h, params) => {
            const time = params.row.statistic_info && params.row.statistic_info.time_cost
            return h('span', time !== undefined ? time + 'ms' : '--')
          }
        },
        {
          title: 'Memory',
          align: 'center',
          render: (h, params) => {
            const memory = params.row.statistic_info && params.row.statistic_info.memory_cost
            return h('span', memory !== undefined ? (parseInt(memory) / 1024 / 1024).toFixed(0) + 'MB' : '--')
          }
        },
        {
          title: 'Language',
          align: 'center',
          key: 'language'
        }
      ],
      // ...

      // ...
      captchaSrc: '',
      contestID: '',
      problemID: '',
      submitting: false,
      submissionExists: false,
      statusVisible: false,
      code: '',
      language: 'C++',
      theme: 'solarized',
      submissionId: '',
      submitted: false,
      result: {
        result: 9
      },
      problem: {
        title: '',
        description: '',
        hint: '',
        my_status: '',
        template: {},
        languages: [],
        created_by: {
          username: ''
        },
        tags: [],
        io_mode: { 'io_mode': 'Standard IO' },
        prev_id: null,
        next_id: null
      },
      pie: pie,
      largePie: largePie,
      // echarts 无法获取隐藏dom的大小，需手动指定
      largePieInitOpts: {
        width: '500',
        height: '480'
      },
      editorial: null,
      editorialLoading: false,
      editorialError: null,
      activePanel: 'description', // set default to description
      submissionTabMyself: false,
      discussionMessage: '',
      hintLoading: false,
      hintVisible: false,
      hintContent: '',
      // Console / Test Runner
      consoleExpanded: false,
      customInput: '',
      runningCode: false,
      runOutput: null,
      runError: false,
      runStats: null,
      logs: [],
      latestSubmission: null,
      showAnalysis: false
    }
  },
  // ...
  beforeRouteEnter(to, from, next) {
    let problemCode = storage.get(buildProblemCodeKey(to.params.problemID, to.params.contestID))
    if (problemCode) {
      next(vm => {
        vm.language = problemCode.language
        vm.code = problemCode.code
        vm.theme = problemCode.theme
      })
    } else {
      next()
    }
  },
  mounted() {
    this.$store.commit(types.CHANGE_CONTEST_ITEM_VISIBLE, { menu: false })
    // Ensure scrolling works in fullscreen during contest? No, user wants disabled scrolling for the page.
    // We enforce hidden overflow on the body to let the split-container handle internal scrolling.
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    // Set default editor theme based on global theme
    this.updateThemeFromGlobal()

    // Listen for theme changes
    this.themeObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          this.updateThemeFromGlobal()
        }
      })
    })
    this.themeObserver.observe(document.body, { attributes: true })

    this.init()
  },
  beforeDestroy() {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
    if (this.themeObserver) {
      this.themeObserver.disconnect()
    }
  },
  methods: {
    handleTabClick(name) {
      if (name === 'my-submissions') {
        this.fetchSubmissions(true)
      } else if (name === 'all-submissions') {
        this.fetchSubmissions(false)
      }
    },

    ...mapActions(['changeDomTitle']),
    updateThemeFromGlobal() {
      if (document.body.classList.contains('dark-mode')) {
        this.theme = 'material'
      } else {
        this.theme = 'solarized'
      }
    },
    handleViewOverview() {
      this.$router.push({ name: 'contest-details', params: { contestID: this.contestID } })
    },
    handleSubmitContest() {
      this.$Modal.confirm({
        title: 'Submit Contest',
        content: 'Are you sure you want to finish and submit the contest? You will be redirected to the overview page.',
        onOk: () => {
          // Submit all localStorage data to backend
          this.$store.dispatch('submitContestFromLocal', this.contestID).then(() => {
            this.$store.commit(types.CONTEST_RESET_LOCK, { contestID: this.contestID })
            document.documentElement.style.overflow = ''
            document.body.style.overflow = ''
            this.$Message.success('Contest submitted successfully')
            this.$router.push({ name: 'contest-details', params: { contestID: this.contestID } })
          }).catch(() => {
            this.$Message.error('Failed to submit contest')
          })
        }
      })
    },
    sendDiscussion() {
      const msg = this.discussionMessage.trim()
      if (!msg) { return }
      if (!this.$store.getters.isAuthenticated) {
        this.$Message.warning('Please login to post a discussion message')
        this.$store.dispatch('changeModalStatus', { mode: 'login', visible: true })
        return
      }
      const payload = { problem_id: this.problemID, message: msg }
      api.createDiscussion(payload).then(() => {
        this.$Message.success('Message sent')
        this.discussionMessage = ''
      }).catch((err) => {
        const msg = (err && err.data && err.data.data) || 'Failed to send message'
        this.$Message.error(msg)
      })
    },
    goToSubmissions() {
      this.$router.push(this.submissionRoute)
    },
    init() {
      this.$Loading.start()
      this.contestID = this.$route.params.contestID
      this.problemID = this.$route.params.problemID
      this.fetchMySubmissionCount()
      let func = this.$route.name === 'problem-details' ? 'getProblem' : 'getContestProblem'
      api[func](this.problemID, this.contestID).then(res => {
        this.$Loading.finish()
        let problem = res.data.data
        this.changeDomTitle({ title: problem.title })
        api.submissionExists(problem.id).then(res => {
          this.submissionExists = res.data.data
        })
        problem.languages = problem.languages.sort()
        this.problem = problem
        if (problem.statistic_info) {
          this.changePie(problem)
        }

        // 在beforeRouteEnter中修改了, 说明本地有code，无需加载template
        if (this.code !== '') {
          return
        }
        // try to load problem template
        this.language = this.problem.languages[0]
        let template = this.problem.template
        if (template && template[this.language]) {
          this.code = template[this.language]
        }
      }, () => {
        this.$Loading.error()
      })
    },
    changePie(problemData) {
      // 只显示特定的一些状态
      for (let k in problemData.statistic_info) {
        if (filtedStatus.indexOf(k) === -1) {
          delete problemData.statistic_info[k]
        }
      }
      let acNum = problemData.accepted_number
      let data = [
        { name: 'WA', value: problemData.submission_number - acNum },
        { name: 'AC', value: acNum }
      ]
      this.pie.series[0].data = data
      // 只把大图的AC selected下，这里需要做一下deepcopy
      let data2 = JSON.parse(JSON.stringify(data))
      data2[1].selected = true
      this.largePie.series[1].data = data2

      // 根据结果设置legend,没有提交过的legend不显示
      let legend = Object.keys(problemData.statistic_info).map(ele => JUDGE_STATUS[ele].short)
      if (legend.length === 0) {
        legend.push('AC', 'WA')
      }
      this.largePie.legend.data = legend

      // 把ac的数据提取出来放在最后
      let acCount = problemData.statistic_info['0']
      delete problemData.statistic_info['0']

      let largePieData = []
      Object.keys(problemData.statistic_info).forEach(ele => {
        largePieData.push({ name: JUDGE_STATUS[ele].short, value: problemData.statistic_info[ele] })
      })
      largePieData.push({ name: 'AC', value: acCount })
      this.largePie.series[0].data = largePieData
    },
    handleRoute(route) {
      this.$router.push(route)
    },
    onChangeLang(newLang) {
      if (this.problem.template[newLang]) {
        if (this.code.trim() === '') {
          this.code = this.problem.template[newLang]
        }
      }
      this.language = newLang
    },
    onChangeTheme(newTheme) {
      this.theme = newTheme
    },
    renderSubmissionTime(h, params) {
      return h('span', params.row.statistic_info ? ojUtils.submissionTimeFormat(params.row.statistic_info.time_cost) : '--')
    },
    renderSubmissionMemory(h, params) {
      return h('span', params.row.statistic_info ? ojUtils.submissionMemoryFormat(params.row.statistic_info.memory_cost) : '--')
    },
    onResetToTemplate() {
      this.$Modal.confirm({
        content: this.$i18n.t('m.Are_you_sure_you_want_to_reset_your_code'),
        onOk: () => {
          let template = this.problem.template
          if (template && template[this.language]) {
            this.code = template[this.language]
          } else {
            this.code = ''
          }
        }
      })
    },
    formatCode() {
      this.$refs.monacoEditor.formatCode()
    },

    // ... (previous methods)
    fetchMySubmissionCount() {
      if (!this.$store.getters.isAuthenticated) {
        this.mySubmissionCount = 0
        return
      }
      api.getSubmissionList(0, 1, {
        problem_id: this.problemID,
        myself: '1'
      }).then(res => {
        this.mySubmissionCount = res.data.data.total
      })
    },
    handleTabClick(name) {
      if (name === 'my-submissions') {
        this.fetchSubmissions(true)
      } else if (name === 'all-submissions') {
        this.fetchSubmissions(false)
      }
    },
    fetchSubmissions(myself) {
      let params = {
        problem_id: this.problemID,
        myself: myself ? '1' : '0',
        limit: 20,
        offset: 0
      }
      api.getSubmissionList(0, 20, params).then(res => {
        if (myself) {
          this.mySubmissions = res.data.data.results
        } else {
          this.allSubmissions = res.data.data.results
        }
      })
    },
    showSolution(row) {
      this.submissionCode = ''
      this.codeModalVisible = true
      this.submissionModalLoading = true
      api.getSubmission(row.id).then(res => {
        this.submissionModalLoading = false
        if (res.data.data && res.data.data.code) {
          this.submissionCode = res.data.data.code
        } else {
          this.submissionCode = '// Code not available or access denied.'
        }
      }).catch(() => {
        this.submissionModalLoading = false
        this.submissionCode = '// Error fetching code. You may not have permission.'
      })
    },
    checkSubmissionStatus() {
      // 使用setTimeout避免一些问题
      if (this.refreshStatus) {
        // 如果之前的提交状态检查还没有停止,则停止,否则将会失去timeout的引用造成无限请求
        clearTimeout(this.refreshStatus)
      }
      const checkStatus = () => {
        let id = this.submissionId
        api.getSubmission(id).then(res => {
          this.result = res.data.data
          if (Object.keys(res.data.data.statistic_info).length !== 0) {
            this.submitting = false
            this.submitted = false
            clearTimeout(this.refreshStatus)

            const finalStatus = JUDGE_STATUS[this.result.result]
            const msgType = this.result.result === 0 ? 'success' : 'error' // 0 is Accepted
            this.logs.push({ type: msgType, message: `Result: ${finalStatus.name}` })

            // Update Realtime Metrics
            this.mySubmissionCount++
            this.problem.submission_number++
            if (this.result.result === 0) {
              this.problem.accepted_number++
            }
            // Realtime Update of Submission Lists
            this.fetchSubmissions(true) // Update "My Submissions"
            this.fetchSubmissions(false) // Update "All Submissions"

            // Log details
            if (this.result.result === 0) {
              this.logs.push({ type: 'info', message: `Time: ${this.result.statistic_info.time_cost}ms | Memory: ${(this.result.statistic_info.memory_cost / 1024 / 1024).toFixed(2)}MB` })
            } else {
              if (this.result.statistic_info.err_info) {
                this.logs.push({ type: 'error', message: 'Error Info:' })
                this.logs.push({ type: 'output', message: this.result.statistic_info.err_info })
              }
            }
            this.logs.push({ type: 'info', message: new Date().toLocaleString() })
            this.scrollToBottom()


            // Update problem stats in localStorage if in contest
            if (this.contestID && this.$store.state.contest.started) {
              const submissionResult = res.data.data
              const info = submissionResult.info || {}
              const testcases = info.data || []
              const passedCases = testcases.filter(tc => tc.result === 0).length
              const totalCases = testcases.length

              this.$store.dispatch('updateProblemStatsLocal', {
                contestID: this.contestID,
                problemID: this.problemID,
                stats: {
                  attempts: 1, // will be incremented in store
                  result: submissionResult.result,
                  passed_cases: passedCases,
                  total_cases: totalCases,
                  score: totalCases > 0 ? Math.floor((passedCases / totalCases) * 100) : 0
                }
              })
            }

            this.init()

            // After submission completes, switch to My Submissions tab and show analysis
            this.activePanel = 'submissions'
            this.submissionTabMyself = true
            this.latestSubmission = res.data.data
            this.showAnalysis = true
          } else {
            // Still judging
            // Avoid spamming logs, maybe just update a status line? For now, we wait.
            // this.logs.push({ type: 'info', message: 'Judging...' }) // Can be too spammy
            this.refreshStatus = setTimeout(checkStatus, 2000)
          }
        }, res => {
          this.submitting = false
          clearTimeout(this.refreshStatus)
          this.logs.push({ type: 'error', message: 'Error checking status: ' + (res.data.data || 'Unknown') })
        })
      }
      this.refreshStatus = setTimeout(checkStatus, 2000)
    },
    submitCode() {
      if (this.code.trim() === '') {
        this.$error(this.$i18n.t('m.Code_can_not_be_empty'))
        return
      }
      this.submissionId = ''
      this.result = { result: 9 }
      this.submitting = true

      // Check if in practice mode (for ended contests)
      const isPracticeMode = this.contestID && localStorage.getItem(`practice_mode_${this.contestID}`)

      let data = {
        problem_id: this.problem.id,
        language: this.language,
        code: this.code,
        contest_id: this.contestID
      }

      // Add practice_mode flag if practicing on ended contest
      if (isPracticeMode) {
        data.practice_mode = true
      }

      if (this.captchaRequired) {
        data.captcha = this.captchaCode
      }
      const submitFunc = (data, detailsVisible) => {
        this.statusVisible = true
        // Initialize Console for Submission
        this.consoleExpanded = true
        this.logs = []
        this.logs.push({ type: 'info', message: 'Submitting code...' })

        api.submitCode(data).then(res => {
          this.submissionId = res.data.data && res.data.data.submission_id
          this.logs.push({ type: 'success', message: `Submission ID: ${this.submissionId}` })

          // Save submission to localStorage if in contest
          if (this.contestID && this.$store.state.contest.started) {
            this.$store.dispatch('saveSubmissionLocal', {
              contestID: this.contestID,
              submissionData: {
                submission_id: this.submissionId,
                problem_id: this.problem.id,
                problem_title: this.problem.title,
                language: this.language,
                code: this.code,
                result: 9 // pending initially
              }
            })
          }

          // 定时检查状态
          this.submitting = false
          this.submissionExists = true
          if (!detailsVisible) {
            this.$Modal.success({
              title: this.$i18n.t('m.Success'),
              content: this.$i18n.t('m.Submit_code_successfully')
            })
            return
          }
          this.submitted = true
          this.checkSubmissionStatus()
        }, res => {
          this.getCaptchaSrc()
          if (res.data.data.startsWith('Captcha is required')) {
            this.captchaRequired = true
          }
          this.submitting = false
          this.statusVisible = false
          this.logs.push({ type: 'error', message: 'Submission Failed: ' + (res.data.data || 'Unknown error') })
        })
      }

      if (this.contestRuleType === 'OI' && !this.OIContestRealTimePermission) {
        if (this.submissionExists) {
          this.$Modal.confirm({
            title: '',
            content: '<h3>' + this.$i18n.t('m.You_have_submission_in_this_problem_sure_to_cover_it') + '<h3>',
            onOk: () => {
              // 暂时解决对话框与后面提示对话框冲突的问题(否则一闪而过）
              setTimeout(() => {
                submitFunc(data, false)
              }, 1000)
            },
            onCancel: () => {
              this.submitting = false
            }
          })
        } else {
          submitFunc(data, false)
        }
      } else {
        submitFunc(data, true)
      }
    },
    onCopy(event) {
      this.$success('Code copied')
    },
    onCopyError(e) {
      this.$error('Failed to copy code')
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
    getAIHint() {
      if (this.code.trim() === '') {
        this.$error('Please write some code first so I can help you!')
        return
      }
      this.hintLoading = true
      let data = {
        problem_id: this.problem._id,
        code: this.code,
        language: this.language,
        question: this.discussionMessage // optional: use discussion input as context
      }
      api.getProblemHint(data).then(res => {
        this.hintLoading = false
        // Simple markdown to html conversion (basic) or just display text
        // Since we have v-katex and markdown-body, we can try to render it.
        // For now, let's just wrap in p tags if it's plain text, or rely on existing markdown renderers if available.
        // Actually, let's just use a simple replace for newlines to br for now if not using a full renderer
        this.hintContent = res.data.data.replace(/\n/g, '<br>')
        this.hintVisible = true
      }, _ => {
        this.hintLoading = false
      })
    },
    scrollToBottom() {
      this.$nextTick(() => {
        const logsDiv = this.$refs.terminalLogs
        if (logsDiv) {
          logsDiv.scrollTop = logsDiv.scrollHeight
        }
      })
    },
    getAcRate(ac, total) {
      if (!total) return '0.0%'
      return (ac / total * 100).toFixed(1) + '%'
    },
    getResultName(result) {
      return (JUDGE_STATUS[result] && JUDGE_STATUS[result].name) || 'Unknown'
    },
    runCode() {
      if (this.code.trim() === '') {
        this.$error('Please write some code first!')
        return
      }
      this.runningCode = true
      this.runOutput = '' // reset
      this.runError = false
      this.logs = []
      this.logs.push({ type: 'info', message: 'Running...' })
      this.scrollToBottom()

      let data = {
        problem_id: this.problem.id,
        code: this.code,
        language: this.language,
        input: this.customInput || '' // Ensure not null
      }

      api.runCode(data).then(res => {
        this.runningCode = false
        const result = res.data.data

        if (result.status === 'error') {
          this.logs.push({ type: 'error', message: 'Error encountered:' })
          this.logs.push({ type: 'error', message: result.error })
          this.runError = true
        } else {
          // Check execution result
          // For Run Test, -1 (Wrong Answer) is fine, we just want output.
          // 0 is Accepted. Anything strictly > 0 is TLE/MLE/RE/SE. -2 is CE.
          if (result.result !== 0 && result.result !== -1) {
            this.runError = true
            const resultMap = {
              '-2': 'Compile Error',
              '1': 'Time Limit Exceeded',
              '2': 'Time Limit Exceeded',
              '3': 'Memory Limit Exceeded',
              '4': 'Runtime Error',
              '5': 'System Error'
            }
            const errorMsg = resultMap[result.result] || 'Unknown Error'
            this.logs.push({ type: 'error', message: `Execution Failed (Code ${result.result}): ${errorMsg}` })
            if (result.error) {
              this.logs.push({ type: 'error', message: result.error })
            }
          } else {
            // Success (0) or Wrong Answer (-1) -> Both mean code ran and produced output
            if (result.result === 0) {
              this.logs.push({ type: 'success', message: 'Success! (Matches Expected)' })
            } else {
              this.logs.push({ type: 'warning', message: 'Executed (Output Generated)' })
            }

            // Show stats
            const memoryMB = (result.memory / 1024 / 1024).toFixed(2)
            this.logs.push({ type: 'info', message: `Time: ${result.cpu_time}ms | Memory: ${memoryMB}MB` })

            // Show output
            if (result.output) {
              this.logs.push({ type: 'info', message: 'Output:' })
              this.logs.push({ type: 'output', message: result.output.replace(/\n/g, '<br>') })
              this.runOutput = result.output
            } else {
              this.logs.push({ type: 'info', message: 'Output: (None)' })
              this.runOutput = ''
            }
          }
        }
        // Timestamp
        this.logs.push({ type: 'info', message: new Date().toLocaleString() })
        this.scrollToBottom()
      }, err => {
        this.runningCode = false
        this.logs.push({ type: 'error', message: 'Failed to run code (Network/Server Error)' })
        this.logs.push({ type: 'error', message: (err.data && err.data.error) || err.message })
        this.runError = true
        this.logs.push({ type: 'info', message: new Date().toLocaleString() })
        this.scrollToBottom()
      })
    },
    onCodeChange(val) {
      this.code = val
      storage.set(buildProblemCodeKey(this.$route.params.problemID, this.$route.params.contestID), {
        code: this.code,
        language: this.language,
        theme: this.theme
      })
    }
  },
  computed: {
    ...mapGetters(['problemSubmitDisabled', 'contestRuleType', 'OIContestRealTimePermission', 'contestStatus']),
    contestStarted() { return this.$store.state.contest.started },
    contest() {
      return this.$store.state.contest.contest
    },
    contestEnded() {
      return this.contestStatus === CONTEST_STATUS.ENDED
    },
    submissionStatus() {
      return {
        text: JUDGE_STATUS[this.result.result]['name'],
        color: JUDGE_STATUS[this.result.result]['color']
      }
    },
    submissionRoute() {
      // Always pass the selected problemID for submissions
      if (this.contestID) {
        return { name: 'contest-submission-list', query: { problemID: this.problemID } }
      } else {
        return { name: 'submission-list', query: { problemID: this.problemID } }
      }
    }
  },
  beforeRouteLeave(to, from, next) {
    // 防止切换组件后仍然不断请求
    clearInterval(this.refreshStatus)

    this.$store.commit(types.CHANGE_CONTEST_ITEM_VISIBLE, { menu: true })
    storage.set(buildProblemCodeKey(this.problem._id, from.params.contestID), {
      code: this.code,
      language: this.language,
      theme: this.theme
    })
    next()
  },
  watch: {
    '$route'() {
      this.init()
    },
    activePanel(newVal) {
      this.handleTabClick(newVal)
    }
  }
}
</script>


<style lang="less" scoped>
.nexus-problem-container {
  display: flex;
  height: calc(100vh - 80px);
  /* Account for taller glass nav */
  width: 100%;
  padding: 16px;
  gap: 16px;
  background: transparent;
  box-sizing: border-box;
  overflow: hidden;
  color: #f8fafc;
}

.nexus-panel {
  // background: rgba(15, 23, 42, 0.4);
  background: transparent;
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
}

/* Left Panel: Discovery (50%) */
.problem-intel {
  flex: 1;
  max-width: 50%;
  height: 100%;

  .panel-header {
    padding: 24px 24px 12px;

    .problem-title {
      font-family: 'Playfair Display', serif;
      font-size: 28px;
      font-weight: 700;
      color: white;
      margin: 0;
      letter-spacing: -0.02em;
    }
  }

  .nexus-tabs {
    padding: 0 24px;
    display: flex;
    gap: 24px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);

    .tab-item {
      background: transparent;
      border: none;
      padding: 14px 0;
      color: #64748b;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      position: relative;
      transition: all 0.2s;

      &::after {
        content: '';
        position: absolute;
        bottom: -1px;
        left: 0;
        width: 0;
        height: 2px;
        background: #3b82f6;
        transition: width 0.3s;
      }

      &.active {
        color: #fff;

        &::after {
          width: 100%;
        }
      }
    }
  }

  .panel-content {
    flex: 1;
    overflow-y: auto;
    padding: 24px;

    .markdown-body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 15px;
      line-height: 1.7;
      color: #cbd5e1;

      h1,
      h2,
      h3,
      h4,
      h5,
      h6 {
        font-family: 'Playfair Display', serif;
        color: #fff;
        margin-bottom: 0.5em;
      }
    }

    .content-section {
      margin-bottom: 32px;

      .section-heading {
        font-family: 'Playfair Display', serif;
        font-size: 18px;
        font-weight: 800;
        text-transform: capitalize;
        letter-spacing: -0.01em;
        color: #f8fafc;
        margin-bottom: 16px;
        display: flex;
        align-items: center;

        &::before {
          display: none;
        }
      }
    }
  }
}

/* Right Panel: Hub (50%) */
.code-hub {
  flex: 1;
  max-width: 50%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  /* VISIBLE GAP between Editor and Terminal */

  .editor-sub-panel {
    flex: 1.4;

    .editor-container {
      flex: 1;
      position: relative;
      overflow: hidden;
    }
  }

  .terminal-sub-panel {
    flex: 0.6;
    height: 35% !important;
    /* Forces visible height */
    min-height: 240px;
  }
}

.hub-header,
.terminal-header {
  height: 52px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.02);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);

  .lang-selector {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.terminal-tabs {
  .term-tab {
    background: transparent;
    border: none;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 14px;
  }
}

.terminal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;

  .terminal-placeholder {
    color: #475569;
    text-align: center;
    margin-top: 40px;
  }

  .log-entry {
    margin-bottom: 8px;
    line-height: 1.6;

    &.output {
      color: #cbd5e1;
    }

    &.error {
      color: #ef4444;
    }

    &.sys-log {
      color: #3b82f6;
      opacity: 0.8;
    }

    .prompt {
      color: #3b82f6;
      margin-right: 10px;
      font-weight: bold;
    }
  }
}

.custom-input-section {
  margin-top: 24px;

  label {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    color: #475569;
    margin-bottom: 8px;
    display: block;
  }

  textarea {
    width: 100%;
    height: 80px;
    background: rgba(0, 0, 0, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    color: #94a3b8;
    padding: 12px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    resize: none;
    transition: all 0.2s;

    &:focus {
      outline: none;
      border-color: rgba(59, 130, 246, 0.5);
      background: rgba(0, 0, 0, 0.3);
    }
  }
}

/* Global Buttons & UI Components */
.nexus-btn {
  border: none;
  font-weight: 700;
  padding: 10px 20px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;

  &.primary {
    background: linear-gradient(135deg, #f0932b, #eb4d4b);
    color: #fff;
    box-shadow: 0 4px 12px rgba(235, 77, 75, 0.3);

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(235, 77, 75, 0.5);
    }

    &:active {
      transform: translateY(1px);
    }
  }

  &.secondary {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
    border: 1px solid rgba(59, 130, 246, 0.2);

    &:hover {
      background: rgba(59, 130, 246, 0.2);
      border-color: rgba(59, 130, 246, 0.4);
    }
  }

  &.tertiary {
    background: rgba(255, 255, 255, 0.05);
    color: #94a3b8;

    &:hover {
      color: white;
      background: rgba(255, 255, 255, 0.08);
    }
  }
}

.icon-btn {
  background: transparent;
  border: none;
  color: #64748b;
  font-size: 18px;
  cursor: pointer;
  padding: 8px;
  border-radius: 10px;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
  }
}

.nexus-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 32px;

  .info-card {
    background: rgba(255, 255, 255, 0.02);
    padding: 16px;
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.05);

    label {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      margin-bottom: 8px;
    }

    .value {
      font-size: 18px;
      font-weight: 700;
      color: #f1f5f9;
    }
  }
}

.nexus-chip {
  padding: 6px 16px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  margin: 0 10px 10px 0;
  display: inline-block;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: default;

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(255, 255, 255, 0.3);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  }

  &.nexus-tag-1 {
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
    border-color: rgba(59, 130, 246, 0.3);
  }

  &.nexus-tag-2 {
    background: rgba(248, 113, 113, 0.15);
    color: #fca5a5;
    border-color: rgba(248, 113, 113, 0.3);
  }

  &.nexus-tag-3 {
    background: rgba(251, 146, 60, 0.15);
    color: #fdba74;
    border-color: rgba(251, 146, 60, 0.3);
  }

  &.nexus-tag-4 {
    background: rgba(244, 114, 182, 0.15);
    color: #f9a8d4;
    border-color: rgba(244, 114, 182, 0.3);
  }

  &.nexus-tag-5 {
    background: rgba(167, 139, 250, 0.15);
    color: #c4b5fd;
    border-color: rgba(167, 139, 250, 0.3);
  }

  &.nexus-tag-6 {
    background: rgba(45, 212, 191, 0.15);
    color: #99f6e4;
    border-color: rgba(45, 212, 191, 0.3);
  }
}

.sample-pair {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;

  .sample-box {
    flex: 1;
    background: rgba(0, 0, 0, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 16px;
    overflow: hidden;

    header {
      padding: 10px 16px;
      background: rgba(255, 255, 255, 0.02);
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      display: flex;
      justify-content: space-between;
      align-items: center;

      .box-label {
        font-size: 11px;
        font-weight: 800;
        color: #64748b;
        text-transform: uppercase;
      }

      .copy-btn {
        background: transparent;
        border: none;
        color: #475569;
        cursor: pointer;
        transition: color 0.2s;

        &:hover {
          color: #fff;
        }
      }
    }

    .code-block {
      padding: 16px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      color: #cbd5e1;
      margin: 0;
      line-height: 1.5;
    }
  }
}

.diff-easy {
  color: #10b981;
}

.diff-medium {
  color: #f59e0b;
}

.diff-hard {
  color: #ef4444;
}

.nexus-scrollbar::-webkit-scrollbar {
  width: 5px;
}

.nexus-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}

.fade-fast-enter-active,
.fade-fast-leave-active {
  transition: all 0.2s;
}

.fade-fast-enter,
.fade-fast-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

.nexus-table {
  background: transparent !important;

  /deep/ .ivu-table {
    background: transparent !important;
    color: #cbd5e1;
  }

  /deep/ .ivu-table-header th {
    background: rgba(0, 0, 0, 0.2) !important;
    color: #64748b;
    border: none;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  /deep/ .ivu-table-row td {
    background: transparent !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.03);
    padding: 12px 0;
  }

  /deep/ .ivu-table-row:hover td {
    background: rgba(255, 255, 255, 0.02) !important;
    cursor: pointer;
  }
}

.modal-editor-container {
  height: 500px;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* Submission Inner Tabs */
.inner-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;

  .inner-tab {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    padding: 8px 16px;
    border-radius: 10px;
    color: #94a3b8;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: rgba(255, 255, 255, 0.06);
      color: #fff;
    }

    &.active {
      background: #3b82f6;
      color: #fff;
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }
  }
}

/* Status Indicator Bar Styling */
.status-indicator-bar {
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 14px;
  background: rgba(15, 23, 42, 0.6);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  animation: slideDown 0.3s ease-out;

  &.submitting,
  &.running {
    color: #fbbf24;
    /* Yellow */
  }

  &.accepted {
    color: #10b981;
    /* Green */
  }

  &.error {
    color: #ef4444;
    /* Red */
  }

  i {
    font-size: 18px;
  }
}

@keyframes slideDown {
  from {
    transform: translateY(-10px);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Restored Metrics Styling */
.nexus-metrics-section {
  margin-top: 32px;

  .chart-container {
    height: 300px;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.05);
    padding: 20px;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}

/* USER REQUESTED: Flamish Styling for Description */
.markdown-body {
  ul {
    list-style-type: none;
    padding-left: 0;

    li {
      position: relative;
      padding-left: 28px;
      margin-bottom: 12px;
      color: #fca5a5;
      /* "Flamish" Red/Pinkish tint */
      font-size: 15px;
      font-family: 'Inter', sans-serif;
      /* Explicitly use Inter */

      &::before {
        content: '✦';
        position: absolute;
        left: 0;
        color: #f87171;
        /* Brighter Flamish */
        font-size: 18px;
      }

      strong,
      b {
        font-weight: 700;
        color: #fff;
        /* Removed Playfair from nested strong/b in lists to keep it for actual headers only */
      }
    }
  }

  p {
    font-family: 'Inter', sans-serif;
    color: #cbd5e1;
    line-height: 1.7;
    margin-bottom: 16px;
  }
}
</style>
