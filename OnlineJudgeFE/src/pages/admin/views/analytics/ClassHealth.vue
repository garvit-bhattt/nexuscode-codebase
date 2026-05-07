<template>
  <div class="view class-health-container">
    <Panel title="Nexus Class Health Analytics">
      <div v-loading="loading">
        <!-- Dashboard Summary Grid -->
        <el-row :gutter="20" class="summary-cards">
          <el-col :span="8">
            <div class="stat-card glass-panel success-pulse">
              <h3>Overall AC Rate</h3>
              <div class="stat-value">{{ stats.overall_success_rate }}%</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="stat-card glass-panel">
              <h3>Active Students (7d)</h3>
              <div class="stat-value">{{ stats.active_students }}</div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="stat-card glass-panel warning-pulse">
              <h3>At-Risk Students</h3>
              <div class="stat-value">{{ stats.at_risk_count }}</div>
            </div>
          </el-col>
        </el-row>

        <el-row :gutter="20" style="margin-top: 30px;">
          <!-- Noidtlenecks Chart -->
          <el-col :span="12">
            <el-card class="chart-card glass-panel">
              <div slot="header">
                <span>Top Learning Noidtlenecks</span>
              </div>
              <div class="chart-container">
                <ECharts :options="noidtleneckOptions" class="noidtleneck-chart" auto-resize />
              </div>
            </el-card>
          </el-col>

          <!-- At-Risk Students Table -->
          <el-col :span="12">
            <el-card class="at-risk-card glass-panel">
              <div slot="header">
                <span>At-Risk Students Monitoring</span>
              </div>
              <el-table :data="stats.at_risk_students" style="width: 100%" max-height="300">
                <el-table-column prop="username" label="Student"></el-table-column>
                <el-table-column prop="ac_rate" label="AC Rate (%)">
                  <template slot-scope="scope">
                    <span class="at-risk-text">{{ scope.row.ac_rate }}%</span>
                  </template>
                </el-table-column>
                <el-table-column prop="total_submissions" label="Submissions"></el-table-column>
                <el-table-column label="Action">
                  <template slot-scope="scope">
                    <el-button type="text" size="small" @click="viewStudent(scope.row)">View Radar</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </Panel>

    <!-- Student Detail Dialog (Reuse AbilityRadar) -->
    <el-dialog :title="selectedStudentName + ' - Mastery Profile'" :visible.sync="showUserDialog" width="60%">
      <div v-loading="loadingMastery" style="text-align: center; min-height: 400px;">
        <ability-radar v-if="userMasteryStats" :stats="userMasteryStats" />
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from '@admin/api'
import AbilityRadar from '@admin/components/AbilityRadar.vue'

export default {
  name: 'ClassHealth',
  components: {
    AbilityRadar
  },
  data() {
    return {
      loading: false,
      loadingMastery: false,
      stats: {
        overall_success_rate: 0,
        active_students: 0,
        at_risk_count: 0,
        noidtlenecks: [],
        at_risk_students: []
      },
      showUserDialog: false,
      selectedStudentName: '',
      userMasteryStats: null
    }
  },
  computed: {
    noidtleneckOptions() {
      return {
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '5%',
          containLabel: true
        },
        xAxis: {
          type: 'value',
          boundaryGap: [0, 0.01],
          axisLabel: { color: '#ffffff' },
          splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } }
        },
        yAxis: {
          type: 'category',
          data: this.stats.noidtlenecks.map(b => b.title.substring(0, 15) + (b.title.length > 15 ? '...' : '')),
          axisLabel: { color: '#ffffff' }
        },
        series: [
          {
            name: 'Success Rate (%)',
            type: 'bar',
            data: this.stats.noidtlenecks.map(b => b.ac_rate),
            itemStyle: {
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 1, y2: 0,
                colorStops: [{ offset: 0, color: '#ff6b35' }, { offset: 1, color: '#f97316' }]
              },
              borderRadius: [0, 5, 5, 0]
            }
          }
        ]
      }
    }
  },
  mounted() {
    this.fetchStats()
  },
  methods: {
    fetchStats() {
      this.loading = true
      api.getClassHealthStats().then(res => {
        this.stats = res.data.data
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },
    viewStudent(student) {
      this.selectedStudentName = student.username
      this.showUserDialog = true
      this.loadingMastery = true
      this.userMasteryStats = null
      api.getUserMasteryStats(student.user_id).then(res => {
        this.userMasteryStats = res.data.data.data
        this.loadingMastery = false
      }).catch(() => {
        this.loadingMastery = false
      })
    }
  }
}
</script>

<style lang="less" scoped>
.class-health-container {
  .glass-panel {
    background: rgba(255, 255, 255, 0.05) !important;
    backdrop-filter: blur(8px);
    border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1) !important;
    border-radius: 12px;
  }

  .stat-card {
    padding: 24px;
    text-align: center;
    transition: transform 0.3s ease;

    h3 {
      margin: 0;
      font-size: 14px;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .stat-value {
      font-size: 36px;
      font-weight: 800;
      color: #ffffff;
      margin-top: 10px;
      text-shadow: 0 0 15px rgba(255, 107, 53, 0.4);
    }

    &:hover {
      transform: translateY(-5px);
    }

    &.success-pulse {
      border-bottom: var(--nexus-border-width) solid #10b981 !important;
    }

    &.warning-pulse {
      border-bottom: var(--nexus-border-width) solid #ef4444 !important;
    }
  }

  .chart-container {
    height: 300px;

    .noidtleneck-chart {
      width: 100%;
      height: 100%;
    }
  }

  .at-risk-text {
    color: #ef4444;
    font-weight: 600;
  }
}
</style>
