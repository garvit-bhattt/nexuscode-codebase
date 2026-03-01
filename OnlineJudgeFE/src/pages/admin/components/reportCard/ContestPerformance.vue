<template>
  <div class="contest-performance">
    <!-- Empty State -->
    <div v-if="!data.contests || data.contests.length === 0" class="empty-state">
      <i class="el-icon-trophy" style="font-size: 64px; color: #DCDFE6"></i>
      <h3>No Contest Participation Yet</h3>
      <p>This student hasn't participated in any contests.</p>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Performance Summary Cards -->
      <el-row :gutter="20" style="margin-noidtom: 20px">
        <el-col :span="8">
          <el-card class="stat-card best">
            <div class="stat-icon">🏆</div>
            <div class="stat-value">{{ data.best_rank || 'N/A' }}</div>
            <div class="stat-label">Best Rank</div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="stat-card avg">
            <div class="stat-icon">📊</div>
            <div class="stat-value">{{ data.average_rank || 'N/A' }}</div>
            <div class="stat-label">Average Rank</div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="stat-card total">
            <div class="stat-icon">🎯</div>
            <div class="stat-value">{{ data.total_contests || 0 }}</div>
            <div class="stat-label">Total Contests</div>
          </el-card>
        </el-col>
      </el-row>

      <!-- Rank Trend Chart -->
      <el-card v-if="data.contests && data.contests.length > 0">
        <div slot="header">
          <span>Contest Rank Trend</span>
          <span style="float: right; font-size: 12px; color: #909399">Lower is better</span>
        </div>
        <div ref="rankChart" style="height: 350px"></div>
      </el-card>

      <!-- Contest History Table -->
      <el-card style="margin-top: 20px">
        <div slot="header">Contest History</div>
        <el-table
          :data="data.contests"
          style="width: 100%"
          :default-sort="{prop: 'date', order: 'descending'}"
        >
          <el-table-column prop="title" label="Contest" min-width="200">
            <template slot-scope="scope">
              <router-link :to="`/contest/${scope.row.contest_id}/edit`" style="color: #409EFF">
                {{ scope.row.title }}
              </router-link>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="Date" width="120" sortable>
            <template slot-scope="scope">
              {{ formatDate(scope.row.date) }}
            </template>
          </el-table-column>
          <el-table-column prop="rank" label="Rank" width="100" sortable align="center">
            <template slot-scope="scope">
              <el-tag :type="getRankType(scope.row.rank)" size="small">
                #{{ scope.row.rank }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="total_participants" label="Participants" width="120" align="center" />
          <el-table-column prop="problems_solved" label="Solved" width="100" align="center">
            <template slot-scope="scope">
              <span style="color: #67C23A; font-weight: bold">{{ scope.row.problems_solved }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="Score" width="100" align="center" sortable />
          <el-table-column label="Percentile" width="120" align="center">
            <template slot-scope="scope">
              {{ calculatePercentile(scope.row.rank, scope.row.total_participants) }}%
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

export default {
  name: 'ContestPerformance',
  props: {
    data: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      chart: null
    }
  },
  mounted() {
    this.resizeHandler = () => {
      if (this.chart) {
        this.chart.resize()
      }
    }
    window.addEventListener('resize', this.resizeHandler)

    if (this.data.contests && this.data.contests.length > 0) {
      this.$nextTick(() => {
        this.initRankChart()
      })
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeHandler)
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  watch: {
    data: {
      deep: true,
      handler() {
        if (this.chart) {
          this.updateChart()
        } else if (this.data.contests && this.data.contests.length > 0) {
          this.$nextTick(() => {
            this.initRankChart()
          })
        }
      }
    }
  },
  methods: {
    initRankChart() {
      if (!this.$refs.rankChart) return

      this.chart = echarts.init(this.$refs.rankChart)
      this.updateChart()
    },

    updateChart() {
      if (!this.chart || !this.data.contests) return

      // Sort by date
      const sortedContests = [...this.data.contests].sort((a, b) =>
        new Date(a.date) - new Date(b.date)
      )

      const dates = sortedContests.map(c => this.formatDate(c.date))
      const ranks = sortedContests.map(c => c.rank)
      const titles = sortedContests.map(c => c.title)

      const option = {
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            const idx = params[0].dataIndex
            return `<strong>${titles[idx]}</strong><br/>
                    Date: ${dates[idx]}<br/>
                    Rank: <strong>#${ranks[idx]}</strong>`
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          noidtom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: dates,
          boundaryGap: false,
          axisLabel: {
            rotate: 45,
            interval: 0
          }
        },
        yAxis: {
          type: 'value',
          name: 'Rank',
          inverse: true, // Lower rank is better
          minInterval: 1,
          axisLabel: {
            formatter: '#{value}'
          }
        },
        series: [{
          name: 'Rank',
          type: 'line',
          data: ranks,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            width: 3,
            color: '#409EFF'
          },
          itemStyle: {
            color: '#409EFF',
            borderWidth: 2,
            borderColor: '#fff'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0,
                color: 'rgba(64, 158, 255, 0.3)'
              }, {
                offset: 1,
                color: 'rgba(64, 158, 255, 0.05)'
              }]
            }
          }
        }]
      }

      this.chart.setOption(option)
    },

    formatDate(dateStr) {
      const date = new Date(dateStr)
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    },

    getRankType(rank) {
      if (rank === 1) return 'success'
      if (rank <= 3) return 'warning'
      if (rank <= 10) return ''
      return 'info'
    },

    calculatePercentile(rank, total) {
      if (!total || total === 0) return 0
      return (((total - rank + 1) / total) * 100).toFixed(1)
    }
  }
}
</script>

<style scoped lang="less">
.contest-performance {
  .stat-card {
    text-align: center;
    padding: 20px 10px;
    cursor: default;
    transition: transform 0.2s;

    &:hover {
      transform: translateY(-4px);
    }

    .stat-icon {
      font-size: 36px;
      margin-noidtom: 8px;
    }

    .stat-value {
      font-size: 32px;
      font-weight: bold;
      color: #303133;
      margin-noidtom: 4px;
    }

    .stat-label {
      font-size: 13px;
      color: #909399;
    }

    &.best .stat-value {
      color: #67C23A;
    }

    &.avg .stat-value {
      color: #409EFF;
    }

    &.total .stat-value {
      color: #E6A23C;
    }
  }
}
</style>
