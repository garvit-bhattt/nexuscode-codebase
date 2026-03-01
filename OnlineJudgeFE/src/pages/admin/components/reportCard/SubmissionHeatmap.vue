<template>
  <div class="submission-heatmap">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="12" animated />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <i class="el-icon-warning" style="font-size: 48px; color: #F56C6C"></i>
      <h3>Failed to load activity data</h3>
      <el-button @click="$emit('retry')" type="primary">Retry</el-button>
    </div>

    <!-- Empty State -->
    <div v-else-if="totalSubmissions === 0" class="empty-state">
      <i class="el-icon-time" style="font-size: 64px; color: #DCDFE6"></i>
      <h3>No Submission Activity Yet</h3>
      <p>Activity patterns will appear once the student starts submitting solutions.</p>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Activity Summary -->
      <el-row :gutter="20" style="margin-noidtom: 20px">
        <el-col :span="6">
        <el-card class="stat-mini">
          <div class="stat-value">{{ totalSubmissions }}</div>
          <div class="stat-label">Total Submissions (365d)</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-mini">
          <div class="stat-value">{{ activeDays }}</div>
          <div class="stat-label">Active Days</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-mini">
          <div class="stat-value">{{ mostActiveDay }}</div>
          <div class="stat-label">Most Active Day</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-mini">
          <div class="stat-value">{{ peakHourDisplay }}</div>
          <div class="stat-label">Peak Hour</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Calendar Heatmap
 -->
    <el-card>
      <div slot="header">
        <span>Submission Activity (Last 365 Days)</span>
        <div style="float: right; font-size: 12px">
          <span style="margin-right: 8px; color: #909399">Less</span>
          <span class="legend-box" style="background: #ebedf0"></span>
          <span class="legend-box" style="background: #c6e48b"></span>
          <span class="legend-box" style="background: #7bc96f"></span>
          <span class="legend-box" style="background: #239a3b"></span>
          <span class="legend-box" style="background: #196127"></span>
          <span style="margin-left: 8px; color: #909399">More</span>
        </div>
      </div>
      <div ref="heatmapChart" style="height: 200px"></div>
    </el-card>

    <el-row :gutter="20" style="margin-top: 20px">
      <!-- Peak Hours -->
      <el-col :span="12">
        <el-card>
          <div slot="header">Peak Hours</div>
          <div ref="peakHoursChart" style="height: 250px"></div>
        </el-card>
      </el-col>

      <!-- Weekly Trend -->
      <el-col :span="12">
        <el-card>
          <div slot="header">Last 7 Days Activity</div>
          <div ref="weeklyChart" style="height: 250px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Monthly Stats -->
    <el-card style="margin-top: 20px">
      <div slot="header">Monthly Submissions (Last 6 Months)</div>
      <el-row :gutter="20">
        <el-col v-for="(count, month) in sortedMonthly" :key="month" :span="4">
          <div class="month-stat">
            <div class="month-name">{{ formatMonthName(month) }}</div>
            <div class="month-value">{{ count }}</div>
            <div class="month-bar">
              <div class="month-fill" :style="{width: getMonthBarWidth(count) + '%'}"></div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

export default {
  name: 'SubmissionHeatmap',
  props: {
    data: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      heatmapChart: null,
      peakHoursChart: null,
      weeklyChart: null,
      loading: false,
      error: false
    }
  },
  computed: {
    totalSubmissions() {
      const heatmap = this.data.submission_heatmap || {}
      return Object.values(heatmap).reduce((sum, count) => sum + count, 0)
    },
    activeDays() {
      const heatmap = this.data.submission_heatmap || {}
      return Object.keys(heatmap).filter(date => heatmap[date] > 0).length
    },
    mostActiveDay() {
      const heatmap = this.data.submission_heatmap || {}
      let maxDate = ''
      let maxCount = 0
      Object.entries(heatmap).forEach(([date, count]) => {
        if (count > maxCount) {
          maxCount = count
          maxDate = date
        }
      })
      return maxDate ? new Date(maxDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'
    },
    peakHourDisplay() {
      const hours = this.data.peak_hours || []
      return hours.length > 0 ? `${hours[0].hour}:00` : 'N/A'
    },
    sortedMonthly() {
      const monthly = this.data.monthly_submissions || {}
      return Object.keys(monthly)
        .sort()
        .reverse()
        .slice(0, 6)
        .reduce((obj, key) => {
          obj[key] = monthly[key]
          return obj
        }, {})
    }
  },
  mounted() {
    this.resizeHandler = () => {
      if (this.heatmapChart) this.heatmapChart.resize()
      if (this.peakHoursChart) this.peakHoursChart.resize()
      if (this.weeklyChart) this.weeklyChart.resize()
    }
    window.addEventListener('resize', this.resizeHandler)

    this.$nextTick(() => {
      this.initAllCharts()
    })
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeHandler)
    if (this.heatmapChart) this.heatmapChart.dispose()
    if (this.peakHoursChart) this.peakHoursChart.dispose()
    if (this.weeklyChart) this.weeklyChart.dispose()
  },
  watch: {
    data: {
      deep: true,
      handler() {
        this.updateAllCharts()
      }
    }
  },
  methods: {
    initAllCharts() {
      this.initHeatmap()
      this.initPeakHours()
      this.initWeeklyTrend()
    },

    initHeatmap() {
      if (!this.$refs.heatmapChart) return
      this.heatmapChart = echarts.init(this.$refs.heatmapChart)
      this.updateHeatmap()
    },

    updateHeatmap() {
      if (!this.heatmapChart) return

      const heatmap = this.data.submission_heatmap || {}
      const heatmapData = Object.entries(heatmap).map(([date, count]) => [date, count])

      // Get date range
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 365)

      const option = {
        tooltip: {
          formatter: (params) => {
            return `${params.value[0]}<br/>Submissions: <strong>${params.value[1]}</strong>`
          }
        },
        calendar: {
          top: 40,
          left: 50,
          right: 20,
          cellSize: ['auto', 16],
          range: [startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]],
          itemStyle: {
            borderWidth: 2,
            borderColor: '#fff'
          },
          yearLabel: { show: false }
        },
        visualMap: {
          show: false,
          min: 0,
          max: Math.max(...Object.values(heatmap), 10),
          inRange: {
            color: ['#ebedf0', '#c6e48b', '#7bc96f', '#239a3b', '#196127']
          }
        },
        series: [{
          type: 'heatmap',
          coordinateSystem: 'calendar',
          data: heatmapData
        }]
      }

      this.heatmapChart.setOption(option)
    },

    initPeakHours() {
      if (!this.$refs.peakHoursChart) return
      this.peakHoursChart = echarts.init(this.$refs.peakHoursChart)
      this.updatePeakHours()
    },

    updatePeakHours() {
      if (!this.peakHoursChart) return

      const peakHours = this.data.peak_hours || []

      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' }
        },
        grid: {
          left: '3%',
          right: '4%',
          noidtom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: peakHours.map(h => `${h.hour}:00`),
          axisTick: { alignWithLabel: true }
        },
        yAxis: {
          type: 'value',
          name: 'Submissions'
        },
        series: [{
          name: 'Submissions',
          type: 'bar',
          data: peakHours.map(h => h.submissions),
          itemStyle: {
            color: '#409EFF'
          }
        }]
      }

      this.peakHoursChart.setOption(option)
    },

    initWeeklyTrend() {
      if (!this.$refs.weeklyChart) return
      this.weeklyChart = echarts.init(this.$refs.weeklyChart)
      this.updateWeeklyTrend()
    },

    updateWeeklyTrend() {
      if (!this.weeklyChart) return

      const weekly = this.data.weekly_trend || []
      const days = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        days.push(date.toLocaleDateString('en-US', { weekday: 'short' }))
      }

      const option = {
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          left: '3%',
          right: '4%',
          noidtom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: days,
          boundaryGap: false
        },
        yAxis: {
          type: 'value',
          name: 'Submissions'
        },
        series: [{
          data: weekly,
          type: 'line',
          smooth: true,
          areaStyle: {
            color: 'rgba(103, 194, 58, 0.2)'
          },
          lineStyle: {
            color: '#67C23A',
            width: 2
          },
          itemStyle: {
            color: '#67C23A'
          }
        }]
      }

      this.weeklyChart.setOption(option)
    },

    updateAllCharts() {
      this.updateHeatmap()
      this.updatePeakHours()
      this.updateWeeklyTrend()
    },

    formatMonthName(monthKey) {
      const [year, month] = monthKey.split('-')
      const date = new Date(year, month - 1)
      return date.toLocaleDateString('en-US', { month: 'short' })
    },

    getMonthBarWidth(count) {
      const monthly = this.data.monthly_submissions || {}
      const max = Math.max(...Object.values(monthly), 1)
      return (count / max) * 100
    }
  }
}
</script>

<style scoped lang="less">
.submission-heatmap {
  .stat-mini {
    text-align: center;
    padding: 16px 10px;

    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #409EFF;
      margin-noidtom: 6px;
    }

    .stat-label {
      font-size: 12px;
      color: #909399;
    }
  }

  .legend-box {
    display: inline-block;
    width: 12px;
    height: 12px;
    margin: 0 2px;
    border-radius: 2px;
  }

  .month-stat {
    text-align: center;
    padding: 12px;
    background: #f5f7fa;
    border-radius: 4px;

    .month-name {
      font-size: 12px;
      color: #909399;
      margin-noidtom: 8px;
    }

    .month-value {
      font-size: 20px;
      font-weight: bold;
      color: #303133;
      margin-noidtom: 8px;
    }

    .month-bar {
      height: 4px;
      background: #e0e0e0;
      border-radius: 2px;
      overflow: hidden;

      .month-fill {
        height: 100%;
        background: #409EFF;
        transition: width 0.3s;
      }
    }
  }
}

.loading-container,
.error-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;

  h3 {
    margin: 20px 0 10px;
    color: #303133;
  }

  p {
    color: #909399;
  }
}
</style>
