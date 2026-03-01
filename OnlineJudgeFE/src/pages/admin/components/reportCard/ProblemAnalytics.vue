<template>
  <div class="problem-analytics">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="10" animated />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <i class="el-icon-warning" style="font-size: 48px; color: #F56C6C"></i>
      <h3>Failed to load problem data</h3>
      <el-button @click="$emit('retry')" type="primary">Retry</el-button>
    </div>

    <!-- Content -->
    <div v-else>
      <!-- Difficulty Analysis -->
      <el-row :gutter="20">
        <el-col :span="12">
        <el-card>
          <div slot="header">Problems by Difficulty</div>
          <div ref="difficultyChart" style="height: 300px"></div>

          <!-- Difficulty Stats Table -->
          <el-table :data="difficultyTableData" style="margin-top: 20px" size="small">
            <el-table-column prop="difficulty" label="Difficulty" width="100">
              <template slot-scope="scope">
                <el-tag :type="getDifficultyType(scope.row.difficulty)" size="mini">
                  {{ scope.row.difficulty }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="solved" label="Solved" width="80" align="center" />
            <el-table-column prop="total" label="Total" width="80" align="center" />
            <el-table-column prop="accuracy" label="Accuracy" align="center">
              <template slot-scope="scope">
                <el-progress
                  :percentage="scope.row.accuracy"
                  :color="getAccuracyColor(scope.row.accuracy)"
                  :show-text="true"
                  :format="() => `${scope.row.accuracy}%`"
                ></el-progress>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <div slot="header">Language Preference</div>
          <div ref="languageChart" style="height: 300px"></div>

          <!-- Language Stats -->
          <div style="margin-top: 20px">
            <div v-for="lang in data.language_preference.slice(0, 5)" :key="lang.language" class="lang-item">
              <span class="lang-name">{{ lang.language }}</span>
              <el-progress
                :percentage="lang.percentage"
                :show-text="true"
                :format="() => `${lang.count} (${lang.percentage}%)`"
              ></el-progress>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Recent Submissions -->
    <el-card style="margin-top: 20px">
      <div slot="header">Recent Submissions</div>
      <el-timeline>
        <el-timeline-item
          v-for="sub in data.recent_submissions"
          :key="sub.problem_id + sub.time"
          :timestamp="formatTime(sub.time)"
          placement="top"
        >
          <el-card>
            <h4>
              {{ sub.problem_title }}
              <el-tag :type="getResultType(sub.result)" size="small" style="margin-left: 8px">
                {{ sub.result === 0 ? 'AC' : getResultLabel(sub.result) }}
              </el-tag>
            </h4>
            <p style="margin: 8px 0; font-size: 13px; color: #606266">
              <el-tag size="mini" :type="getDifficultyType(sub.difficulty)">{{ sub.difficulty }}</el-tag>
              <span style="margin-left: 12px">Language: <strong>{{ sub.language }}</strong></span>
            </p>
          </el-card>
        </el-timeline-item>
      </el-timeline>

      <div v-if="!data.recent_submissions || data.recent_submissions.length === 0" style="text-align: center; padding: 40px; color: #909399">
        <i class="el-icon-document-remove" style="font-size: 48px"></i>
        <p style="margin-top: 16px">No submissions yet</p>
      </div>
    </el-card>
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

export default {
  name: 'ProblemAnalytics',
  props: {
    data: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      difficultyChart: null,
      languageChart: null,
      loading: false,
      error: false
    }
  },
  computed: {
    difficultyTableData() {
      const diff = this.data.by_difficulty || {}
      return [
        { difficulty: 'Easy', ...diff.Easy },
        { difficulty: 'Medium', ...diff.Medium },
        { difficulty: 'Hard', ...diff.Hard }
      ]
    }
  },
  mounted() {
    this.resizeHandler = () => {
      if (this.difficultyChart) this.difficultyChart.resize()
      if (this.languageChart) this.languageChart.resize()
    }
    window.addEventListener('resize', this.resizeHandler)

    this.$nextTick(() => {
      this.initDifficultyChart()
      this.initLanguageChart()
    })
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeHandler)
    if (this.difficultyChart) this.difficultyChart.dispose()
    if (this.languageChart) this.languageChart.dispose()
  },
  watch: {
    data: {
      deep: true,
      handler() {
        this.updateCharts()
      }
    }
  },
  methods: {
    initDifficultyChart() {
      if (!this.$refs.difficultyChart) return

      this.difficultyChart = echarts.init(this.$refs.difficultyChart)
      this.updateDifficultyChart()
    },

    updateDifficultyChart() {
      if (!this.difficultyChart) return

      const diff = this.data.by_difficulty || {}

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} problems ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          data: ['Easy', 'Medium', 'Hard']
        },
        series: [{
          name: 'Problems',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          label: {
            show: true,
            formatter: '{b}\n{c} problems'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: '16',
              fontWeight: 'bold'
            }
          },
          data: [
            {
              value: (diff.Easy && diff.Easy.solved) || 0,
              name: 'Easy',
              itemStyle: { color: '#67C23A' }
            },
            {
              value: (diff.Medium && diff.Medium.solved) || 0,
              name: 'Medium',
              itemStyle: { color: '#E6A23C' }
            },
            {
              value: (diff.Hard && diff.Hard.solved) || 0,
              name: 'Hard',
              itemStyle: { color: '#F56C6C' }
            }
          ]
        }]
      }

      this.difficultyChart.setOption(option)
    },

    initLanguageChart() {
      if (!this.$refs.languageChart) return

      this.languageChart = echarts.init(this.$refs.languageChart)
      this.updateLanguageChart()
    },

    updateLanguageChart() {
      if (!this.languageChart) return

      const languages = this.data.language_preference || []

      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} submissions ({d}%)'
        },
        series: [{
          name: 'Languages',
          type: 'pie',
          radius: '60%',
          data: languages.map((l, idx) => ({
            value: l.count,
            name: l.language,
            itemStyle: {
              color: this.getLanguageColor(idx)
            }
          })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }]
      }

      this.languageChart.setOption(option)
    },

    updateCharts() {
      this.updateDifficultyChart()
      this.updateLanguageChart()
    },

    getDifficultyType(difficulty) {
      const map = {
        'Easy': 'success',
        'Low': 'success',
        'Medium': 'warning',
        'Mid': 'warning',
        'Hard': 'danger',
        'High': 'danger'
      }
      return map[difficulty] || ''
    },

    getAccuracyColor(accuracy) {
      if (accuracy >= 80) return '#67C23A'
      if (accuracy >= 50) return '#E6A23C'
      return '#F56C6C'
    },

    getLanguageColor(index) {
      const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#C6E2FF']
      return colors[index % colors.length]
    },

    getResultType(result) {
      return result === 0 ? 'success' : 'danger'
    },

    getResultLabel(result) {
      const labels = {
        0: 'AC',
        1: 'WA',
        2: 'TLE',
        3: 'MLE',
        4: 'RE',
        5: 'SE',
        6: 'CE'
      }
      return labels[result] || 'ERROR'
    },

    formatTime(timeStr) {
      const date = new Date(timeStr)
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }
}
</script>

<style scoped lang="less">
.problem-analytics {
  .lang-item {
    margin-noidtom: 16px;

    .lang-name {
      display: inline-block;
      width: 100px;
      font-weight: 500;
      color: #606266;
    }
  }

  .el-timeline-item {
    padding-noidtom: 16px;
  }
}

.loading-container,
.error-state {
  text-align: center;
  padding: 60px 20px;

  h3 {
    margin: 20px 0 10px;
    color: #303133;
  }
}
</style>
