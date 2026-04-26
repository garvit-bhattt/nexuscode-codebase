import re

with open('OnlineJudgeFE/src/pages/oj/views/problem/Problem.vue', 'r') as f:
    prob_vue = f.read()

with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'r') as f:
    db_vue = f.read()

# 1. Extract the submission-panel-wrapper HTML from Problem.vue
sub_html_match = re.search(r'(<div class="submission-panel-wrapper">.*?)<!-- Discussion Panel -->', prob_vue, re.DOTALL)
if not sub_html_match:
    print("Could not find submission HTML")
sub_html = sub_html_match.group(1).strip()

# Replace the SubmissionList placeholder in DatabaseProblemView with this HTML
db_vue = re.sub(r'<SubmissionList :problem-id="problem.id" :contest-id="contestId" />', sub_html, db_vue)

# 2. Add JUDGE_STATUS, PerformanceChart, and moment imports if not there
if "import { JUDGE_STATUS }" not in db_vue:
    db_vue = re.sub(r"import api from '@oj/api'", "import api from '@oj/api'\nimport { JUDGE_STATUS } from '@/utils/constants'\nimport moment from 'moment'\nimport PerformanceChart from '@oj/components/PerformanceChart.vue'\nimport time from '@/utils/time'", db_vue)
    db_vue = re.sub(r"components: {", "components: {\n    PerformanceChart,", db_vue)

# 3. Add data variables
data_vars = """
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
"""
db_vue = re.sub(r"resultStatus: null", "resultStatus: null," + data_vars, db_vue)

# 4. Add methods
methods_match = re.search(r'(getVerdictClass\(.*?getMemoryDisplay\(.*?\})', prob_vue, re.DOTALL)
methods_to_add = """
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
        problem_id: this.problem.id,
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
"""
db_vue = re.sub(r"getAcRate\(ac, total\) \{", methods_to_add + "\n    getAcRate(ac, total) {", db_vue)

# 5. Make sure activeTab triggers loadEditorial AND fetchSubmissions
watch_block = """
  watch: {
    activeTab(newVal) {
      if (newVal === 'editorial' && !this.editorial) {
        this.loadEditorial()
      } else if (newVal === 'submissions' && this.allSubmissions.length === 0) {
        this.fetchSubmissions(this.submissionTabMyself)
      }
    }
  },
"""
db_vue = re.sub(r"computed: \{", watch_block + "\n  computed: {", db_vue)

# 6. Extract the CSS for submissions from Problem.vue and append it
css_match = re.search(r'(\.submission-panel-wrapper \{.*)', prob_vue, re.DOTALL)
if css_match:
    sub_css = css_match.group(1)
    db_vue = db_vue.replace("</style>", "\n" + sub_css + "\n</style>")

with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'w') as f:
    f.write(db_vue)
