<template>
  <Panel shadow>
    <div slot="title">{{ contest.title }}</div>
    <div slot="extra">
      <screen-full :height="18" :width="18" class="screen-full"></screen-full>
      <Poptip trigger="hover" placement="left-start">
        <Icon type="android-settings" size="20"></Icon>
        <div slot="content" id="switches">
          <p>
            <span>{{ $t('m.Menu') }}</span>
            <i-switch v-model="showMenu"></i-switch>
            <span>{{ $t('m.Chart') }}</span>
            <i-switch v-model="showChart"></i-switch>
          </p>
          <p>
            <span>{{ $t('m.Auto_Refresh') }}(10s)</span>
            <i-switch :disabled="refreshDisabled" @on-change="handleAutoRefresh"></i-switch>
          </p>
          <p v-if="isContestAdmin">
            <span>{{ $t('m.RealName') }}</span>
            <i-switch v-model="showRealName"></i-switch>
          </p>
          <p>
            <Button type="primary" size="small" @click="downloadRankCSV">{{ $t('m.download_csv') }}</Button>
          </p>
        </div>
      </Poptip>
    </div>
    <Alert v-if="isFrozen && !isContestAdmin" type="warning" show-icon>
      <Icon type="ios-snow" slot="icon"></Icon>
      <span slot="desc">Scoreboard is frozen! Submissions after {{ freezeTimeFormatted }} are hidden until the contest
        ends.</span>
    </Alert>
    <div v-show="showChart" class="echarts">
      <ECharts :options="options" ref="chart" auto-resize></ECharts>
    </div>
    <Table ref="tableRank" class="auto-resize" :columns="columns" :data="dataRank" :row-class-name="getRowClassName"
      disabled-hover></Table>
    <div class="pagination-wrapper" v-if="total > limit">
      <Button type="primary" @click="handleNextPage" :disabled="(page * limit) >= total" class="next-page-btn">
        Next Page <Icon type="chevron-right"></Icon>
      </Button>
    </div>
  </Panel>
</template>
<script>
import moment from 'moment'
import { mapActions } from 'vuex'

import Pagination from '@oj/components/Pagination'
import ContestRankMixin from './contestRankMixin'
import utils from '@/utils/utils'

export default {
  name: 'acm-contest-rank',
  components: {
    Pagination
  },
  mixins: [ContestRankMixin],
  data() {
    return {
      total: 0,
      page: 1,
      contestID: '',
      columns: [
        {
          title: 'Rank',
          align: 'center',
          width: 80,
          render: (h, params) => {
            const rank = params.index + (this.page - 1) * this.limit + 1
            const row = params.row
            const elements = [h('span', { class: 'rank-number' }, rank)]

            // Add rank change indicator
            if (row.rankChange === 'up') {
              elements.push(h('Icon', {
                props: { type: 'ios-arrow-up' },
                class: 'rank-change-icon rank-up'
              }))
            } else if (row.rankChange === 'down') {
              elements.push(h('Icon', {
                props: { type: 'ios-arrow-down' },
                class: 'rank-change-icon rank-down'
              }))
            }

            return h('div', { class: 'rank-cell' }, elements)
          }
        },
        {
          title: this.$i18n.t('m.User_User'),
          align: 'center',
          render: (h, params) => {
            return h('a', {
              style: {
                display: 'inline-block',
                'max-width': '150px'
              },
              on: {
                click: () => {
                  this.$router.push(
                    {
                      name: 'user-home',
                      query: { username: params.row.user.username }
                    })
                }
              }
            }, params.row.user.username)
          }
        },
        {
          title: this.$i18n.t('m.Total_Score'),
          align: 'center',
          render: (h, params) => {
            return h('a', {
              on: {
                click: () => {
                  this.$router.push({
                    name: 'contest-submission-list',
                    query: { username: params.row.user.username }
                  })
                }
              }
            }, params.row.total_score)
          }
        }
      ],
      dataRank: [],
      options: {
        title: {
          text: this.$i18n.t('m.Top_10_Teams'),
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        toolbox: {
          show: true,
          feature: {
            dataView: { show: true, readOnly: true },
            magicType: { show: true, type: ['line', 'bar'] },
            saveAsImage: { show: true }
          },
          right: '10%'
        },
        calculable: true,
        xAxis: [
          {
            type: 'category',
            data: ['root'],
            boundaryGap: true,
            axisLabel: {
              interval: 0,
              showMinLabel: true,
              showMaxLabel: true,
              align: 'center',
              formatter: (value, index) => {
                return utils.breakLongWords(value, 14)
              }
            },
            axisTick: {
              alignWithLabel: true
            }
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: this.$i18n.t('m.Score'),
            type: 'bar',
            barMaxWidth: '80',
            data: [0],
            markPoint: {
              data: [
                { type: 'max', name: 'max' }
              ]
            }
          }
        ]
      }
    }
  },
  mounted() {
    this.contestID = this.$route.params.contestID
    this.getContestRankData(1)
    if (this.contestProblems.length === 0) {
      this.getContestProblems().then((res) => {
        this.addTableColumns(res.data.data)
      })
    } else {
      this.addTableColumns(this.contestProblems)
    }
  },
  methods: {
    ...mapActions(['getContestProblems']),
    applyToChart(rankData) {
      let [usernames, scores] = [[], []]
      rankData.forEach(ele => {
        usernames.push(ele.user.username)
        scores.push(ele.total_score)
      })
      this.options.xAxis[0].data = usernames
      this.options.series[0].data = scores
    },
    applyToTable(data) {
      // deepcopy
      let dataRank = JSON.parse(JSON.stringify(data))
      // 从submission_info中取出相应的problem_id 放入到父object中,这么做主要是为了适应iview table的data格式
      // 见https://www.iviewui.com/components/table
      dataRank.forEach((rank, i) => {
        let info = rank.submission_info
        Object.keys(info).forEach(problemID => {
          dataRank[i][problemID] = info[problemID]
        })
      })
      this.dataRank = dataRank
    },
    addTableColumns(problems) {
      problems.forEach(problem => {
        this.columns.push({
          align: 'center',
          key: problem.id,
          renderHeader: (h, params) => {
            return h('a', {
              'class': {
                'emphasis': true
              },
              on: {
                click: () => {
                  this.$router.push({
                    name: 'contest-problem-details',
                    params: {
                      contestID: this.contestID,
                      problemID: problem._id
                    }
                  })
                }
              }
            }, problem._id)
          },
          render: (h, params) => {
            return h('span', params.row[problem.id])
          }
        })
      })
    },
    handleNextPage() {
      this.page++
      this.getContestRankData(this.page)
    },
    getRowClassName(row, index) {
      const classes = []

      // Highlight current user's row
      if (this.$store.state.user && this.$store.state.user.profile &&
        row.user.id === this.$store.state.user.profile.id) {
        classes.push('current-user-row')
      }

      // Rank change animations
      if (row.rankChange === 'up') {
        classes.push('rank-improved')
      } else if (row.rankChange === 'down') {
        classes.push('rank-dropped')
      }

      return classes.join(' ')
    },
    downloadRankCSV() {
      utils.downloadFile(`contest_rank?download_csv=1&contest_id=${this.$route.params.contestID}&force_refrash=${this.forceUpdate ? '1' : '0'}`)
    }
  },
  computed: {
    isFrozen() {
      if (!this.contest.freeze_time) {
        return false
      }
      const now = new Date()
      const freezeTime = new Date(this.contest.freeze_time)
      const endTime = new Date(this.contest.end_time)
      return now >= freezeTime && now < endTime
    },
    freezeTimeFormatted() {
      if (!this.contest.freeze_time) {
        return ''
      }
      return moment(this.contest.freeze_time).format('DD-MM-YYYY hh:mm:ss A')
    }
  }
}
</script>
<style scoped lang="less">
.echarts {
  margin: 20px auto;
  height: 400px;
  width: 98%;
}

.screen-full {
  margin-right: 8px;
}

#switches {
  p {
    margin-top: 5px;

    &:first-child {
      margin-top: 0;
    }

    span {
      margin-left: 8px;
    }
  }
}

// Rank change animations
/deep/ .rank-improved {
  animation: flashGreen 1.5s ease;
  background: linear-gradient(90deg, rgba(34, 197, 94, 0.15) 0%, transparent 100%) !important;
}

/deep/ .rank-dropped {
  animation: flashRed 1.5s ease;
  background: linear-gradient(90deg, rgba(239, 68, 68, 0.15) 0%, transparent 100%) !important;
}

@keyframes flashGreen {

  0%,
  100% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }
}

@keyframes flashRed {

  0%,
  100% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }
}

// Rank cell styling
/deep/ .rank-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

/deep/ .rank-number {
  font-weight: 600;
}

/deep/ .rank-change-icon {
  font-size: 16px;
  font-weight: bold;
  animation: bounceIn 0.5s ease;

  &.rank-up {
    color: #22c55e;
  }

  &.rank-down {
    color: #ef4444;
  }
}

@keyframes bounceIn {
  0% {
    opacity: 0;
    transform: scale(0.3) translateY(-10px);
  }

  50% {
    opacity: 1;
    transform: scale(1.1);
  }

  100% {
    transform: scale(1) translateY(0);
  }
}

// Current user row highlight
/deep/ .current-user-row {
  background: rgba(255, 107, 53, 0.08) !important;
  border-left: 4px solid #ff6b35;
  font-weight: 600;
}
</style>
