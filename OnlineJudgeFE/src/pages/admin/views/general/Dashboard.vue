<template>
  <div class="dashboard-container">
    <!-- Section 1: Platform Vitality -->
    <h3 class="section-header"><i class="el-icon-fa-dashboard"></i> Platform Vitality</h3>
    <el-row :gutter="20" class="row-margin">
      <el-col :sm="12" :md="6">
        <info-card color="#409EFF" icon="el-icon-fa-users" message="Total Users"
          :value="infoData.user_count"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#67C23A" icon="el-icon-fa-list-alt" message="Total Submissions"
          :value="infoData.total_submission_count"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#E6A23C" icon="el-icon-fa-trophy" message="Recent Contests"
          :value="infoData.recent_contest_count"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#F56C6C" icon="el-icon-fa-question-circle" message="Visible Problems"
          :value="infoData.problem_count + ' / ' + infoData.total_problem_count"></info-card>
      </el-col>
    </el-row>

    <!-- Section 2: Real-time Engagement -->
    <h3 class="section-header"><i class="el-icon-fa-bolt"></i> Real-time Engagement</h3>
    <el-row :gutter="20" class="row-margin">
      <el-col :sm="12" :md="6">
        <info-card color="#67C23A" icon="el-icon-fa-send" message="Today's Submissions"
          :value="infoData.today_submission_count"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#9C27B0" icon="el-icon-fa-user-plus" message="New Users Today"
          :value="infoData.today_new_users"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#FF9800" icon="el-icon-fa-user-circle" message="Active Users Today"
          :value="infoData.today_active_users"></info-card>
      </el-col>
      <el-col :sm="12" :md="6">
        <info-card color="#F44336" icon="el-icon-fa-users" message="Most Active Batch"
          :value="infoData.active_batch"></info-card>
      </el-col>
    </el-row>

    <!-- Section 3: System Intelligence -->
    <h3 class="section-header"><i class="el-icon-fa-lightbulb-o"></i> System Intelligence</h3>
    <el-row :gutter="20" class="row-margin">
      <el-col :sm="12" :md="8">
        <info-card color="#00BCD4" icon="el-icon-fa-clock-o" message="Avg Wait Time"
          :value="infoData.avg_wait_time + 's'"></info-card>
      </el-col>
      <el-col :sm="12" :md="8">
        <info-card color="#FF5722" icon="el-icon-fa-area-chart" message="Peak Load (Minute)"
          :value="infoData.peak_load"></info-card>
      </el-col>
      <el-col :sm="12" :md="8">
        <info-card color="#4CAF50" icon="el-icon-fa-check-circle" message="Success Rate (Global)"
          :value="infoData.success_rate + '%'"></info-card>
      </el-col>
    </el-row>

    <!-- Section 4: Noid Swarm Telemetry -->
    <h3 class="section-header"><i class="el-icon-fa-eye"></i> Noid Swarm Telemetry</h3>
    <el-row :gutter="20" class="row-margin">
      <el-col :sm="12" :md="8">
        <el-card class="shadow-card" :body-style="{ padding: '0px' }">
          <div class="card-header">Noid vs Human Ratio</div>
          <div class="chart-container">
            <ECharts :options="noidRatioChartOption" style="width: 100%; height: 180px;" :autoresize="true"></ECharts>
          </div>
        </el-card>
      </el-col>
      <el-col :sm="12" :md="8">
        <info-card color="#607D8B" icon="el-icon-fa-plug" message="Active Noids (1h)"
          :value="infoData.active_noids"></info-card>
        <div style="margin-top: 20px;"></div>
        <info-card color="#795548" icon="el-icon-fa-graduation-cap" message="Intelligence Growth (Avg Age)"
          :value="infoData.avg_noid_age"></info-card>
      </el-col>
      <el-col :sm="12" :md="8">
        <el-card class="shadow-card">
          <div slot="header" class="card-header">High-Failure Problems</div>
          <el-table :data="infoData.high_failure_problems" style="width: 100%" size="small">
            <el-table-column prop="title" label="Problem"></el-table-column>
            <el-table-column label="Failure Rate">
              <template slot-scope="scope">
                <el-progress :percentage="Math.round(scope.row.failure_rate * 100)" color="#F44336"></el-progress>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- Section 5: Engagement Hotspots -->
    <h3 class="section-header"><i class="el-icon-fa-fire"></i> Engagement Hotspots</h3>
    <el-row :gutter="20" class="row-margin">
      <el-col :span="24">
        <el-card class="shadow-card">
          <div class="chart-container-large">
            <ECharts :options="hotspotsChartOption" style="width: 100%; height: 300px;" :autoresize="true"></ECharts>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Row 2: System Health (Queue SLO) -->
    <el-row :gutter="20" class="row-margin" v-if="isSuperAdmin">
      <el-col :span="24">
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
    </el-row>

    <!-- Row 4: Main Growth Trend -->
    <el-row :gutter="20" class="row-margin">
      <el-col :span="24">
        <panel :title="'Submission and User Growth (Last 14 Days)'">
          <div class="chart-container-large">
            <ECharts :options="chartOptions" style="width: 100%; height: 350px;" :autoresize="true"></ECharts>
          </div>
        </panel>
      </el-col>
    </el-row>

    <!-- Row 4: Distribution Analytics -->
    <el-row :gutter="20" class="row-margin">
      <el-col :md="12">
        <panel :title="'Submission Outcomes'">
          <div class="chart-container-large">
            <ECharts :options="outcomeChartOptions" style="width: 100%; height: 300px;" :autoresize="true"></ECharts>
          </div>
        </panel>
      </el-col>
      <el-col :md="12">
        <panel :title="'Language Distribution'">
          <div class="chart-container-large">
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
        <panel class="shadow-card" v-if="isSuperAdmin">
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

function normalizeStaticCdnHost(value) {
  const host = value ? String(value).trim() : ''
  if (!host || host.includes('__STATIC_CDN_HOST__')) {
    return ''
  }
  return host.replace(/^\/+/, '').replace(/\/+$/, '')
}

export default {
  name: 'dashboard',
  components: {
    InfoCard
  },
  data() {
    return {
      infoData: {
        user_count: 0,
        total_submission_count: 0,
        recent_contest_count: 0,
        today_submission_count: 0,
        today_new_users: 0,
        today_active_users: 0,
        problem_count: 0,
        total_problem_count: 0,
        judge_server_count: 0,
        avg_wait_time: 0,
        peak_load: 0,
        success_rate: 0,
        high_failure_problems: [],
        submission_less_problems: 0,
        noid_ratio: {noid: 0, human: 0},
        active_noids: 0,
        avg_noid_age: 0,
        active_batch: "None",
        hotspots: [],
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
      // Charts data
      chartOptions: {
        tooltip: { trigger: 'axis' },
        legend: { data: ['Submissions', 'Users'], top: '0px' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: [] },
        yAxis: { type: 'value' },
        series: [
          { name: 'Submissions', type: 'line', smooth: true, data: [], itemStyle: { color: '#67C23A' } },
          { name: 'Users', type: 'line', smooth: true, data: [], itemStyle: { color: '#909399' } }
        ]
      },
      outcomeChartOptions: {
        tooltip: { trigger: 'item', formatter: '{a} <br/>{b} : {c} ({d}%)' },
        series: [{ name: 'Outcome', type: 'pie', radius: ['40%', '70%'], data: [] }]
      },
      languageChartOptions: {
        tooltip: { trigger: 'item', formatter: '{a} <br/>{b} : {c} ({d}%)' },
        series: [{ name: 'Language', type: 'pie', radius: '70%', data: [] }]
      }
    }
  },
  computed: {
    ...mapGetters(['profile', 'user', 'isSuperAdmin', 'isAdminRole']),
    browser() {
      let b = browserDetector(this.session.user_agent)
      if (b.name && b.version) {
        return b.name + ' ' + b.version
      } else {
        return 'Unknown'
      }
    },
    https() {
      return document.location.protocol === 'https:'
    },
    forceHttps() {
      return !!this.infoData.env.FORCE_HTTPS
    },
    cdn() {
      return !!normalizeStaticCdnHost(this.infoData.env.STATIC_CDN_HOST)
    },
    filteredLogs() {
      if (this.activityFilter === 'all') return this.auditLogs
      if (this.activityFilter === 'login') return this.auditLogs.filter(l => l.action.includes('Login'))
      if (this.activityFilter === 'changes') return this.auditLogs.filter(l => !l.action.includes('Login'))
      return this.auditLogs
    },
    sloTagType() {
      const status = this.queueHealth.slo.status
      if (status === 'healthy') return 'success'
      if (status === 'warning') return 'warning'
      if (status === 'critical') return 'danger'
      return 'info'
    },
    noidRatioChartOption() {
      return {
        tooltip: { trigger: 'item', formatter: '{a} <br/>{b} : {c} ({d}%)' },
        series: [{
          name: 'Noid Distribution',
          type: 'pie',
          radius: ['50%', '70%'],
          avoidLabelOverlap: false,
          label: { show: false, position: 'center' },
          emphasis: { label: { show: true, fontSize: '16', fontWeight: 'bold' } },
          labelLine: { show: false },
          data: [
            { value: this.infoData.noid_ratio.noid, name: 'Noids', itemStyle: { color: '#607D8B' } },
            { value: this.infoData.noid_ratio.human, name: 'Humans', itemStyle: { color: '#2196F3' } }
          ]
        }]
      }
    },
    hotspotsChartOption() {
      return {
        tooltip: { trigger: 'axis' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: {
          type: 'category',
          data: this.infoData.hotspots.map(h => h.hour),
          axisLine: { lineStyle: { color: '#90A4AE' } }
        },
        yAxis: { type: 'value', axisLine: { lineStyle: { color: '#90A4AE' } } },
        series: [{
          data: this.infoData.hotspots.map(h => h.count),
          type: 'bar',
          itemStyle: { color: '#F44336' },
          barWidth: '40%'
        }]
      }
    }
  },
  mounted() {
    this.refreshData()
    if (this.isSuperAdmin) {
      this.pollInterval = setInterval(this.refreshData, 30000)
      this.fetchQueueHealth()
      this.queueHealthPollInterval = setInterval(this.fetchQueueHealth, 15000)
    }
  },
  beforeDestroy() {
    clearInterval(this.pollInterval)
    clearInterval(this.queueHealthPollInterval)
  },
  methods: {
    refreshData() {
      if (this.isAdminRole) {
        api.getDashboardInfo().then(resp => {
          this.infoData = resp.data.data
          this.updateChartData()
        })
      }
      api.getSessions().then(resp => {
        this.parseSession(resp.data.data)
      })
      if (this.isSuperAdmin) {
        this.fetchAuditLogs()
      }
    },
    updateChartData() {
      if (!this.infoData.submission_stats || !this.infoData.user_stats) return
      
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
        name: k, value: outcomes[k].value, itemStyle: outcomes[k].itemStyle
      }))

      // Update Language Pie Chart
      const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#B388FF', '#FF80AB']
      this.languageChartOptions.series[0].data = this.infoData.language_stats.map((s, idx) => ({
        name: s.language, value: s.count, itemStyle: { color: colors[idx % colors.length] }
      }))
    },
    fetchAuditLogs() {
      this.loadingLogs = true
      api.getAuditLogs({offset: 0, limit: 10}).then(resp => {
        this.auditLogs = resp.data.data.entries
        this.loadingLogs = false
      })
    },
    fetchQueueHealth() {
      this.loadingQueueHealth = true
      api.getQueueHealth().then(resp => {
        this.queueHealth = resp.data.data
        this.loadingQueueHealth = false
      })
    },
    parseSession(sessions) {
      this.session = sessions[0]
    },
    formatTime(t) {
      return new Date(t).toLocaleString()
    },
    formatDuration(s) {
      if (s < 60) return s + 's'
      return Math.floor(s / 60) + 'm ' + (s % 60) + 's'
    },
    isLoginAction(a) { return a.includes('Login') },
    getActionClass(a) {
      if (a.includes('Login')) return 'icon-login'
      if (a.includes('Create')) return 'icon-create'
      return 'icon-update'
    },
    getActionIcon(a) {
      if (a.includes('Login')) return 'el-icon-fa-sign-in'
      if (a.includes('Create')) return 'el-icon-fa-plus'
      return 'el-icon-fa-edit'
    },
    getActionTextClass(a) {
      if (a.includes('Login')) return 'text-success'
      if (a.includes('Create')) return 'text-primary'
      return 'text-warning'
    }
  }
}
</script>


<style scoped lang="less">
  .dashboard-container {
    padding: 20px;
    background: #f8f9fa;
  }

  .section-header {
    font-size: 18px;
    font-weight: 700;
    margin: 25px 0 15px;
    color: #2c3e50;
    display: flex;
    align-items: center;
    i { margin-right: 10px; color: #409EFF; }
  }

  .row-margin { margin-bottom: 25px; }

  .chart-container { height: 180px; width: 100%; }
  .chart-container-large { height: 300px; width: 100%; }

  .card-header {
    font-size: 14px;
    font-weight: 600;
    color: #546E7A;
    padding: 15px;
    border-bottom: 1px solid #ECEFF1;
  }

  .shadow-card {
    border: none;
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    border-radius: 12px;
    transition: transform 0.3s ease;
    &:hover { transform: translateY(-3px); }
  }

  .health-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
    gap: 15px;
    text-align: center;
  }

  .health-item {
    background: #fdfdfe;
    padding: 10px;
    border-radius: 8px;
    border: 1px solid #f1f3f5;
  }

  .health-label { font-size: 11px; text-transform: uppercase; color: #868e96; }
  .health-value { font-size: 20px; font-weight: 700; color: #212529; margin: 4px 0; }
  .health-sub { font-size: 10px; color: #adb5bd; }

  .health-warn { color: #E6A23C !important; }
  .health-crit { color: #F56C6C !important; }

  .activity-feed { max-height: 400px; overflow-y: auto; }
  .activity-item {
    display: flex;
    padding: 12px;
    border-bottom: 1px solid #f1f3f5;
    &:last-child { border-bottom: none; }
  }

  .activity-icon {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
    flex-shrink: 0;
  }

  .icon-login { background: #e8f5e9; color: #4caf50; }
  .icon-create { background: #e3f2fd; color: #2196f3; }
  .icon-update { background: #fff3e0; color: #ff9800; }

  .activity-content { flex: 1; }
  .activity-actor { font-weight: 600; color: #2c3e50; }
  .activity-action { margin: 0 4px; font-size: 13px; }
  .activity-object { font-size: 14px; color: #606266; margin: 2px 0; }
  .activity-meta { font-size: 11px; color: #909399; }

  .profile-header {
    display: flex;
    align-items: center;
    padding: 10px;
    .avatar { width: 60px; height: 60px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .profile-title { margin-left: 15px; .admin-info-name { font-size: 18px; font-weight: 700; margin-bottom: 4px; } }
  }

  .divider { border: 0; border-top: 1px solid #f1f3f5; margin: 15px 0; }
  .sys-overview { margin-top: 20px; .overview-item { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; } }
</style>
