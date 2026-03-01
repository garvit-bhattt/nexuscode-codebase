<template>
  <div class="view">
    <Panel :title="contestTitle">
      <div slot="header" style="display: flex; justify-content: flex-end; margin-top: -40px">
        <el-button-group>
          <el-button size="small" icon="el-icon-download" @click="exportCSV">Export CSV</el-button>
          <el-button size="small" icon="el-icon-download" @click="exportJSON">Export JSON</el-button>
        </el-button-group>
      </div>

      <div v-if="loading" style="text-align: center; padding: 60px">
        <i class="el-icon-loading" style="font-size: 48px; color: #409EFF"></i>
        <p style="margin-top: 20px">Loading contest data...</p>
      </div>

      <div v-else-if="detailData">
        <!-- Summary Statistics Cards -->
        <el-row :gutter="20" style="margin-noidtom: 30px">
          <el-col :span="8">
            <el-card shadow="hover">
              <div class="stat-card">
                <i class="el-icon-user" style="color: #409EFF"></i>
                <div class="stat-value">{{ detailData.summary.total_participants }}</div>
                <div class="stat-label">Total Participants</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card shadow="hover">
              <div class="stat-card">
                <i class="el-icon-document" style="color: #67C23A"></i>
                <div class="stat-value">{{ detailData.summary.total_submissions }}</div>
                <div class="stat-label">Total Submissions</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card shadow="hover">
              <div class="stat-card">
                <i class="el-icon-circle-check" style="color: #E6A23C"></i>
                <div class="stat-value">{{ detailData.summary.completion_rate }}%</div>
                <div class="stat-label">Completion Rate</div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="20" style="margin-noidtom: 30px">
          <el-col :span="8">
            <el-card shadow="hover">
              <div class="stat-card">
                <i class="el-icon-trophy" style="color: #F56C6C"></i>
                <div class="stat-value" v-if="detailData.summary.top_scorer">
                  {{ detailData.summary.top_scorer.username }}
                </div>
                <div class="stat-sublabel" v-if="detailData.summary.top_scorer">
                  Score: {{ detailData.summary.top_scorer.score }}
                </div>
                <div class="stat-label">Top Scorer</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card shadow="hover">
              <div class="stat-card">
                <i class="el-icon-s-flag" style="color: #909399"></i>
                <div class="stat-value" v-if="detailData.summary.most_active">
                  {{ detailData.summary.most_active.username }}
                </div>
                <div class="stat-sublabel" v-if="detailData.summary.most_active">
                  {{ detailData.summary.most_active.attempts }} attempts
                </div>
                <div class="stat-label">Most Active</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card shadow="hover">
              <div class="stat-card">
                <i class="el-icon-data-line" style="color: #409EFF"></i>
                <div class="stat-value">{{ detailData.summary.average_score }}</div>
                <div class="stat-label">Average Score</div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <!-- Problem Statistics Table -->
        <el-card shadow="hover" style="margin-noidtom: 30px">
          <div slot="header">
            <strong>Problem Statistics</strong>
          </div>
          <el-table :data="detailData.problem_stats" border stripe>
            <el-table-column prop="problem_id" label="Problem ID" width="120"></el-table-column>
            <el-table-column prop="title" label="Title" min-width="200"></el-table-column>
            <el-table-column label="AC Rate" width="100">
              <template slot-scope="scope">
                <el-tag :type="acRateType(scope.row.ac_rate)">{{ scope.row.ac_rate }}%</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="First Blood" width="200">
              <template slot-scope="scope">
                <span v-if="scope.row.first_blood">
                  <i class="el-icon-medal" style="color: #F56C6C"></i>
                  {{ scope.row.first_blood.username }} ({{ scope.row.first_blood.time_minutes }}m)
                </span>
                <span v-else style="color: #909399">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="avg_attempts" label="Avg Attempts" width="120"></el-table-column>
            <el-table-column label="Submissions" width="180">
              <template slot-scope="scope">
                <el-tag size="mini" type="success">AC: {{ scope.row.breakdown.AC }}</el-tag>
                <el-tag size="mini" type="danger" style="margin-left: 5px">WA: {{ scope.row.breakdown.WA
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="Errors" width="200">
              <template slot-scope="scope">
                <el-tag size="mini" type="warning">TLE: {{ scope.row.breakdown.TLE }}</el-tag>
                <el-tag size="mini" type="warning" style="margin-left: 5px">MLE: {{
                  scope.row.breakdown.MLE }}</el-tag>
                <el-tag size="mini" type="info" style="margin-left: 5px">RE: {{ scope.row.breakdown.RE
                }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <!-- Participant Leaderboard -->
        <el-card shadow="hover">
          <div slot="header">
            <strong>Participant Leaderboard</strong>
            <span style="float: right; color: #909399; font-size: 12px">Click username to expand problem
              details</span>
          </div>
          <el-table :data="detailData.leaderboard" border stripe :default-sort="{ prop: 'rank', order: 'ascending' }">
            <el-table-column type="expand">
              <template slot-scope="props">
                <div style="padding: 20px">
                  <h4 style="margin-noidtom: 15px">Problem-by-Problem Breakdown for {{
                    props.row.username }}</h4>
                  <el-table :data="props.row.problems" border size="small">
                    <el-table-column prop="problem_id" label="Problem" width="120"></el-table-column>
                    <el-table-column label="Status" width="120">
                      <template slot-scope="scope">
                        <el-tag v-if="scope.row.status === 'solved'" type="success" size="mini">✓ Solved</el-tag>
                        <el-tag v-else-if="scope.row.status === 'attempted'" type="warning" size="mini">⚠
                          Attempted</el-tag>
                        <el-tag v-else type="info" size="mini">⏭ Skipped</el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="attempts" label="Attempts" width="100"></el-table-column>
                    <el-table-column label="Time Spent" width="150">
                      <template slot-scope="scope">
                        <span v-if="scope.row.status !== 'skipped'">{{ scope.row.time_spent }} min</span>
                        <span v-else style="color: #909399">-</span>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="rank" label="Rank" width="80" sortable></el-table-column>
            <el-table-column prop="username" label="Username" min-width="150" sortable></el-table-column>
            <el-table-column prop="score" label="Score" width="100" sortable></el-table-column>
            <el-table-column prop="solved" label="Solved" width="100" sortable></el-table-column>
            <el-table-column label="Quick View" min-width="300">
              <template slot-scope="scope">
                <span v-for="(problem, idx) in scope.row.problems" :key="idx" style="margin-right: 5px">
                  <el-tooltip :content="getProblemTooltip(problem)" placement="top">
                    <el-tag size="mini"
                      :type="problem.status === 'solved' ? 'success' : problem.status === 'attempted' ? 'warning' : 'info'">
                      {{ problem.problem_id }}
                    </el-tag>
                  </el-tooltip>
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </Panel>
  </div>
</template>

<script>
import api from '../../api.js'

export default {
  name: 'ContestDetail',
  data() {
    return {
      loading: true,
      detailData: null,
      contestId: null,
      contestTitle: 'Contest Details'
    }
  },
  mounted() {
    this.contestId = this.$route.params.contestId
    if (this.contestId) {
      this.fetchContestDetail()
    } else {
      this.$message.error('No contest ID provided')
      this.$router.push({ name: 'analytics' })
    }
  },
  methods: {
    fetchContestDetail() {
      this.loading = true
      api.getContestDetail(this.contestId).then(res => {
        this.detailData = res.data.data
        this.contestTitle = `Contest Details: ${this.detailData.contest.title}`
        this.loading = false
      }).catch(err => {
        this.$message.error('Failed to load contest details')
        this.loading = false
      })
    },
    acRateType(rate) {
      if (rate >= 70) return 'success'
      if (rate >= 40) return 'warning'
      return 'danger'
    },
    getProblemTooltip(problem) {
      if (problem.status === 'solved') {
        return `Solved in ${problem.attempts} attempts, ${problem.time_spent} min`
      } else if (problem.status === 'attempted') {
        return `${problem.attempts} attempts, not solved`
      } else {
        return 'Not attempted'
      }
    },
    exportJSON() {
      const data = {
        contest: this.detailData.contest,
        summary: this.detailData.summary,
        problem_stats: this.detailData.problem_stats,
        leaderboard: this.detailData.leaderboard
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `contest_${this.contestId}_details.json`
      link.click()
      this.$message.success('JSON exported successfully!')
    },
    exportCSV() {
      // Create CSV for leaderboard with problem details
      const csvRows = []

      // Header row
      const problemHeaders = this.detailData.problem_stats.map(p => `${p.problem_id}_status,${p.problem_id}_attempts,${p.problem_id}_time`).join(',')
      csvRows.push(`Rank,Username,Score,Solved,${problemHeaders}`)

      // Data rows
      this.detailData.leaderboard.forEach(user => {
        const problemData = user.problems.map(p => `${p.status},${p.attempts},${p.time_spent}`).join(',')
        csvRows.push(`${user.rank},${user.username},${user.score},${user.solved},${problemData}`)
      })

      const csvContent = csvRows.join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `contest_${this.contestId}_leaderboard.csv`
      link.click()
      this.$message.success('CSV exported successfully!')
    }
  }
}
</script>

<style scoped>
.stat-card {
  text-align: center;
  padding: 10px;
}

.stat-card i {
  font-size: 36px;
  margin-noidtom: 10px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 10px 0 5px 0;
}

.stat-sublabel {
  font-size: 14px;
  color: #606266;
  margin-noidtom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}
</style>
