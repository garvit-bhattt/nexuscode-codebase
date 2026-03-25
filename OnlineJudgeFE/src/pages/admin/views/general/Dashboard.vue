<template>
  <div class="dashboard-wrapper">
    <!-- Row 1: Key Statistics -->
    <el-row :gutter="20" class="row-margin">
      <el-col :sm="12" :md="6">
        <info-card color="#909399" icon="el-icon-fa-users" message="Total Users" iconSize="30px"
          :value="infoData.user_count"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#67C23A" icon="el-icon-fa-list" message="Today Submissions"
          :value="infoData.today_submission_count"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#409EFF" icon="el-icon-fa-trophy" message="Recent Contests"
          :value="infoData.recent_contest_count"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#E6A23C" icon="el-icon-fa-server" message="Judge Servers"
          :value="infoData.judge_server_count"></info-card>
      </el-col>
    </el-row>

    <!-- Row 2: System Health (Queue SLO + Noid Telemetry) -->
    <el-row :gutter="20" class="row-margin" v-if="isSuperAdmin">
      <el-col :md="12">
        <panel>
          <span slot="title">
            <i class="el-icon-fa-heartbeat"></i> Queue Health
            <el-tag :type="sloTagType" size="mini" style="margin-left: 8px">{{ queueHealth.slo.status || 'unknown' }}</el-tag>
          </span>
          <div v-loading="loadingQueueHealth">
            <div class="health-grid">
              <div class="health-item" v-for="(info, name) in queueHealth.queues" :key="name">
                <div class="health-label">{{ name }}</div>
                <div class="health-value" :class="{ 'health-warn': info.pending > 20, 'health-crit': info.pending > 50 }">
                  {{ info.pending }}
                </div>
                <div class="health-sub">pending</div>
              </div>
              <div class="health-item">
                <div class="health-label">Submissions</div>
                <div class="health-value">{{ queueHealth.submissions.pending + queueHealth.submissions.waiting }}</div>
                <div class="health-sub">judging + queued</div>
              </div>
              <div class="health-item" v-if="queueHealth.submissions.oldest_age_seconds !== null">
                <div class="health-label">Oldest Pending</div>
                <div class="health-value" :class="{ 'health-warn': queueHealth.submissions.oldest_age_seconds > 120, 'health-crit': queueHealth.submissions.oldest_age_seconds > 300 }">
                  {{ formatDuration(queueHealth.submissions.oldest_age_seconds) }}
                </div>
                <div class="health-sub">age</div>
              </div>
            </div>
            <div v-if="queueHealth.slo.warnings && queueHealth.slo.warnings.length > 0" class="slo-warnings">
              <div v-for="(warn, idx) in queueHealth.slo.warnings" :key="idx" class="slo-warning-item">
                <i class="el-icon-warning"></i> {{ warn }}
              </div>
            </div>
          </div>
        </panel>
      </el-col>
      <el-col :md="12">
        <panel>
          <span slot="title">
            <i class="el-icon-fa-bar-chart"></i> Noid Language Ratio
          </span>
          <div class="chart-container">
            <ECharts :options="noidRatioChartOptions" style="width: 100%; height: 240px;" :autoresize="true"></ECharts>
          </div>
        </panel>
      </el-col>
    </el-row>

    <!-- Row 3: Nexus-Sovereign Global Pulse -->
    <el-row :gutter="20" class="row-margin" v-if="isSuperAdmin">
      <el-col :span="24">
        <panel>
          <span slot="title" class="sovereign-title">
            <i class="el-icon-fa-shield"></i> Nexus-Sovereign Live Global Pulse
            <span class="sentinel-badge pulsing">SENTINEL ACTIVE</span>
          </span>
          <div slot="extra">
            <el-button type="text" size="mini" icon="el-icon-fa-gavel" @click="$router.push('/analytics/integrity')">Integrity Center</el-button>
          </div>
          <el-row :gutter="20">
            <el-col :md="6">
              <div class="sovereign-card">
                <div class="sov-label">Secured Contests</div>
                <div class="sov-value primary">{{ infoData.sovereign_stats.sovereign_contest_count }}</div>
                <div class="sov-desc">Running OS-level Lockdown</div>
              </div>
            </el-col>
            <el-col :md="6">
              <div class="sovereign-card">
                <div class="sov-label">Verified Devices</div>
                <div class="sov-value success">{{ infoData.sovereign_stats.active_verifications }}</div>
                <div class="sov-desc">Hardware-Signed Sessions</div>
              </div>
            </el-col>
            <el-col :md="6">
              <div class="sovereign-card">
                <div class="sov-label">Live Heartbeats</div>
                <div class="sov-value warning pulse-text">{{ infoData.sovereign_stats.live_heartbeats }}</div>
                <div class="sov-desc">Active Pulse Signals</div>
              </div>
            </el-col>
            <el-col :md="6">
              <div class="sovereign-card">
                <div class="sov-label">High-Alert Flagged</div>
                <div class="sov-value danger">{{ infoData.sovereign_stats.flagged_total }}</div>
                <div class="sov-desc">Automated Integrity Violations</div>
              </div>
            </el-col>
          </el-row>
        </panel>
      </el-col>
    </el-row>

    <!-- Row 4: Main Growth Trend -->
    <el-row :gutter="20" class="row-margin">
      <el-col :span="24">
        <panel :title="'Submission and User Growth (Last 14 Days)'">
          <div class="chart-container">
            <ECharts :options="chartOptions" style="width: 100%; height: 350px;" :autoresize="true"></ECharts>
          </div>
        </panel>
      </el-col>
    </el-row>

    <!-- Row 4: Distribution Analytics -->
    <el-row :gutter="20" class="row-margin">
      <el-col :md="12">
        <panel :title="'Submission Outcomes'">
          <div class="chart-container">
            <ECharts :options="outcomeChartOptions" style="width: 100%; height: 300px;" :autoresize="true"></ECharts>
          </div>
        </panel>
      </el-col>
      <el-col :md="12">
        <panel :title="'Language Distribution'">
          <div class="chart-container">
            <ECharts :options="languageChartOptions" style="width: 100%; height: 300px;" :autoresize="true"></ECharts>
          </div>
        </panel>
      </el-col>
    </el-row>

    <!-- Row 5: Profile & Activity -->
    <el-row :gutter="20">
      <el-col :md="8">
        <el-card class="admin-info shadow-card">
          <div class="profile-header">
            <img class="avatar" :src="profile.avatar" />
            <div class="profile-title">
              <p class="admin-info-name">{{ user.username }}</p>
              <el-tag size="small" effect="dark">{{ user.admin_type }}</el-tag>
            </div>
          </div>
          <hr class="divider" />
          <div class="last-info">
            <p class="section-subtitle">{{ $t('m.Last_Login') }}</p>
            <el-form label-width="80px" size="mini" class="compact-form">
              <el-form-item label="Time:">
                <span class="meta-text">{{ session.last_activity | localtime }}</span>
              </el-form-item>
              <el-form-item label="IP:">
                <span class="meta-text">{{ session.ip }}</span>
              </el-form-item>
              <el-form-item label="Browser:">
                <span class="meta-text">{{ browser }}</span>
              </el-form-item>
            </el-form>
          </div>
        </el-card>

        <panel :title="$t('m.System_Overview')" v-if="isSuperAdmin" class="shadow-card sys-overview">
          <div class="overview-item">
             <span>{{ $t('m.HTTPS_Status') }}</span>
             <el-tag :type="https ? 'success' : 'danger'" size="mini">{{ https ? 'On' : 'Off' }}</el-tag>
          </div>
          <div class="overview-item">
             <span>{{ $t('m.Force_HTTPS') }}</span>
             <el-tag :type="forceHttps ? 'success' : 'danger'" size="mini">{{ forceHttps ? 'On' : 'Off' }}</el-tag>
          </div>
          <div class="overview-item">
             <span>CDN</span>
             <el-tag :type="cdn ? 'success' : 'info'" size="mini">{{ cdn ? 'Active' : 'N/A' }}</el-tag>
          </div>
        </panel>
      </el-col>

      <el-col :md="16">
        <!-- Security Activity Feed -->
        <panel class="shadow-card">
          <span slot="title">
            <i class="el-icon-fa-shield"></i> Security Activity Feed
            <el-tag size="mini" type="success" style="margin-left: 8px">Live</el-tag>
          </span>
          <div slot="extra">
             <el-select v-model="activityFilter" size="mini" style="width: 120px;">
              <el-option label="All Activity" value="all"></el-option>
              <el-option label="Logins Only" value="login"></el-option>
              <el-option label="Changes Only" value="changes"></el-option>
            </el-select>
          </div>
          <div class="activity-feed" v-loading="loadingLogs">
            <div v-if="filteredLogs.length === 0" class="no-activity">
              No recent activity
            </div>
            <div v-for="log in filteredLogs" :key="log.id" class="activity-item"
              :class="{ 'activity-login': isLoginAction(log.action) }">
              <div class="activity-icon" :class="getActionClass(log.action)">
                <i :class="getActionIcon(log.action)"></i>
              </div>
              <div class="activity-content">
                <div class="activity-header">
                  <span class="activity-actor">{{ log.actor }}</span>
                  <span class="activity-action" :class="getActionTextClass(log.action)">{{ log.action }}</span>
                  <span class="activity-model">{{ log.model }}</span>
                </div>
                <div class="activity-object">{{ log.object_repr }}</div>
                <div class="activity-meta">
                  <span class="activity-time">
                    <i class="el-icon-time"></i> {{ formatTime(log.timestamp) }}
                  </span>
                  <span v-if="log.ip_address" class="activity-ip">
                    <i class="el-icon-fa-map-marker"></i> {{ log.ip_address }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </panel>
      </el-col>
    </el-row>
  </div>
</template>


<script>
import { mapGetters } from 'vuex'
import browserDetector from 'browser-detect'
import InfoCard from '@admin/components/infoCard.vue'
import api from '@admin/api'

export default {
  name: 'dashboard',
  components: {
    InfoCard
  },
  data() {
    return {
      infoData: {
        today_submission_count: 0,
        judge_server_count: 0,
        sovereign_stats: {
          active_verifications: 0,
          live_heartbeats: 0,
          flagged_total: 0,
          sovereign_contest_count: 0
        },
        env: {}
      },
      session: {},
      auditLogs: [],
      loadingLogs: true,
      pollInterval: null,
      activityFilter: 'all',
      // Queue Health
      loadingQueueHealth: false,
      queueHealth: {
        queues: {},
        submissions: { pending: 0, waiting: 0, oldest_age_seconds: null },
        slo: { status: 'unknown', warnings: [] }
      },
      queueHealthPollInterval: null,
      // Noid Ratio Chart
      noidRatioChartOptions: {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b} : {c} ({d}%)'
        },
        series: [
          {
            name: 'Language',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['50%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: true,
              formatter: '{b}: {d}%'
            },
            data: []
          }
        ]
      },
      chartOptions: {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['Submissions', 'Users'],
          top: '0px'
        },
        grid: {
          left: '3%',
          right: '4%',
          noidtom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: []
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: 'Submissions',
            type: 'line',
            smooth: true,
            data: [],
            itemStyle: { color: '#67C23A' },
            areaStyle: {
              normal: {
                color: {
                  type: 'linear',
                  x: 0, y: 0, x2: 0, y2: 1,
                  colorStops: [{ offset: 0, color: 'rgba(103, 194, 58, 0.3)' }, { offset: 1, color: 'rgba(103, 194, 58, 0)' }]
                }
              }
            }
          },
          {
            name: 'Users',
            type: 'line',
            smooth: true,
            data: [],
            itemStyle: { color: '#909399' },
            areaStyle: {
              normal: {
                color: {
                  type: 'linear',
                  x: 0, y: 0, x2: 0, y2: 1,
                  colorStops: [{ offset: 0, color: 'rgba(144, 147, 153, 0.3)' }, { offset: 1, color: 'rgba(144, 147, 153, 0)' }]
                }
              }
            }
          }
        ]
      },
      outcomeChartOptions: {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b} : {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          data: ['AC', 'WA', 'TLE', 'RE', 'CE', 'Others']
        },
        series: [
          {
            name: 'Outcome',
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['60%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '20',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: []
          }
        ]
      },
      languageChartOptions: {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b} : {c} ({d}%)'
        },
        series: [
          {
            name: 'Language',
            type: 'pie',
            radius: '70%',
            center: ['50%', '50%'],
            roseType: 'radius',
            itemStyle: {
              borderRadius: 8
            },
            data: []
          }
        ]
      }
    }
  },
  mounted() {
    if (this.isSuperAdmin) {
      api.getDashboardInfo().then(resp => {
        this.infoData = resp.data.data
        this.updateChartData()
      }, () => {
      })
    }
    api.getSessions().then(resp => {
      this.parseSession(resp.data.data)
    }, () => {
    })
    if (this.isSuperAdmin) {
      this.fetchAuditLogs()
      // Poll for updates every 30 seconds
      this.pollInterval = setInterval(() => {
        this.fetchAuditLogs()
      }, 30000)

      // Queue health polling
      this.fetchQueueHealth()
      this.queueHealthPollInterval = setInterval(() => {
        this.fetchQueueHealth()
      }, 15000) // every 15 seconds
    }
  },
  beforeDestroy() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval)
    }
    if (this.queueHealthPollInterval) {
      clearInterval(this.queueHealthPollInterval)
    }
  },
  methods: {
    updateChartData() {
      if (!this.infoData.submission_stats || !this.infoData.user_stats) return

      // Update noid language ratio from Language Distribution data
      if (this.infoData.language_stats) {
        const noidColors = { 'Python3': '#3776AB', 'C++': '#00599C', 'Java': '#ED8B00', 'C': '#A8B9CC' }
        this.noidRatioChartOptions.series[0].data = this.infoData.language_stats.map(s => ({
          name: s.language,
          value: s.count,
          itemStyle: { color: noidColors[s.language] || '#909399' }
        }))
      }

      // Update Main Line Chart
      this.chartOptions.xAxis.data = this.infoData.submission_stats.map(s => {
        const parts = s.date.split('-')
        return parts[1] + '/' + parts[2]
      })
      this.chartOptions.series[0].data = this.infoData.submission_stats.map(s => s.count)
      this.chartOptions.series[1].data = this.infoData.user_stats.map(s => s.count)

      // Update Outcome Pie Chart
      const statusMap = {
        0: { label: 'AC', color: '#67C23A' },
        '-1': { label: 'WA', color: '#F56C6C' },
        1: { label: 'TLE', color: '#E6A23C' },
        2: { label: 'TLE', color: '#E6A23C' },
        '-2': { label: 'CE', color: '#909399' },
        4: { label: 'RE', color: '#F56C6C' }
      }

      const outcomes = {}
      this.infoData.outcome_stats.forEach(s => {
        const mapped = statusMap[s.result] || { label: 'Others', color: '#DCDFE6' }
        if (!outcomes[mapped.label]) {
          outcomes[mapped.label] = { value: 0, itemStyle: { color: mapped.color } }
        }
        outcomes[mapped.label].value += s.count
      })

      this.outcomeChartOptions.series[0].data = Object.keys(outcomes).map(k => ({
        name: k,
        value: outcomes[k].value,
        itemStyle: outcomes[k].itemStyle
      }))

      // Update Language Pie Chart
      const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#B388FF', '#FF80AB', '#00B8D4', '#64DD17', '#FFD600']
      this.languageChartOptions.series[0].data = this.infoData.language_stats.map((s, index) => ({
        name: s.language,
        value: s.count,
        itemStyle: { color: colors[index % colors.length] }
      }))
    },
    parseSession(sessions) {
      let session = sessions[0]
      if (sessions.length > 1) {
        session = sessions.filter(s => !s.current_session).sort((a, b) => {
          return a.last_activity < b.last_activity
        })[0]
      }
      this.session = session
    },
    fetchAuditLogs() {
      api.getAuditLogs(30, 0).then(resp => {
        this.loadingLogs = false
        if (resp.data.data && resp.data.data.entries) {
          this.auditLogs = resp.data.data.entries
        }
      }, () => {
        this.loadingLogs = false
      })
    },
    isLoginAction(action) {
      return ['Login', 'Logout', 'Login Failed'].includes(action)
    },
    getActionClass(action) {
      const classes = {
        'Created': 'action-create',
        'Updated': 'action-update',
        'Deleted': 'action-delete',
        'Login': 'action-login',
        'Logout': 'action-logout',
        'Login Failed': 'action-danger'
      }
      return classes[action] || 'action-default'
    },
    getActionTextClass(action) {
      if (action === 'Login Failed') return 'text-danger'
      if (action === 'Deleted') return 'text-danger'
      if (action === 'Login') return 'text-success'
      return ''
    },
    getActionIcon(action) {
      const icons = {
        'Created': 'el-icon-fa-plus',
        'Updated': 'el-icon-fa-pencil',
        'Deleted': 'el-icon-fa-trash',
        'Login': 'el-icon-fa-sign-in',
        'Logout': 'el-icon-fa-sign-out',
        'Login Failed': 'el-icon-fa-ban'
      }
      return icons[action] || 'el-icon-fa-info'
    },
    formatTime(timestamp) {
      const date = new Date(timestamp)
      const now = new Date()
      const diff = (now - date) / 1000

      if (diff < 60) return 'Just now'
      if (diff < 3600) return Math.floor(diff / 60) + ' min ago'
      if (diff < 86400) return Math.floor(diff / 3600) + ' hours ago'
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    fetchQueueHealth() {
      this.loadingQueueHealth = true
      api.getQueueHealth().then(resp => {
        this.loadingQueueHealth = false
        if (resp.data.data) {
          this.queueHealth = resp.data.data
        }
      }).catch(() => {
        this.loadingQueueHealth = false
      })
    },
    formatDuration(seconds) {
      if (seconds === null || seconds === undefined) return '-'
      if (seconds < 60) return seconds + 's'
      if (seconds < 3600) return Math.floor(seconds / 60) + 'm ' + (seconds % 60) + 's'
      return Math.floor(seconds / 3600) + 'h ' + Math.floor((seconds % 3600) / 60) + 'm'
    }
  },
  computed: {
    ...mapGetters(['profile', 'user', 'isSuperAdmin']),
    cdn() {
      return this.infoData.env.STATIC_CDN_HOST
    },
    https() {
      return document.URL.slice(0, 5) === 'https'
    },
    forceHttps() {
      return this.infoData.env.FORCE_HTTPS
    },
    browser() {
      let b = browserDetector(this.session.user_agent)
      if (b.name && b.version) {
        return b.name + ' ' + b.version
      } else {
        return 'Unknown'
      }
    },
    os() {
      let b = browserDetector(this.session.user_agent)
      return b.os ? b.os : 'Unknown'
    },
    filteredLogs() {
      if (this.activityFilter === 'all') {
        return this.auditLogs
      } else if (this.activityFilter === 'login') {
        return this.auditLogs.filter(log => this.isLoginAction(log.action))
      } else {
        return this.auditLogs.filter(log => !this.isLoginAction(log.action))
      }
    },
    sloTagType() {
      const status = this.queueHealth.slo ? this.queueHealth.slo.status : 'unknown'
      if (status === 'healthy') return 'success'
      if (status === 'warning') return 'warning'
      if (status === 'critical') return 'danger'
      return 'info'
    }
  }
}
</script>

<style lang="less">
.dashboard-wrapper {
  padding: 10px;

  .row-margin {
    margin-bottom: 25px;
  }

  .shadow-card {
    border: none;
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 8px 24px rgba(0,0,0,0.1);
    }
  }

  .admin-info {
    margin-bottom: 20px;

    .profile-header {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 10px 0;

      .avatar {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }

      .admin-info-name {
        font-size: 22px;
        font-weight: 700;
        margin: 0 0 8px 0;
        color: #303133;
      }
    }

    .divider {
      border: 0;
      border-top: 1px solid #ebeef5;
      margin: 15px 0;
    }

    .section-subtitle {
      font-size: 14px;
      font-weight: 600;
      color: #909399;
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .compact-form {
      .el-form-item {
        margin-bottom: 2px;

        /deep/ .el-form-item__label {
          color: #909399;
        }
      }

      .meta-text {
        color: #606266;
        font-weight: 500;
      }
    }
  }

  .sys-overview {
    .overview-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid #f0f2f5;

      &:last-child {
        border-bottom: none;
      }

      span {
        font-size: 13px;
        color: #606266;
        font-weight: 500;
      }
    }
  }

  .activity-feed {
    max-height: 500px;
    overflow-y: auto;
    padding-right: 5px;

    &::-webkit-scrollbar {
      width: 5px;
    }
    &::-webkit-scrollbar-thumb {
      background: #dcdfe6;
      border-radius: 10px;
    }
  }

  .activity-item {
    display: flex;
    padding: 15px 0;
    border-bottom: 1px solid #f0f2f5;
    transition: background 0.2s ease;

    &:hover {
      background: #fafafa;
    }

    &:last-child {
      border-bottom: none;
    }
  }

  .activity-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 15px;
    flex-shrink: 0;

    i { color: #fff; font-size: 16px; }

    &.action-create { background: linear-gradient(135deg, #67C23A, #85ce61); }
    &.action-update { background: linear-gradient(135deg, #E6A23C, #ebb563); }
    &.action-delete { background: linear-gradient(135deg, #F56C6C, #f78989); }
    &.action-login { background: linear-gradient(135deg, #409EFF, #66b1ff); }
    &.action-logout { background: linear-gradient(135deg, #909399, #a6a9ad); }
    &.action-danger { background: linear-gradient(135deg, #F56C6C, #f78989); }
    &.action-default { background: #909399; }
  }

  .activity-content {
    flex: 1;
    min-width: 0;

    .activity-header {
      margin-bottom: 6px;
      .activity-actor { font-weight: 600; color: #303133; }
      .activity-action { margin: 0 6px; font-weight: 500; }
      .text-danger { color: #F56C6C; }
      .text-success { color: #67C23A; }
      .activity-model {
        background: #f4f4f5;
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 11px;
        color: #909399;
        font-weight: 600;
      }
    }

    .activity-object {
      color: #606266;
      font-size: 13px;
      margin-bottom: 4px;
    }

    .activity-meta {
      display: flex;
      gap: 15px;
      span { font-size: 12px; color: #c0c4cc; i { margin-right: 4px; } }
      .activity-ip { color: #909399; font-family: 'Courier New', Courier, monospace; }
    }
  }

  // Queue Health Styles
  .health-grid {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
    padding: 10px 0;
  }

  .health-item {
    text-align: center;
    flex: 1;
    min-width: 80px;

    .health-label {
      font-size: 12px;
      color: #909399;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
      margin-bottom: 6px;
    }

    .health-value {
      font-size: 28px;
      font-weight: 700;
      color: #67C23A;
      line-height: 1.2;

      &.health-warn {
        color: #E6A23C;
      }

      &.health-crit {
        color: #F56C6C;
      }
    }

    .health-sub {
      font-size: 11px;
      color: #c0c4cc;
      margin-top: 2px;
    }
  }

  .slo-warnings {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #f0f2f5;
  }

  .slo-warning-item {
    padding: 6px 10px;
    margin-bottom: 4px;
    background: #fdf6ec;
    border-radius: 4px;
    font-size: 12px;
    color: #E6A23C;

    i {
      margin-right: 4px;
    }
  }

  .sovereign-title {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .sentinel-badge {
    background: rgba(103, 194, 58, 0.1);
    border: 1px solid #67C23A;
    color: #67C23A;
    font-size: 10px;
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: 800;
    letter-spacing: 1px;

    &.pulsing {
      animation: sov-pulse 2s infinite;
    }
  }

  @keyframes sov-pulse {
    0% { box-shadow: 0 0 0 0 rgba(103, 194, 58, 0.4); }
    70% { box-shadow: 0 0 0 6px rgba(103, 194, 58, 0); }
    100% { box-shadow: 0 0 0 0 rgba(103, 194, 58, 0); }
  }

  .sovereign-card {
    text-align: center;
    padding: 15px;
    background: #fcfcfc;
    border-radius: 12px;
    border: 1px solid #f0f2f5;
    transition: all 0.3s ease;

    &:hover {
      background: #fff;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }

    .sov-label {
      font-size: 12px;
      color: #909399;
      font-weight: 600;
      text-transform: uppercase;
      margin-bottom: 8px;
    }

    .sov-value {
      font-size: 32px;
      font-weight: 800;
      line-height: 1;
      margin-bottom: 4px;

      &.primary { color: #409EFF; }
      &.success { color: #67C23A; }
      &.warning { color: #E6A23C; }
      &.danger { color: #F56C6C; }
    }

    .sov-desc {
      font-size: 11px;
      color: #c0c4cc;
    }

    .pulse-text {
      animation: text-pulse 2s infinite;
    }
  }

  @keyframes text-pulse {
    0% { opacity: 1; }
    50% { opacity: 0.6; }
    100% { opacity: 1; }
  }
}
</style>
