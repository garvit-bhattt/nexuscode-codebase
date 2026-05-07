<template>
  <div class="view">
    <Panel :title="'Proctoring Logs: ' + contestTitle">
      <div slot="header">
        <el-input v-model="userKeyword" prefix-icon="el-icon-search" placeholder="Filter by User ID" style="width: 200px;">
        </el-input>
      </div>
      
      <el-table v-loading="loading" :data="logList" style="width: 100%" border>
        <el-table-column type="index" label="S. No" width="80" align="center">
          <template slot-scope="scope">
            {{ (currentPage - 1) * pageSize + scope.$index + 1 }}
          </template>
        </el-table-column>
        
        <el-table-column label="User Name" min-width="150">
          <template slot-scope="scope">
            <strong>{{ scope.row.user }}</strong>
            <div style="font-size: 11px; color: #999;">ID: {{ scope.row.details.user_id }}</div>
          </template>
        </el-table-column>

        <el-table-column label="Activity Status" width="180">
          <template slot-scope="scope">
            <div class="activity-status">
              <span class="status-dot" :class="getActivityClass(scope.row.last_active)"></span>
              <span class="last-seen">{{ formatLastActive(scope.row.last_active) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="Virtual Machine Detected" width="220" align="center">
          <template slot-scope="scope">
            <el-tooltip v-if="scope.row.details.is_vm && scope.row.details.vm_indicators && scope.row.details.vm_indicators.length" placement="top">
              <div slot="content">
                <b>VM Indicators:</b>
                <ul>
                  <li v-for="ind in scope.row.details.vm_indicators" :key="ind">{{ ind }}</li>
                </ul>
              </div>
              <el-tag type="danger" size="small">YES (Critical)</el-tag>
            </el-tooltip>
            <el-tag v-else :type="scope.row.details.is_vm ? 'danger' : 'success'" size="small">
              {{ scope.row.details.is_vm ? 'YES (Critical)' : 'NO' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="Number of Switches" width="180" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.details.switch_count > 5 ? 'danger' : (scope.row.details.switch_count > 0 ? 'warning' : 'success')" size="small">
              {{ scope.row.details.switch_count }} Switches
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="Actions" width="250" align="center">
          <template slot-scope="scope">
            <el-button 
              type="primary" 
              size="mini" 
              icon="el-icon-view" 
              @click="showDetail(scope.row)"
              :disabled="!scope.row.details.breach_history || scope.row.details.breach_history.length === 0">
              View Detailed Analysis
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="panel-options">
        <el-pagination class="page" layout="prev, pager, next" @current-change="currentChange" :page-size="pageSize"
          :total="total">
        </el-pagination>
      </div>
    </Panel>

    <!-- Detailed Analysis Dialog -->
    <el-dialog title="Detailed Switch Analysis" :visible.sync="detailVisible" width="60%" append-to-body>
      <div v-if="selectedLog" class="detail-header">
        <p><strong>User:</strong> {{ selectedLog.user }}</p>
        <p><strong>Total Switches:</strong> {{ selectedLog.details.switch_count }}</p>
      </div>
      
      <el-table :data="selectedLog ? selectedLog.details.breach_history : []" stripe border style="width: 100%">
        <template slot="empty">
          <div class="no-data-msg">
            No granular timeline data available for this entry. 
            <br/>(Note: Detailed recording only started after the latest update)
          </div>
        </template>
        <el-table-column type="index" label="S. No" width="70" align="center"></el-table-column>
        <el-table-column prop="type" label="Event Type" width="180">
          <template slot-scope="scope">
            <el-tag size="mini" type="info">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Duration" width="150" align="center">
          <template slot-scope="scope">
            <strong :style="{ color: scope.row.duration > 60 ? '#f56c6c' : '#409eff' }">
              {{ formatDuration(scope.row.duration) }}
            </strong>
          </template>
        </el-table-column>
        <el-table-column label="Time Interval">
          <template slot-scope="scope">
            <span style="font-size: 11px;">
              {{ new Date(scope.row.startTime).toLocaleTimeString() }} 
              ➔ 
              {{ new Date(scope.row.endTime).toLocaleTimeString() }}
            </span>
          </template>
        </el-table-column>
      </el-table>
      
      <div slot="footer" class="dialog-footer">
        <el-button @click="detailVisible = false">Close</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from '../../api.js'

export default {
  name: 'ProctorLogs',
  data() {
    return {
      pageSize: 20,
      total: 0,
      logList: [],
      loading: false,
      currentPage: 1,
      contestId: null,
      contestTitle: '',
      userKeyword: '',
      detailVisible: false,
      selectedLog: null,
      refreshTimer: null
    }
  },
  mounted() {
    this.contestId = this.$route.params.contestId
    this.getLogs(1)
    this.getContestInfo()
    // Start auto-refresh polling (every 10s)
    this.refreshTimer = setInterval(() => {
      this.getLogs(this.currentPage, true)
    }, 10000)
  },
  beforeDestroy() {
    if (this.refreshTimer) clearInterval(this.refreshTimer)
  },
  methods: {
    currentChange(page) {
      this.currentPage = page
      this.getLogs(page)
    },
    getLogs(page, silent = false) {
      if (!silent) this.loading = true
      let params = {
        contest_id: this.contestId,
        offset: (page - 1) * this.pageSize,
        limit: this.pageSize
      }
      if (this.userKeyword) {
        params.user_id = this.userKeyword
      }
      api.getProctorLogs(params).then(res => {
        this.logList = res.data.data.results
        this.total = res.data.data.total_count || res.data.data.count || 0
        this.loading = false
      }, _ => {
        this.loading = false
      })
    },
    getContestInfo() {
      api.getContest(this.contestId).then(res => {
        this.contestTitle = res.data.data.title
      })
    },
    showDetail(log) {
      this.selectedLog = log
      this.detailVisible = true
    },
    formatLastActive(time) {
      if (!time) return 'Never Seen'
      const last = new Date(time)
      const diff = Math.floor((new Date() - last) / 1000)
      if (diff < 60) return 'Active Now'
      if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
      return last.toLocaleTimeString()
    },
    getActivityClass(time) {
      if (!time) return 'offline'
      // Ensure we compare against a Date object, not a string
      const last = new Date(time)
      const diff = Math.floor((new Date() - last) / 1000)
      if (isNaN(diff)) return 'offline'
      return diff < 90 ? 'online' : 'away'
    },
    formatDuration(seconds) {
      if (typeof seconds !== 'number') return 'N/A'
      if (seconds < 60) return seconds + 's'
      const mins = Math.floor(seconds / 60)
      const secs = seconds % 60
      return mins + 'm ' + secs + 's'
    }
  },
  watch: {
    'userKeyword'() {
      this.getLogs(1)
    }
  }
}
</script>

<style scoped>
.detail-header {
  margin-bottom: 20px;
  padding: 15px;
  background: #fdf6ec;
  border-left: var(--nexus-border-width) solid #e6a23c;
  border-radius: 4px;
}
.detail-header p {
  margin: 8px 0;
  font-size: 14px;
}
.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #909399;
  display: inline-block;
}
.no-data-msg {
  padding: 40px;
  text-align: center;
  color: #909399;
  font-style: italic;
}
</style>

<style scoped>
</style>
