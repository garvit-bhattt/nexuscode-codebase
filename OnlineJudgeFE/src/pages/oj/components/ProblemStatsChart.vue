<template>
  <div class="problem-stats-container">
    <div class="stats-header">
      <div class="header-main">
        <Icon type="ios-pulse-strong" class="header-icon" />
        <span class="header-title">Submission Statistics</span>
      </div>
      <div class="total-badge">{{ total }} Total</div>
    </div>
    
    <div class="chart-wrapper">
      <ECharts :options="options" ref="statsChart" auto-resize></ECharts>
    </div>

    <!-- Custom Legend -->
    <div class="stats-legend">
      <div v-for="item in legendItems" :key="item.name" class="legend-item">
        <span class="dot" :style="{ backgroundColor: item.color }"></span>
        <span class="label">{{ item.label }}</span>
        <span class="count">{{ item.value }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import { JUDGE_STATUS } from '@/utils/constants'

export default {
  name: 'ProblemStatsChart',
  props: {
    stats: {
      type: Object,
      default: () => ({})
    },
    total: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      options: {}
    }
  },
  computed: {
    legendItems() {
      if (!this.stats) return []
      const items = []
      // We only care about major statuses
      const keys = ['0', '-1', '1', '3', '4', '8', '-2']
      keys.forEach(key => {
        if (this.stats[key] !== undefined) {
          const status = JUDGE_STATUS[key]
          items.push({
            name: key,
            label: status.short || status.name,
            value: this.stats[key],
            color: this.getColor(key)
          })
        }
      })
      // Sort by value descending
      return items.sort((a, b) => b.value - a.value)
    }
  },
  mounted() {
    this.renderChart()
  },
  methods: {
    getColor(key) {
      const colors = {
        '0': '#19be6b', // AC
        '-1': '#ed3f14', // WA
        '1': '#ff9300', // TLE
        '2': '#ff9300', // TLE
        '3': '#f7de00', // MLE
        '4': '#ff6104', // RE
        '8': '#2d8cf0', // PAC
        '-2': '#80848f'  // CE
      }
      return colors[key] || '#cccccc'
    },
    renderChart() {
      const data = this.legendItems.map(item => ({
        name: item.label,
        value: item.value,
        itemStyle: { color: item.color }
      }))

      this.options = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          textStyle: { color: '#fff' }
        },
        series: [
          {
            name: 'Submissions',
            type: 'pie',
            radius: ['50%', '85%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 4,
              borderColor: 'transparent',
              borderWidth: 2
            },
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '14',
                fontWeight: 'bold',
                formatter: '{b}\n{d}%'
              }
            },
            labelLine: {
              show: false
            },
            data: data
          }
        ]
      }
    }
  },
  watch: {
    stats: {
      handler() {
        this.renderChart()
      },
      deep: true
    }
  }
}
</script>

<style scoped lang="less">
.problem-stats-container {
  padding: 20px;
  background: rgba(255, 255, 255, 0.03);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  margin-top: 16px;
  backdrop-filter: blur(10px);
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .header-main {
    display: flex;
    align-items: center;
    gap: 8px;
    
    .header-icon {
      color: #3b82f6;
      font-size: 18px;
    }
    
    .header-title {
      font-size: 14px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.9);
      letter-spacing: 0.5px;
    }
  }

  .total-badge {
    padding: 2px 8px;
    background: rgba(59, 130, 246, 0.1);
    border: var(--nexus-border-width) solid rgba(59, 130, 246, 0.2);
    border-radius: 6px;
    color: #3b82f6;
    font-size: 11px;
    font-weight: 600;
  }
}

.chart-wrapper {
  height: 200px;
  width: 100%;
}

.stats-legend {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  .legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .label {
      color: rgba(255, 255, 255, 0.5);
      flex: 1;
    }

    .count {
      color: white;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 600;
    }
  }
}

// Dark mode tweaks
.echarts {
  width: 100%;
  height: 100%;
}
</style>
