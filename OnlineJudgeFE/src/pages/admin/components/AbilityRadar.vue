<template>
  <div class="ability-radar">
    <ECharts :options="radarOptions" ref="radar" auto-resize></ECharts>
  </div>
</template>

<script>
export default {
  name: 'AbilityRadar',
  props: {
    stats: {
      type: Object,
      default: () => ({
        'Logic': 80,
        'Math': 65,
        'Implementation': 90,
        'Data Structures': 75,
        'Algorithms': 85,
        'Strings': 60
      })
    }
  },
  data () {
    return {
      radarOptions: {
        title: {
          text: 'Mastery Overview',
          left: 'center',
          textStyle: {
            color: '#9ca3af',
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {},
        radar: {
          indicator: [
            { name: 'Logic', max: 100 },
            { name: 'Math', max: 100 },
            { name: 'Implementation', max: 100 },
            { name: 'Data Structures', max: 100 },
            { name: 'Algorithms', max: 100 },
            { name: 'Strings', max: 100 }
          ],
          shape: 'circle',
          splitNumber: 5,
          name: {
            textStyle: {
              color: '#ff6b35'
            }
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255, 107, 53, 0.2)'
            }
          },
          splitArea: {
            areaStyle: {
              color: ['rgba(255, 107, 53, 0.05)', 'rgba(255, 107, 53, 0.01)']
            }
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(255, 107, 53, 0.2)'
            }
          }
        },
        series: [{
          name: 'Ability Score',
          type: 'radar',
          data: [
            {
              value: [80, 65, 90, 75, 85, 60],
              name: 'Mastery',
              itemStyle: {
                color: '#ff6b35'
              },
              areaStyle: {
                color: 'rgba(255, 107, 53, 0.4)'
              }
            }
          ]
        }]
      }
    }
  },
  watch: {
    stats: {
      handler (newStats) {
        this.updateChart(newStats)
      },
      deep: true
    }
  },
  methods: {
    updateChart (stats) {
      const values = [
        stats['Logic'] || 0,
        stats['Math'] || 0,
        stats['Implementation'] || 0,
        stats['Data Structures'] || 0,
        stats['Algorithms'] || 0,
        stats['Strings'] || 0
      ]
      this.radarOptions.series[0].data[0].value = values
    }
  },
  mounted () {
    if (this.stats) {
      this.updateChart(this.stats)
    }
  }
}
</script>

<style scoped lang="less">
.ability-radar {
  width: 100%;
  height: 350px;
  margin: 10px 0;
}
</style>
