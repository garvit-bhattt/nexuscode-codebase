<template>
  <div class="submission-detail-container">
    <div class="pro-glass-sheet status-header" :class="status.type">
      <div class="status-left">
        <div class="verdict-icon">
          <Icon :type="status.type === 'success' ? 'checkmark-circled' : 'close-circled'"></Icon>
        </div>
        <div class="status-info">
          <div class="status-name">{{ $t('m.' + status.statusName.replace(/ /g, "_")) }}</div>
          <div class="status-meta">
            <template v-if="!isCE">
              <span><Icon type="ios-timer-outline"></Icon> {{ (submission.algorithm_time !== undefined ? submission.algorithm_time : submission.statistic_info.time_cost) | submissionTime }}</span>
              <span><Icon type="cube"></Icon> {{ submission.statistic_info.memory_cost | submissionMemory }}</span>
              <span><Icon type="code-working"></Icon> {{ submission.language }}</span>
              <span><Icon type="person"></Icon> {{ submission.username }}</span>
            </template>
            <template v-else>
              <span>COMPILE_ERROR_DETECTED</span>
            </template>
          </div>
        </div>
      </div>
      <div class="status-right" v-if="submission.can_unshare">
        <Button v-if="submission.shared" type="warning" @click="shareSubmission(false)" class="nexus-btn">
          {{ $t('m.UnShare') }}
        </Button>
        <Button v-else type="primary" @click="shareSubmission(true)" class="nexus-btn">
          {{ $t('m.Share') }}
        </Button>
      </div>
    </div>

    <!-- Error Info if CE or RE -->
    <div v-if="isCE || isRE" class="pro-glass-sheet error-info">
      <div class="section-title">DIAGNOSTIC_LOG</div>
      <pre class="error-log">{{ submission.statistic_info.err_info || 'No detailed error information available.' }}</pre>
    </div>

    <!-- Testcase Table (OI) -->
    <div v-if="submission.info && !isCE" class="pro-glass-sheet table-section">
      <div class="section-title">TESTCASE_TRACE</div>
      <Table stripe :loading="loading" :disabled-hover="true" :columns="columns" :data="submission.info.data" class="nexus-glass-table"></Table>
    </div>

    <!-- Code Highlight -->
    <div class="pro-glass-sheet code-section">
      <div class="section-title">SOURCE_BLOB</div>
      <Highlight :code="submission.code" :language="submission.language" :border-color="status.color"></Highlight>
    </div>
  </div>
</template>

<script>
import api from '@oj/api'
import { JUDGE_STATUS } from '@/utils/constants'
import utils from '@/utils/utils'
import Highlight from '@/pages/oj/components/Highlight'

export default {
  name: 'submissionDetails',
  components: {
    Highlight
  },
  data () {
    return {
      columns: [
        {
          title: this.$i18n.t('m.ID'),
          align: 'center',
          type: 'index'
        },
        {
          title: this.$i18n.t('m.Status'),
          align: 'center',
          render: (h, params) => {
            return h('Tag', {
              props: {
                color: JUDGE_STATUS[params.row.result].color
              }
            }, this.$i18n.t('m.' + JUDGE_STATUS[params.row.result].name.replace(/ /g, '_')))
          }
        },
        {
          title: this.$i18n.t('m.Memory'),
          align: 'center',
          render: (h, params) => {
            return h('span', utils.submissionMemoryFormat(params.row.memory))
          }
        },
        {
          title: this.$i18n.t('m.Time'),
          align: 'center',
          render: (h, params) => {
            return h('span', utils.submissionTimeFormat(params.row.cpu_time))
          }
        }
      ],
      submission: {
        result: '0',
        code: '',
        info: {
          data: []
        },
        statistic_info: {
          time_cost: '',
          memory_cost: ''
        }
      },
      isConcat: false,
      loading: false,
      websocket: null
    }
  },
  mounted () {
    this.getSubmission()
    this.handleWebSocket()
  },
  beforeDestroy () {
    if (this.websocket) {
      this.websocket.close()
    }
  },
  methods: {
    getSubmission () {
      this.loading = true
      api.getSubmission(this.$route.params.id).then(res => {
        this.loading = false
        let data = res.data.data
        if (data.info && data.info.data && !this.isConcat) {
          // score exist means the submission is OI problem submission
          if (data.info.data[0].score !== undefined) {
            this.isConcat = true
            const scoreColumn = {
              title: this.$i18n.t('m.Score'),
              align: 'center',
              key: 'score'
            }
            this.columns.push(scoreColumn)
            this.loadingTable = false
          }
          if (this.isAdminRole) {
            this.isConcat = true
            const adminColumn = [
              {
                title: this.$i18n.t('m.Real_Time'),
                align: 'center',
                render: (h, params) => {
                  return h('span', utils.submissionTimeFormat(params.row.real_time))
                }
              },
              {
                title: this.$i18n.t('m.Signal'),
                align: 'center',
                key: 'signal'
              }
            ]
            this.columns = this.columns.concat(adminColumn)
          }
        }
        this.submission = data
      }, () => {
        this.loading = false
      })
    },
    shareSubmission (shared) {
      let data = { id: this.submission.id, shared: shared }
      api.updateSubmission(data).then(res => {
        this.getSubmission()
        this.$success(this.$i18n.t('m.Succeeded'))
      }, () => {
      })
    },
    handleWebSocket () {
      const id = this.$route.params.id
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const url = `${protocol}//${window.location.host}/ws/submission/${id}/`

      this.websocket = new WebSocket(url)

      this.websocket.onmessage = (e) => {
        const data = JSON.parse(e.data)
        const message = data.message
        if (message.id === this.submission.id) {
          this.submission.result = message.result
          this.submission.statistic_info = message.statistic_info
          this.submission.info = message.info
        }
      }
    }
  },
  computed: {
    status () {
      return {
        type: JUDGE_STATUS[this.submission.result].type,
        statusName: JUDGE_STATUS[this.submission.result].name,
        color: JUDGE_STATUS[this.submission.result].color
      }
    },
    isCE () {
      return this.submission.result === -2
    },
    isRE () {
      return this.submission.result === 4
    },
    isAdminRole () {
      return this.$store.getters.isAdminRole
    }
  }
}
</script>

<style scoped lang="less">
.submission-detail-container {
  padding: 20px 40px 40px;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.pro-glass-sheet {
  background: var(--pro-bg-card);
  backdrop-filter: blur(var(--nexus-blur));
  -webkit-backdrop-filter: blur(var(--nexus-blur));
  border: var(--nexus-border-width) solid var(--pro-border);
  border-radius: 20px;
  padding: 24px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-left: var(--nexus-border-width) solid #808695;
  
  &.success { border-left-color: #19be6b; }
  &.error { border-left-color: #ed4014; }
  &.warning { border-left-color: #ff9900; }
  
  .status-left {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .verdict-icon {
      font-size: 32px;
      color: inherit;
    }
    
    .status-name {
      font-size: 24px;
      font-weight: 800;
      color: #fff;
      font-family: 'Inter', sans-serif;
    }
    
    .status-meta {
      display: flex;
      gap: 16px;
      color: rgba(255, 255, 255, 0.6);
      font-size: 13px;
      margin-top: 4px;
      
      span {
        display: flex;
        align-items: center;
        gap: 6px;
      }
    }
  }
}

.section-title {
  font-size: 14px;
  font-weight: 800;
  color: var(--nexus-primary);
  letter-spacing: 1px;
  margin-bottom: 16px;
  text-transform: uppercase;
  opacity: 0.8;
}

.error-log {
  background: rgba(0, 0, 0, 0.3);
  padding: 16px;
  border-radius: 12px;
  color: #ff9999;
  font-family: 'JetBrains Mono', monospace;
  white-space: pre-wrap;
  word-break: break-all;
}

.nexus-btn {
  border-radius: 10px;
  font-weight: 600;
  padding: 8px 24px;
}
</style>
