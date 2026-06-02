<template>
  <div class="viva-dashboard">
    <Panel title="Viva Dashboard">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="Dashboard" name="dashboard">
          <el-row :gutter="20" style="margin-bottom: 20px">
            <el-col :span="6">
              <el-card shadow="never">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.total_sessions || 0 }}</div>
                  <div class="stat-label">Total Sessions</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="never">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.active_sessions || 0 }}</div>
                  <div class="stat-label">Active Now</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="never">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.average_score || 0 }}%</div>
                  <div class="stat-label">Avg Score</div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="never">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.pass_rate || 0 }}%</div>
                  <div class="stat-label">Pass Rate</div>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <el-card shadow="never">
            <div slot="header">
              <span>Your Viva Sessions</span>
              <el-button style="float: right" type="primary" size="small"
                         @click="$router.push('/viva/create')" icon="el-icon-plus">
                Schedule New Viva
              </el-button>
            </div>
            <el-table v-loading="loading" :data="sessions" stripe style="width: 100%">
              <el-table-column prop="title" label="Title" />
              <el-table-column prop="subject_name" label="Subject" />
              <el-table-column label="Status">
                <template slot-scope="{ row }">
                  <el-tag :type="statusType(row.status_display)" size="small">
                    {{ row.status_display }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="Scheduled">
                <template slot-scope="{ row }">{{ row.scheduled_start | localtime }}</template>
              </el-table-column>
              <el-table-column prop="total_questions" label="Questions" width="80" />
              <el-table-column prop="participant_count" label="Students" width="80" />
              <el-table-column label="Actions" width="330">
                <template slot-scope="{ row }">
                  <icon-btn name="Edit" icon="edit" @click.native="editSession(row)" />
                  <icon-btn name="Results" icon="trophy" @click.native="viewResults(row)" />
                  <icon-btn name="Start/Stop" icon="video-play" @click.native="toggleSession(row)" />
                  <icon-btn name="Delete" icon="trash" type="danger" @click.native="deleteSession(row)" />
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="Results" name="results">
          <el-card shadow="never">
            <div slot="header"><span>Results & Leaderboard</span></div>
            <el-select v-model="resultSessionId" placeholder="Select a session" style="margin-bottom: 16px">
              <el-option v-for="s in sessions" :key="s.id"
                         :label="s.title" :value="s.id" />
            </el-select>

            <div v-if="resultSessionId">
              <el-table v-loading="resultLoading" :data="leaderboard" stripe style="width: 100%">
                <el-table-column prop="rank" label="Rank" width="60" />
                <el-table-column prop="student_name" label="Student" />
                <el-table-column label="Score" width="120">
                  <template slot-scope="{ row }">
                    <span :style="{ color: row.passed ? '#67c23a' : '#f56c6c', fontWeight: 'bold' }">
                      {{ row.percentage }}%
                    </span>
                  </template>
                </el-table-column>
                <el-table-column label="Passed" width="80">
                  <template slot-scope="{ row }">
                    <el-tag :type="row.passed ? 'success' : 'danger'" size="small">
                      {{ row.passed ? 'Yes' : 'No' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="total_score" label="Total Score" width="100" />
                <el-table-column label="Flagged" width="80">
                  <template slot-scope="{ row }">
                    <el-tag v-if="row.flagged" type="danger" size="small">Flagged</el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </Panel>
  </div>
</template>

<script>
import api from '../../api'

export default {
  name: 'VivaDashboard',
  data() {
    return {
      activeTab: 'dashboard',
      loading: false,
      resultLoading: false,
      sessions: [],
      leaderboard: [],
      resultSessionId: null,
      stats: {},
    }
  },
  mounted() {
    this.loadAll()
  },
  methods: {
    statusType(status) {
      const map = { Active: 'success', Scheduled: 'primary', Completed: 'info', Draft: 'warning', Cancelled: 'danger' }
      return map[status] || 'info'
    },
    async loadAll() {
      this.loading = true
      await Promise.all([this.loadSessions(), this.loadStats()])
      this.loading = false
    },
    async loadSessions() {
      try {
        const res = await api.vivaGetSessions()
        if (res.data.error === null) this.sessions = res.data.data || []
      } catch(e) { /* ignore */ }
    },
    async loadStats() {
      try {
        const res = await api.vivaGetDashboard()
        if (res.data.error === null) this.stats = res.data.data || {}
      } catch(e) { /* ignore */ }
    },
    async toggleSession(row) {
      if (row.actual_start && !row.actual_end) {
        await api.vivaUpdateSessionStatus(row.id, 'completed')
        this.$message.success('Viva ended')
      } else if (row.status_display === 'Active' || row.status_display === 'Scheduled') {
        await api.vivaUpdateSessionStatus(row.id, 'active')
        this.$message.success('Viva activated!')
      } else {
        this.$message.info(`Cannot change status from "${row.status_display}"`)
      }
      this.loadSessions()
    },
    editSession(row) {
      this.$router.push('/viva/create?edit=' + row.id)
    },
    async deleteSession(row) {
      try {
        const res = await api.vivaDeleteSession(row.id)
        if (res.data.error === null) {
          this.$message.success('Session deleted')
          this.loadSessions()
        } else {
          this.$message.error(res.data.data || 'Delete failed')
        }
      } catch(e) {
        const msg = e?.response?.data?.data || e?.data?.data || e?.data || e?.message || 'Error deleting session'
        this.$message.error(msg)
      }
    },
    async viewResults(row) {
      this.resultSessionId = row.id
      this.activeTab = 'results'
      this.loadLeaderboard(row.id)
    },
    async loadLeaderboard(sessionId) {
      this.resultLoading = true
      try {
        const res = await api.vivaGetLeaderboard(sessionId)
        if (res.data.error === null) this.leaderboard = res.data.data || []
      } catch(e) { /* ignore */ }
      this.resultLoading = false
    },
  }
}
</script>

<style scoped>
.stat-card {
  text-align: center;
  padding: 12px 0;
}
.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}
</style>
