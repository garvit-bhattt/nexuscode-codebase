<template>
  <div class="split-container">
    <!-- Left Column: Problem Description & Info -->
    <div id="problem-left">
      <Card :padding="20" dis-hover class="full-height-card">
        <Tabs value="description" :animated="false" @on-click="handleTabClick">
          <TabPane :label="$t('m.Description')" icon="document-text" name="description">
            <div id="problem-content" class="markdown-body" v-katex>
              <div class="header-title">
                <span>{{ problem.title }}</span>
                <div class="nav-btns" v-if="!this.contestID">
                  <span class="nav-btn" v-if="problem.prev_id" @click="handleRoute('/problem/' + problem.prev_id)">
                    <Icon type="chevron-left"></Icon> Prev
                  </span>
                  <span class="nav-divider" v-if="problem.prev_id && problem.next_id">|</span>
                  <span class="nav-btn" v-if="problem.next_id" @click="handleRoute('/problem/' + problem.next_id)">
                    Next <Icon type="chevron-right"></Icon>
                  </span>
                </div>
              </div>
              <p class="title">{{ $t('m.Description') }}</p>
              <p class="content" v-html=problem.description></p>

              <p class="title">{{ $t('m.Input') }} <span v-if="problem.io_mode.io_mode == 'File IO'">({{
                $t('m.FromFile') }}:
                  {{ problem.io_mode.input }})</span></p>
              <p class="content" v-html=problem.input_description></p>

              <p class="title">{{ $t('m.Output') }} <span v-if="problem.io_mode.io_mode == 'File IO'">({{ $t('m.ToFile')
                  }}:
                  {{ problem.io_mode.output }})</span></p>
              <p class="content" v-html=problem.output_description></p>

              <div v-for="(sample, index) of problem.samples" :key="index">
                <div class="flex-container sample">
                  <div class="sample-input">
                    <p class="title">{{ $t('m.Sample_Input') }} {{ index + 1 }}
                      <a class="copy" v-clipboard:copy="sample.input" v-clipboard:success="onCopy"
                        v-clipboard:error="onCopyError">
                        <Icon type="clipboard"></Icon>
                      </a>
                    </p>
                    <pre>{{ sample.input }}</pre>
                  </div>
                  <div class="sample-output">
                    <p class="title">{{ $t('m.Sample_Output') }} {{ index + 1 }}</p>
                    <pre>{{ sample.output }}</pre>
                  </div>
                </div>
              </div>

              <div v-if="problem.hint">
                <p class="title">{{ $t('m.Hint') }}</p>
                <Card dis-hover>
                  <div class="content" v-html=problem.hint></div>
                </Card>
              </div>

              <div v-if="problem.source">
                <p class="title">{{ $t('m.Source') }}</p>
                <p class="content">{{ problem.source }}</p>
              </div>

              <!-- Editorial Section Removed from Description (Moved to Tab) -->
            </div>
          </TabPane>

          <TabPane :label="$t('m.Information')" icon="information-circled" name="info">
            <div class="info-grid-container">
              <!-- Row 1: Key Status & Difficulty (Priority) -->
              <div class="info-grid-row">
                <div class="info-item"
                  :class="{ 'status-success': submissionExists, 'status-default': !submissionExists }">
                  <div class="info-label">{{ $t('m.Status') }}</div>
                  <div class="info-value">
                    <span v-if="submissionExists" class="status-text status-attempted">
                      <Icon type="checkmark-circled"></Icon> {{ $t('m.Submitted') || 'Submitted' }}
                    </span>
                    <span v-else class="status-text status-todo">
                      <Icon type="minus-circled"></Icon> To Do
                    </span>
                  </div>
                </div>
                <div class="info-item" v-if="problem.difficulty">
                  <div class="info-label">{{ $t('m.Level') }}</div>
                  <div class="info-value">
                    <Tag
                      :color="problem.difficulty === 'Low' ? 'green' : (problem.difficulty === 'Mid' ? 'orange' : 'red')">
                      {{ $t('m.' + problem.difficulty) }}</Tag>
                  </div>
                </div>
                <div class="info-item">
                  <div class="info-label">{{ $t('m.AC_Rate') }}</div>
                  <div class="info-value">
                    {{ getAcRate(problem.accepted_number, problem.submission_number) }}
                  </div>
                  <div class="rate-progress-bar">
                    <div class="rate-progress-fill"
                      :style="{ width: getAcRate(problem.accepted_number, problem.submission_number) }"></div>
                  </div>
                </div>
              </div>

              <div class="info-divider"></div>

              <!-- Row 2: Constraints (Critical for solving) -->
              <div class="info-grid-row">
                <div class="info-item">
                  <div class="info-label">{{ $t('m.Time_Limit') }}</div>
                  <div class="info-value">
                    <Icon type="android-time" class="info-icon"></Icon> {{ problem.time_limit }}MS
                  </div>
                </div>
                <div class="info-item">
                  <div class="info-label">{{ $t('m.Memory_Limit') }}</div>
                  <div class="info-value">
                    <Icon type="android-hardware" class="info-icon"></Icon> {{ problem.memory_limit }}MB
                  </div>
                </div>
                <div class="info-item">
                  <div class="info-label">{{ $t('m.IOMode') }}</div>
                  <div class="info-value">
                    <Icon type="ios-cloud-upload" class="info-icon"></Icon> {{ problem.io_mode.io_mode }}
                  </div>
                </div>
              </div>

              <div class="info-divider"></div>

              <!-- Row 3: Submission Stats -->
              <div class="info-grid-row">
                <div class="info-item">
                  <div class="info-label">{{ $t('m.Accepted') }}</div>
                  <div class="info-value">{{ problem.accepted_number }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">My Submissions</div>
                  <div class="info-value text-mono">{{ mySubmissionCount }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">All Submissions</div>
                  <div class="info-value text-mono">{{ problem.submission_number }}</div>
                </div>
              </div>

              <div class="info-divider"></div>

              <!-- Row 4: Meta Info -->
              <div class="info-grid-row">
                <div class="info-item">
                  <div class="info-label">ID</div>
                  <div class="info-value text-mono">{{ problem._id }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">{{ $t('m.Created') }}</div>
                  <div class="info-value">
                    <Icon type="person" class="info-icon"></Icon> {{ problem.created_by.username }}
                  </div>
                </div>
                <div class="info-item" v-if="problem.total_score">
                  <div class="info-label">{{ $t('m.Score') }}</div>
                  <div class="info-value">{{ problem.total_score }}</div>
                </div>
              </div>

              <div class="info-divider"></div>

              <div class="info-tags-section">
                <div class="info-label">{{ $t('m.Tags') }}</div>
                <div class="info-tags-list">
                  <Tag v-for="tag in problem.tags" :key="tag" type="border" color="primary">{{ tag }}</Tag>
                </div>
              </div>

              <div class="info-divider"></div>
              <!-- Moved Graph Here -->
              <div class="echarts">
                <ECharts :options="pie"></ECharts>
              </div>
            </div>
          </TabPane>


          <TabPane label="Editorial" icon="ios-lightbulb" name="editorial">
            <div class="editorial-section" style="padding: 20px;">
              <div v-if="editorialLoading">
                <Spin size="large"></Spin>
              </div>
              <div v-else-if="editorialError">
                <Alert type="warning" show-icon>{{ editorialError }}</Alert>
              </div>
              <div v-else-if="editorial">
                <div class="markdown-body" v-html="editorial"></div>
              </div>
              <div v-else>
                <Button type="primary" @click="loadEditorial" :loading="editorialLoading" long>
                  View Editorial
                </Button>
              </div>
            </div>
          </TabPane>

          <TabPane label="My Submissions" icon="person" name="my-submissions">
            <div style="padding: 10px;">
              <Table stripe :columns="mySubmissionColumns" :data="mySubmissions" @on-row-click="showSolution"
                :show-header="true" size="small"></Table>
            </div>
          </TabPane>

          <TabPane label="All Submissions" icon="navicon-round" name="all-submissions">
            <div style="padding: 10px;">
              <Table stripe :columns="allSubmissionColumns" :data="allSubmissions" @on-row-click="showSolution"
                :show-header="true" size="small"></Table>
            </div>
          </TabPane>
        </Tabs>
      </Card>

      <!-- Code Modal -->
      <Modal v-model="codeModalVisible" title="Submission Code" width="800" footer-hide>
        <div v-if="submissionModalLoading" style="text-align:center; padding: 20px;">
          <Spin size="large"></Spin>
        </div>
        <div v-else style="height: 500px; position: relative;">
          <div style="position: absolute; top: 10px; right: 25px; z-index: 10;">
            <Button type="primary" size="small" icon="clipboard" v-clipboard:copy="submissionCode"
              v-clipboard:success="onCopy" v-clipboard:error="onCopyError">Copy Code</Button>
          </div>
          <MonacoEditor v-model="submissionCode" :language="language" theme="vs"
            :options="{ readOnly: true, automaticLayout: true }" style="width: 100%; height: 100%;">
          </MonacoEditor>
        </div>
      </Modal>
    </div>

    <!-- Right Column: Code Editor -->
    <div id="problem-right">
      <!-- Card 2: Editor Area -->
      <Card :padding="0" dis-hover class="right-card editor-card">
        <div class="editor-header-simple"
          style="display: flex; justify-content: space-between; align-items: center; padding: 10px 15px; border-bottom: 1px solid #eee;">
          <div class="header-left" style="display: flex; align-items: center; gap: 10px;">
            <!-- Language Selector -->
            <Select :value="language" @on-change="onChangeLang" size="small" class="modern-select" style="width: 120px;"
              prefix="md-code">
              <Option v-for="item in problem.languages" :value="item" :key="item">{{ item }}</Option>
            </Select>
            <!-- Theme Selector (New) -->
            <Select :value="theme" @on-change="onChangeTheme" size="small" class="modern-select"
              style="width: 100px; margin-left: 5px;" prefix="md-color-palette">
              <Option value="solarized">Light</Option>
              <Option value="monokai">Dark</Option>
            </Select>
          </div>
          <div class="header-right">
            <Button type="text" icon="code-working" @click="formatCode" title="Format Code"></Button>
            <Button type="text" icon="refresh" @click="onResetToTemplate" title="Reset to Template"></Button>
          </div>
        </div>
        <div class="editor-container">
          <MonacoEditor ref="monacoEditor" v-model="code" :language="language"
            :theme="theme === 'solarized' ? 'vs' : (theme === 'monokai' ? 'vs-dark' : 'hc-black')"
            style="width:100%;height:100%;"></MonacoEditor>
        </div>
      </Card>

      <!-- Card 3: Terminal & Actions -->
      <Card :padding="0" dis-hover class="right-card terminal-card">
        <div class="terminal-wrapper">
          <div class="terminal-logs" ref="terminalLogs">
            <div class="log-entry system">NexusCode Terminal v2.0 [Online]</div>
            <div class="log-entry system">Type input below and click Run...</div>

            <div v-for="(log, index) in logs" :key="index" :class="'log-entry ' + log.type">
              <span class="prompt" v-if="log.type !== 'output'">&gt;&gt;</span>
              <span v-html="log.message"></span>
            </div>
            <!-- Blinking cursor effect for running state -->
            <div class="log-entry system" v-if="runningCode || submitting">
              <span class="typing-cursor">...</span>
            </div>
          </div>

          <div class="terminal-input-area">
            <span class="prompt-sign">$</span>
            <textarea v-model="customInput" class="cli-input" placeholder="Custom Input (stdin)..."></textarea>
          </div>
        </div>

        <div class="editor-footer">
          <div class="footer-left">
            <template v-if="statusVisible">
              <template v-if="!this.contestID || (this.contestID && OIContestRealTimePermission)">
                <Tag type="dot" :color="submissionStatus.color" @click.native="handleRoute('/status/' + submissionId)">
                  {{ $t('m.' + submissionStatus.text.replace(/ /g, "_")) }}
                </Tag>
              </template>
              <template v-else-if="this.contestID && !OIContestRealTimePermission">
                <Alert type="success" show-icon>Submitted Successfully</Alert>
              </template>
            </template>
          </div>
          <div class="footer-right">
            <div class="captcha-container" v-if="captchaRequired">
              <Tooltip content="Click to refresh" placement="top">
                <img :src="captchaSrc" @click="getCaptchaSrc" />
              </Tooltip>
              <Input v-model="captchaCode" class="captcha-code" />
            </div>

            <Button type="success" icon="play" :loading="runningCode" @click="runCode" class="action-btn run-btn">
              <span v-if="runningCode">...</span>
              <span v-else>Run</span>
            </Button>

            <Button type="warning" icon="edit" :loading="submitting" @click="submitCode"
              :disabled="problemSubmitDisabled || submitted" class="action-btn submit-btn">
              <span v-if="submitting">{{ $t('m.Submitting') }}</span>
              <span v-else>{{ $t('m.Submit') }}</span>
            </Button>

            <Button type="primary" icon="help-buoy" :loading="hintLoading" @click="getAIHint"
              class="action-btn hint-btn">
              <span>Hint</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>

    <!-- AI Hint Modal -->
    <Modal v-model="hintVisible" title="AI Senpai Says..." width="600">
      <div class="markdown-body" v-html="hintContent"></div>
      <div slot="footer">
        <Button type="primary" @click="hintVisible = false">Got it!</Button>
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

// 只显示这些状态的图形占用
const filtedStatus = ['-1', '-2', '0', '1', '2', '3', '4', '8']

export default {
  name: 'Problem',
  components: {
    MonacoEditor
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
      activePanel: 'info', // default panel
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
      logs: []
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
    }
  }
}
</script>

<style lang="less" scoped>
/* Modern UI Variables & Base */
:deep(*) {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

:deep(.CodeMirror),
:deep(pre),
:deep(code) {
  font-family: 'JetBrains Mono', 'Consolas', monospace !important;
}

.split-container {
  padding-top: 0px !important;
  display: flex;
  flex-direction: row;
  height: calc(100vh - 80px);
  width: 100%;
  overflow: hidden;
  padding: 20px;
  // padding: 0 20px 20px 20px;
  /* Increased padding */
  gap: 10px;
  /* Increased gap */
  box-sizing: border-box;
  // background-color: #f9f9f9;
  background-color: #f9f9f9;
  /* Subtle background */
  // border-radius: 160px;
}

/* Dark Mode Background Override */
:global(.dark-mode) .split-container {
  background-color: #121212;
}

/* Glassmorphism / Soft Card Style */
.full-height-card {
  height: 100%;
  overflow: hidden;
  border: none !important;
  /* Remove default border */
  border-radius: 16px !important;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04) !important;
  transition: all 0.3s ease;
  background: #ffffff;
  display: flex;
  flex-direction: column;

  /deep/ .ivu-card-body {
    flex: 1;
    overflow-y: auto;
    padding: 25px !important;
  }
}

:global(.dark-mode) .full-height-card {
  background: #1e1e1e;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2) !important;
}

/* Left Column Styling */
#problem-left {
  flex: 0 0 50%;
  /* 50% width */
  height: 100%;
  overflow-y: auto;
  min-width: 300px;

  /deep/ .ivu-card-body {
    padding: 25px !important;
  }
}

/* Content Typography */
.header-title {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:global(.dark-mode) .header-title {
  color: #ededed;
}

.title {
  font-size: 18px;
  font-weight: 800; /* Extra Bold */
  margin: 25px 0 12px;
  color: #2c3e50; /* Darker for better contrast, or primary? User said "good colors". */
  /* User requested Uppercase */
  text-transform: uppercase;
  letter-spacing: 1px;
  display: flex;
  align-items: center;

  &::before {
    content: '';
    display: inline-block;
    width: 4px;
    height: 18px;
    background: #2d8cf0;
    margin-right: 12px;
    border-radius: 4px; /* Rounded pill */
  }
}

:global(.dark-mode) .title {
  color: #eee; /* Lighter in dark mode */
}

.content {
  font-size: 16px; /* Slightly larger readability */
  line-height: 1.7; /* Better breathing room */
  color: #2c3e50;
  font-family: 'Inter', sans-serif;
  margin-bottom: 20px;
}

:global(.dark-mode) .content {
  color: #b0b0b0;
}

/* Sample IO Modernization */
.sample {
  margin-bottom: 15px;

  pre {
    background: #f5f7fa;
    border: 1px solid #eef2f5;
    border-radius: 8px;
    padding: 12px;
    font-size: 13px;
    color: #333;
  }
}

:global(.dark-mode) .sample pre {
  background: #252526;
  border-color: #333;
  color: #ddd;
}

/* Right Column: Editor & Terminal */
#problem-right {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  /* Space between Editor Code and Terminal */
}

.right-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: none !important;
  border-radius: 16px !important;
  background: #ffffff;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04) !important;

  /deep/ .ivu-card-body {
    padding: 0 !important;
    display: flex;
    flex-direction: column;
    height: 100%;
  }
}

:global(.dark-mode) .right-card {
  background: #1e1e1e;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2) !important;
}

/* Card 2: Editor (Upper) */
.editor-card {
  flex: 55;
  /* 55% height */
  min-height: 250px;
}

/* Card 3: Terminal (Lower) */
.terminal-card {
  flex: 45;
  /* 45% height */
  min-height: 180px;
}

.editor-header-simple {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  background: #f5f5f5;
  border-bottom: 1px solid #e8e8e8;

  .lang-label {
    font-weight: 600;
    font-size: 13px;
    color: #333;
  }
}

:global(.dark-mode) .editor-header-simple {
  background: #252526;
  border-bottom: 1px solid #333;

  .lang-label {
    color: #ccc;
  }
}

/* Editor Area */
.editor-container {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.basic-editor {
  width: 100%;
  height: 100%;
  border: none;
  padding: 15px;
  font-family: 'JetBrains Mono', 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  line-height: 1.5;
  resize: none;
  background: #fafafa;
  color: #333;
  tab-size: 4;

  &:focus {
    outline: none;
  }
}

:global(.dark-mode) .basic-editor {
  background: #1e1e1e;
  color: #d4d4d4;
}

/* Modern Editor Header */
.editor-header {
  height: 50px;
  background: #f0f2f5;
  border-bottom: 1px solid #e1e4e8;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 15px;
  flex-shrink: 0;

  .header-left {
    display: flex;
    gap: 15px;
    align-items: center;
  }

  .control-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .label {
    font-size: 12px;
    font-weight: 600;
    color: #666;
    text-transform: uppercase;
  }

  .modern-select {
    width: 110px;
  }

  .icon-btn {
    color: #666;
    font-size: 16px;
    cursor: pointer;

    &:hover {
      color: #2d8cf0;
    }
  }
}

:global(.dark-mode) .editor-header {
  background: #252526;
  border-bottom: 1px solid #333;

  .control-item .label {
    color: #999;
  }

  .icon-btn {
    color: #aaa;

    &:hover {
      color: #fff;
    }
  }
}

/* Editor Area */
.editor-container {
  flex: 1;
  overflow: hidden;
  position: relative;

  /* CodeMirror scrolling fix */
  /deep/ .CodeMirror {
    height: 100% !important;
  }
}

/* ------------------------------------------- */
/* Card 3: TERMINAL Styles */
/* ------------------------------------------- */

.terminal-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 15px;
  font-family: 'JetBrains Mono', 'Consolas', monospace;
  font-size: 13px;
  overflow: hidden;

  /* LIGHT MODE TERMINAL (White Background) */
  background: #ffffff;
  color: #333;
}

/* DARK MODE TERMINAL (Dark Background) */
:global(.dark-mode) .terminal-wrapper {
  background: #1e1e1e;
  /* Match card bg or slightly lighter/darker? */
  color: #d4d4d4;
}

.terminal-logs {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 10px;

  .log-entry {
    margin-bottom: 4px;
    line-height: 1.5;
  }

  .system {
    color: #666;
    font-style: italic;
  }

  /* Light Mode Log Colors */
  .info {
    color: #333;
  }

  .success {
    color: #008000;
    font-weight: bold;
  }

  .error {
    color: #d32f2f;
  }

  .output {
    color: #0984e3;
    display: block;
    white-space: pre-wrap;
    margin-left: 20px;
  }

  .prompt {
    color: #2980b9;
    margin-right: 8px;
    font-weight: bold;
  }
}

:global(.dark-mode) .terminal-logs {
  .system {
    color: #666;
  }

  .info {
    color: #d4d4d4;
  }

  .success {
    color: #4ec9b0;
    font-weight: normal;
  }

  .error {
    color: #f44336;
  }

  .output {
    color: #ce9178;
  }

  .prompt {
    color: #569cd6;
  }
}

.terminal-input-area {
  height: 40px;
  border-top: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  padding-top: 5px;
  flex-shrink: 0;

  .prompt-sign {
    color: #00b894;
    margin-right: 8px;
    font-weight: bold;
  }

  .cli-input {
    flex: 1;
    background: transparent;
    border: none;
    color: #333;
    /* Dark text for light mode */
    font-family: inherit;
    font-size: 13px;
    resize: none;
    height: 100%;
    padding-top: 8px;
    /* Alignment */

    &:focus {
      outline: none;
    }

    &::placeholder {
      color: #999;
    }
  }
}

:global(.dark-mode) .terminal-input-area {
  border-top: 1px solid #333;

  .cli-input {
    color: #fff;

    &::placeholder {
      color: #444;
    }
  }
}

/* FOOTER (Bottom of Terminal Card) */
.editor-footer {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  background: #f8f9fa;
  /* Slight contrast from white terminal */
  border-top: 1px solid #eee;
}

:global(.dark-mode) .editor-footer {
  background: #252526;
  border-top: 1px solid #333;
}

.footer-left {
  display: flex;
  align-items: center;
}

.footer-right {
  display: flex;
  gap: 8px;
  align-items: center;
}

.action-btn {
  font-weight: 600;
  padding: 0 15px;
  height: 32px;
  /* Slightly smaller button */
  border-radius: 6px;

  &.submit-btn {
    background: linear-gradient(135deg, #f0932b 0%, #eb4d4b 100%);
    border: none;
    color: white;
    box-shadow: 0 4px 10px rgba(235, 77, 75, 0.3);

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 15px rgba(235, 77, 75, 0.5);
    }
  }

  &.run-btn {
    background: #e2e6ea;
    color: #333;
    border: none;

    &:hover {
      background: #dbe1e6;
    }
  }

  &.hint-btn {
    background: transparent;
    border: 1px solid #6c5ce7;
    color: #6c5ce7;

    &:hover {
      background: #6c5ce7;
      color: white;
    }
  }
}

:global(.dark-mode) .action-btn.run-btn {
  background: #333;
  color: #eee;

  &:hover {
    background: #444;
  }
}

.captcha-container {
  display: inline-block;
  margin-right: 15px;

  .captcha-code {
    width: 60px;
    margin-left: 5px;
  }
}

/* INFO TAB STYLES */
/* INFO TAB STYLES */
.info-grid-container {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-grid-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  width: 100%;
}

.info-item {
  flex: 1;
  min-width: 140px;
  background: #ffffff;
  border: 1px solid #eaeaea;
  padding: 18px 20px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
  transition: all 0.2s ease;
  min-height: 90px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 15px rgba(0, 0, 0, 0.06);
    border-color: #e0e0e0;
  }
}

:global(.dark-mode) .info-item {
  background: #252526;
  border-color: #333;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);

  &:hover {
    box-shadow: 0 8px 15px rgba(0, 0, 0, 0.4);
    border-color: #444;
  }
}

/* Specific styling for the Status Card */
.status-success {
  border-left: 4px solid #19be6b !important;
}

.status-default {
  border-left: 4px solid #999 !important;
}


.info-label {
  font-size: 11px;
  color: #999;
  margin-bottom: 8px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

:global(.dark-mode) .info-label {
  color: #888;
}

.info-value {
  font-size: 18px;
  font-weight: 700;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 1.2;
}

:global(.dark-mode) .info-value {
  color: #e0e0e0;
}

.info-sub-value {
  color: #888;
  font-size: 13px;
  margin-left: 4px;
  font-weight: 400;
}

.status-text {
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-attempted {
  color: #19be6b;
  /* Green for Success/Attempted */
}

.status-todo {
  color: #999;
}

.rate-progress-bar {
  width: 100%;
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  margin-top: 12px;
  overflow: hidden;
}

:global(.dark-mode) .rate-progress-bar {
  background: #333;
}

.rate-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #19be6b, #2ed573);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.text-mono {
  font-family: 'JetBrains Mono', 'Roboto Mono', monospace;
  font-size: 20px;
  /* Make numbers pop */
}

.info-icon {
  color: #2d8cf0;
  font-size: 16px;
  opacity: 0.8;
}

.info-divider {
  display: none;
  /* Hidden in favor of grid gap */
}

.info-tags-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

:global(.dark-mode) .info-divider {
  background: #333;
}

.info-tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 5px;
}

/* Modern Select Styles */
.modern-select {
  /* Override iView styles */
}

.modern-select ::v-deep .ivu-select-selection {
  border: none;
  background-color: #f1f3f5;
  border-radius: 8px;
  box-shadow: none;
  height: 28px;
  line-height: 28px;
  transition: all 0.2s ease;
}

.modern-select:hover ::v-deep .ivu-select-selection {
  background-color: #e9ecef;
}

.modern-select ::v-deep .ivu-select-selected-value {
  font-size: 13px;
  font-weight: 600;
  color: #495057;
  height: 28px;
  line-height: 28px;
}

.modern-select ::v-deep .ivu-icon-arrow-down-b:before {
  content: "\F10B";
  /* Use chevron down if needed, or keep default */
}

/* Dark Mode Overrides for Select */
:global(.dark-mode) .modern-select ::v-deep .ivu-select-selection {
  background-color: #333;
}

:global(.dark-mode) .modern-select:hover ::v-deep .ivu-select-selection {
  background-color: #444;
}

:global(.dark-mode) .modern-select ::v-deep .ivu-select-selected-value {
  color: #eee;
}
</style>
