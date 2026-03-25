<template>
  <div class="view">
    <Panel :title="`Live Contest: ${contestTitle}`">
      <!-- Contest Header with Progress -->
      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="8">
          <el-card shadow="hover">
            <div class="stat-card">
              <i class="el-icon-time" style="color: #409EFF; font-size: 32px"></i>
              <div class="stat-value">{{ timeRemaining }}</div>
              <div class="stat-label">Time Remaining</div>
              <el-progress :percentage="contestProgress"
                :status="contestProgress === 100 ? 'success' : null"></el-progress>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover">
            <div class="stat-card">
              <i class="el-icon-user" style="color: #67C23A; font-size: 32px"></i>
              <div class="stat-value">{{ activeParticipants }}</div>
              <div class="stat-label">Active Participants (Last 10min)</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover">
            <div class="stat-card">
              <i class="el-icon-document" style="color: #E6A23C; font-size: 32px"></i>
              <div class="stat-value">{{ totalSubmissions }}</div>
              <div class="stat-label">Total Submissions</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- Quick Actions -->
      <el-card shadow="hover" style="margin-bottom: 20px">
        <div slot="header"><strong>Quick Actions</strong></div>
        <el-button type="primary" icon="el-icon-view" @click="viewLeaderboard">View Live Leaderboard</el-button>
        <el-button type="warning" icon="el-icon-bell" @click="showAnnouncementDialog = true">Broadcast
          Announcement</el-button>
        <el-button type="success" icon="el-icon-time" @click="showTimeExtensionDialog = true">Time Extension</el-button>
        <el-button type="info" icon="el-icon-download" @click="showBlackBoxDialog = true">Download Black Box</el-button>
        <el-button type="danger" icon="el-icon-circle-close" @click="endContestEarly">End Contest
          Early</el-button>
      </el-card>

      <!-- Tabs for different views -->
      <el-tabs v-model="activeTab">
        <!-- Live Submissions Tab -->
        <el-tab-pane label="Live Submissions" name="submissions">
          <el-card shadow="hover">
            <div slot="header">
              <strong>Recent Submissions</strong>
              <span style="float: right">
                <el-tag type="success" effect="dark">
                  <i class="el-icon-loading"></i> Auto-refreshing every 5s
                </el-tag>
              </span>
            </div>
            <el-table :data="submissions" border stripe v-loading="loadingSubmissions">
              <el-table-column prop="id" label="ID" width="80"></el-table-column>
              <el-table-column label="When" width="100">
                <template slot-scope="scope">
                  {{ formatTimeAgo(scope.row.create_time) }}
                </template>
              </el-table-column>
              <el-table-column prop="username" label="User" width="150"></el-table-column>
              <el-table-column prop="problem" label="Problem" width="120"></el-table-column>
              <el-table-column label="Result" width="150">
                <template slot-scope="scope">
                  <el-tag :type="getResultTagType(scope.row.result)" size="small">
                    {{ scope.row.result }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="language" label="Language" width="100"></el-table-column>
              <el-table-column label="Time" width="100">
                <template slot-scope="scope">
                  {{ scope.row.algorithm_time !== undefined ? scope.row.algorithm_time :
                    (scope.row.statistic_info.time_cost || '-') }} ms
                </template>
              </el-table-column>
              <el-table-column label="Memory" width="100">
                <template slot-scope="scope">
                  {{ scope.row.statistic_info.memory_cost || '-' }} MB
                </template>
              </el-table-column>
              <el-table-column label="Actions" width="200">
                <template slot-scope="scope">
                  <el-button size="mini" @click="rejudgeSubmission(scope.row.id)"
                    icon="el-icon-refresh">Rejudge</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <!-- Live Leaderboard Tab -->
        <el-tab-pane label="Live Leaderboard" name="leaderboard">
          <el-card shadow="hover">
            <div slot="header"><strong>Current Rankings</strong></div>
            <el-table :data="leaderboard" border stripe v-loading="loadingLeaderboard">
              <el-table-column prop="rank" label="Rank" width="80"></el-table-column>
              <el-table-column prop="username" label="User" width="150"></el-table-column>
              <el-table-column prop="score" label="Score" width="100"></el-table-column>
              <el-table-column prop="solved" label="Solved" width="100"></el-table-column>
              <el-table-column prop="fullscreen_exit_count" label="Violations" width="100">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.fullscreen_exit_count > 0 ? 'danger' : 'info'" size="mini">
                    {{ scope.row.fullscreen_exit_count || 0 }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="reallow_count" label="Re-allows" width="100">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.reallow_count > 0 ? 'warning' : 'info'" size="mini">
                    {{ scope.row.reallow_count || 0 }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="Security Status" width="200">
                <template slot-scope="scope">
                  <el-tooltip v-if="scope.row.flagged" :content="scope.row.flagged_reason" placement="top">
                    <el-tag type="danger" size="mini">Flagged</el-tag>
                  </el-tooltip>
                  <el-tag v-else type="success" size="mini">Clear</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="Actions" width="250">
                <template slot-scope="scope">
                  <el-button size="mini" type="danger" @click="removeUserFromContest(scope.row.user_id)">
                    Remove
                  </el-button>
                  <el-button v-if="scope.row.flagged" size="mini" type="warning"
                    @click="reallowUser(scope.row.user_id)">
                    Re-allow
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <!-- Analytics Tab -->
        <el-tab-pane label="Analytics" name="analytics">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-card shadow="hover">
                <div slot="header"><strong>Problem Difficulty Heatmap</strong></div>
                <div class="echarts">
                  <ECharts :options="heatmapOptions" ref="heatmap" auto-resize></ECharts>
                </div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card shadow="hover">
                <div slot="header"><strong>Live Submission Rate</strong></div>
                <div class="echarts">
                  <ECharts :options="submissionRateOptions" ref="submissionRate" auto-resize></ECharts>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- Nexus-Sovereign Live Pulse Tab -->
        <el-tab-pane name="sovereign">
          <span slot="label">
            <i class="el-icon-cpu"></i> Nexus-Sovereign Live Pulse
            <el-badge is-dot class="pulse-badge" v-if="activeTab === 'sovereign'"></el-badge>
          </span>
          <el-card shadow="hover">
            <div slot="header">
              <strong>Real-time Security Telemetry</strong>
              <span style="float: right">
                <el-tag type="info" size="mini">Pulse Radius: 30s</el-tag>
              </span>
            </div>
            <el-table :data="pulseData" border stripe v-loading="loadingPulse">
              <el-table-column prop="username" label="User" width="150"></el-table-column>
              <el-table-column label="Status" width="120">
                <template slot-scope="scope">
                  <div class="status-container">
                    <span :class="['pulse-dot', scope.row.is_online ? 'online' : 'offline']"></span>
                    <el-tag :type="scope.row.is_online ? 'success' : 'info'" size="mini">
                      {{ scope.row.is_online ? 'ONLINE' : 'OFFLINE' }}
                    </el-tag>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="Sovereign" width="130">
                <template slot-scope="scope">
                  <el-tooltip :content="scope.row.sovereign_verified ? 'OS-Level Lockdown Active' : 'Native Client Not Detected'" placement="top">
                    <el-tag :type="scope.row.sovereign_verified ? 'success' : 'warning'" size="mini" effect="dark">
                      <i :class="scope.row.sovereign_verified ? 'el-icon-check' : 'el-icon-warning'"></i>
                      {{ scope.row.sovereign_verified ? 'VERIFIED' : 'WEB-ONLY' }}
                    </el-tag>
                  </el-tooltip>
                </template>
              </el-table-column>
              <el-table-column label="Hardware ID" width="180">
                <template slot-scope="scope">
                  <code class="fingerprint">{{ scope.row.sovereign_fingerprint || 'N/A' }}</code>
                </template>
              </el-table-column>
              <el-table-column label="Last Heartbeat" width="180">
                <template slot-scope="scope">
                  <span v-if="scope.row.last_heartbeat">
                    {{ formatTime(scope.row.last_heartbeat) }} ({{ formatTimeAgo(scope.row.last_heartbeat) }})
                  </span>
                  <span v-else style="color: #909399">No pulse detected</span>
                </template>
              </el-table-column>
              <el-table-column label="Violations" width="120">
                <template slot-scope="scope">
                  <el-badge :value="scope.row.fullscreen_exit_count || 0" :type="(scope.row.fullscreen_exit_count || 0) > 0 ? 'danger' : 'info'">
                    <el-button size="mini" icon="el-icon-warning-outline" circle @click="viewViolations(scope.row)"></el-button>
                  </el-badge>
                </template>
              </el-table-column>
              <el-table-column label="Remote Control" min-width="150">
                <template slot-scope="scope">
                  <el-button-group>
                    <el-button size="mini" type="danger" plain icon="el-icon-close" @click="kickUser(scope.row)">Kick</el-button>
                    <el-button size="mini" type="warning" plain icon="el-icon-refresh-left" @click="reallowUser(scope.row.user_id)">Re-allow</el-button>
                  </el-button-group>
                </template>
              </el-table-column>
            </el-table>
            <div style="margin-top: 15px; text-align: center;">
              <el-pagination
                @current-change="loadSovereignPulse"
                :current-page.sync="pulsePage"
                :page-size="pulseLimit"
                layout="total, prev, pager, next"
                :total="totalPulse">
              </el-pagination>
            </div>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </Panel>

    <!-- Announcement Dialog -->
    <el-dialog title="Broadcast Announcement" :visible.sync="showAnnouncementDialog" width="50%">
      <el-form>
        <el-form-item label="Announcement Title">
          <el-input v-model="announcement.title" placeholder="Enter title"></el-input>
        </el-form-item>
        <el-form-item label="Announcement Content">
          <el-input type="textarea" v-model="announcement.content" :rows="4"
            placeholder="Enter announcement content"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="showAnnouncementDialog = false">Cancel</el-button>
        <el-button type="primary" @click="broadcastAnnouncement">Broadcast</el-button>
      </span>
    </el-dialog>

    <!-- Time Extension Dialog -->
    <el-dialog title="Grant Time Extension" :visible.sync="showTimeExtensionDialog" width="50%">
      <el-tabs v-model="timeExtensionTab">
        <el-tab-pane label="Grant Extension" name="grant">
          <el-form :model="timeExtension" label-width="150px">
            <el-form-item label="Search User">
              <el-select v-model="timeExtension.user_id" filterable remote :remote-method="searchUsers"
                :loading="searchingUsers" placeholder="Search by username">
                <el-option v-for="user in userSearchResults" :key="user.id" :label="user.username" :value="user.id">
                  <span>{{ user.username }}</span>
                  <span style="color: #8492a6; font-size: 13px; margin-left: 10px">{{ user.real_name }}</span>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="Extra Time (minutes)">
              <el-input-number v-model="timeExtension.extra_minutes" :min="0" :max="180"></el-input-number>
            </el-form-item>
            <el-form-item label="Clear Penalty (minutes)">
              <el-input-number v-model="timeExtension.penalty_cleared_minutes" :min="0" :max="300"></el-input-number>
              <el-tooltip content="Removes penalty time from the user's total score (ACM mode only)" placement="top">
                <i class="el-icon-question" style="margin-left: 8px; color: #909399"></i>
              </el-tooltip>
            </el-form-item>
            <el-form-item label="Reason">
              <el-input type="textarea" v-model="timeExtension.reason" :rows="2"
                placeholder="Reason for the extension (e.g., technical issues)"></el-input>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="Active Extensions" name="list">
          <el-table :data="timeExtensions" border stripe v-loading="loadingExtensions">
            <el-table-column prop="username" label="User" width="150"></el-table-column>
            <el-table-column prop="extra_minutes" label="Extra Time" width="100">
              <template slot-scope="scope">
                +{{ scope.row.extra_minutes }} min
              </template>
            </el-table-column>
            <el-table-column prop="penalty_cleared_minutes" label="Penalty Cleared" width="120">
              <template slot-scope="scope">
                -{{ scope.row.penalty_cleared_minutes }} min
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="Reason"></el-table-column>
            <el-table-column prop="granted_by_username" label="Granted By" width="120"></el-table-column>
            <el-table-column label="Actions" width="100">
              <template slot-scope="scope">
                <el-button size="mini" type="danger" @click="deleteTimeExtension(scope.row.id)">
                  Remove
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <span slot="footer" v-if="timeExtensionTab === 'grant'">
        <el-button @click="showTimeExtensionDialog = false">Cancel</el-button>
        <el-button type="primary" @click="grantTimeExtension" :loading="submittingExtension">
          Grant Extension
        </el-button>
      </span>
    </el-dialog>

    <!-- Black Box Download Dialog -->
    <el-dialog title="Download Contest Black Box" :visible.sync="showBlackBoxDialog" width="40%">
      <div style="text-align: center; padding: 20px">
        <p>Download a comprehensive audit trail of this contest including:</p>
        <ul style="text-align: left; margin: 20px 40px">
          <li>All submissions with source code</li>
          <li>Participant details and violations</li>
          <li>Time extensions granted</li>
          <li>Announcements made</li>
          <li>Rankings and problem statistics</li>
        </ul>
        <el-divider></el-divider>
        <p>Select download format:</p>
        <el-button-group>
          <el-button type="primary" icon="el-icon-download" @click="downloadBlackBox('zip')"
            :loading="downloadingBlackBox">
            ZIP (with code)
          </el-button>
          <el-button type="info" icon="el-icon-document" @click="downloadBlackBox('json')"
            :loading="downloadingBlackBox">
            JSON
          </el-button>
          <el-button type="success" icon="el-icon-document" @click="downloadBlackBox('csv')"
            :loading="downloadingBlackBox">
            CSV
          </el-button>
        </el-button-group>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from '../../api.js'
import moment from 'moment'

export default {
  name: 'LiveContestMonitor',
  data() {
    return {
      contestId: null,
      contestTitle: '',
      contestData: null,
      activeTab: 'submissions',
      submissions: [],
      leaderboard: [],
      activityFeed: [],
      loadingSubmissions: false,
      loadingLeaderboard: false,
      activeParticipants: 0,
      totalSubmissions: 0,
      timeRemaining: '',
      contestProgress: 0,
      refreshInterval: null,
      showAnnouncementDialog: false,
      announcement: {
        title: '',
        content: ''
      },
      // Time Extension state
      showTimeExtensionDialog: false,
      timeExtensionTab: 'grant',
      timeExtension: {
        user_id: null,
        extra_minutes: 0,
        penalty_cleared_minutes: 0,
        reason: ''
      },
      timeExtensions: [],
      loadingExtensions: false,
      submittingExtension: false,
      searchingUsers: false,
      userSearchResults: [],
      // Black Box state
      showBlackBoxDialog: false,
      downloadingBlackBox: false,
      heatmapOptions: {
        tooltip: {
          position: 'top'
        },
        grid: {
          height: '70%',
          top: '10%'
        },
        xAxis: {
          type: 'category',
          data: [],
          splitArea: {
            show: true
          }
        },
        yAxis: {
          type: 'category',
          data: ['Accepted', 'Others'],
          splitArea: {
            show: true
          }
        },
        visualMap: {
          min: 0,
          max: 10,
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: '5%'
        },
        series: [{
          name: 'Submissions',
          type: 'heatmap',
          data: [],
          label: {
            normal: {
              show: true
            }
          },
          itemStyle: {
            emphasis: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }]
      },
      submissionRateOptions: {
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: []
        },
        yAxis: {
          type: 'value'
        },
        series: [{
          name: 'Submissions/min',
          type: 'line',
          smooth: true,
          areaStyle: {},
          data: []
        }]
      },
      // Sovereign Pulse state
      pulseData: [],
      loadingPulse: false,
      pulsePage: 1,
      pulseLimit: 20,
      totalPulse: 0
    }
  },
  watch: {
    showTimeExtensionDialog(val) {
      if (val) {
        this.loadTimeExtensions()
      }
    }
  },
  mounted() {
    this.contestId = this.$route.params.contestId
    if (this.contestId) {
      this.loadContestData()
      this.startAutoRefresh()
    } else {
      this.$message.error('No contest ID provided')
      this.$router.push({ name: 'contest-analysis' })
    }
  },
  beforeDestroy() {
    this.stopAutoRefresh()
  },
  methods: {
    loadContestData() {
      // Load contest basic info
      api.getContest(this.contestId).then(res => {
        this.contestData = res.data.data
        this.contestTitle = this.contestData.title
        this.updateTimeRemaining()
      })

      this.loadSubmissions()
      this.loadLeaderboard()
      this.loadActivityFeed()
      this.loadSovereignPulse()
    },
    loadSovereignPulse() {
      // Only show loading on initial load or if explicitly on the tab
      if (this.activeTab !== 'sovereign' && this.pulseData.length > 0) return
      this.loadingPulse = this.pulseData.length === 0
      api.getSovereignPulse(this.contestId, (this.pulsePage - 1) * this.pulseLimit, this.pulseLimit).then(res => {
        this.pulseData = res.data.data.results
        this.totalPulse = res.data.data.total
        this.loadingPulse = false
      }).catch(() => {
        this.loadingPulse = false
      })
    },
    viewViolations(user) {
      this.$alert('Violation details logic would go here, fetching from backend logs...', `Violations: ${user.username}`)
    },
    kickUser(user) {
      this.$confirm(`Forcibly end ${user.username}'s contest attempt?`, 'Warning', {
        type: 'warning'
      }).then(() => {
        this.$message.info('Kick initiated (not yet implemented on backend)')
      })
    },
    loadSubmissions() {
      this.loadingSubmissions = true
      // Fetch submissions for this contest
      api.getSubmissionList(0, 50, {
        contest_id: this.contestId,
        myself: false
      }).then(res => {
        this.submissions = res.data.data.results
        this.totalSubmissions = res.data.data.total
        this.calculateActiveParticipants()
        this.computeChartData()
        this.loadingSubmissions = false
      }).catch(() => {
        this.loadingSubmissions = false
      })
    },
    loadLeaderboard() {
      this.loadingLeaderboard = true
      api.getContestDetail(this.contestId).then(res => {
        this.leaderboard = res.data.data.leaderboard
        if (this.leaderboard && this.leaderboard.length > 0) {
          this.currentLeader = this.leaderboard[0].username
        }
        this.loadingLeaderboard = false
      }).catch(() => {
        this.loadingLeaderboard = false
      })
    },
    loadActivityFeed() {
      // Build activity feed from recent submissions
      this.activityFeed = []
      const recentAC = this.submissions.filter(s => s.result === 'Accepted').slice(0, 10)
      recentAC.forEach(sub => {
        this.activityFeed.push({
          id: sub.id,
          time: this.formatTime(sub.create_time),
          type: 'success',
          icon: '✓',
          message: `${sub.username} solved problem ${sub.problem_display_id}`
        })
      })
    },
    calculateActiveParticipants() {
      const tenMinutesAgo = moment().subtract(10, 'minutes')
      const activeUsers = new Set()

      this.submissions.forEach(sub => {
        if (moment(sub.create_time).isAfter(tenMinutesAgo)) {
          activeUsers.add(sub.username)
        }
      })

      this.activeParticipants = activeUsers.size
      this.computeActivityFeed()
    },
    computeChartData() {
      if (!this.submissions.length) return

      // Heatmap Data
      const problemStats = {}
      const problems = []
      this.submissions.forEach(sub => {
        if (!problemStats[sub.problem]) {
          problemStats[sub.problem] = { AC: 0, Total: 0 }
          problems.push(sub.problem)
        }
        problemStats[sub.problem].Total++
        if (sub.result === 'Accepted' || sub.result === 0) {
          problemStats[sub.problem].AC++
        }
      })

      const heatmapData = []
      problems.forEach((p, idx) => {
        heatmapData.push([idx, 0, problemStats[p].AC])
        heatmapData.push([idx, 1, problemStats[p].Total - problemStats[p].AC])
      })

      this.heatmapOptions.xAxis.data = problems
      this.heatmapOptions.series[0].data = heatmapData

      // Submission Rate Data (last 30 mins)
      const now = moment()
      const rateData = []
      const timeline = []
      for (let i = 29; i >= 0; i--) {
        const time = now.clone().subtract(i, 'minutes').format('HH:mm')
        timeline.push(time)
        const count = this.submissions.filter(sub =>
          moment(sub.create_time).format('HH:mm') === time
        ).length
        rateData.push(count)
      }

      this.submissionRateOptions.xAxis.data = timeline
      this.submissionRateOptions.series[0].data = rateData
    },
    computeActivityFeed() {
      const activities = []
      const firstBloods = {}

      // Sort submissions by time (earliest first)
      const sortedSubs = [...this.submissions].sort((a, b) => moment(a.create_time).diff(moment(b.create_time)))

      sortedSubs.forEach(sub => {
        if (sub.result === 'Accepted' || sub.result === 0) {
          if (!firstBloods[sub.problem_id]) {
            firstBloods[sub.problem_id] = true
            activities.unshift({
              id: sub.id,
              type: 'danger',
              icon: 'FB',
              message: `First Blood! ${sub.username} solved ${sub.problem}`,
              time: this.formatTime(sub.create_time)
            })
          } else {
            activities.unshift({
              id: sub.id,
              type: 'success',
              icon: 'AC',
              message: `${sub.username} solved ${sub.problem}`,
              time: this.formatTime(sub.create_time)
            })
          }
        }
      })

      this.activityFeed = activities.slice(0, 50)
    },
    updateTimeRemaining() {
      if (!this.contestData) return

      const now = moment()
      const endTime = moment(this.contestData.end_time)
      const startTime = moment(this.contestData.start_time)
      const duration = endTime.diff(startTime)
      const elapsed = now.diff(startTime)

      if (now.isAfter(endTime)) {
        this.timeRemaining = 'Contest Ended'
        this.contestProgress = 100
        this.stopAutoRefresh()
      } else {
        const remaining = endTime.diff(now)
        const hours = Math.floor(remaining / 3600000)
        const minutes = Math.floor((remaining % 3600000) / 60000)
        this.timeRemaining = `${hours}h ${minutes}m`
        this.contestProgress = Math.round((elapsed / duration) * 100)
      }
    },
    startAutoRefresh() {
      this.refreshInterval = setInterval(() => {
        this.loadSubmissions()
        this.updateTimeRemaining()
        if (this.activeTab === 'sovereign' || this.activeTab === 'leaderboard') {
          this.loadSovereignPulse()
        }
      }, 5000) // Refresh every 5 seconds
    },
    stopAutoRefresh() {
      if (this.refreshInterval) {
        clearInterval(this.refreshInterval)
      }
    },
    formatTimeAgo(time) {
      return moment(time).fromNow()
    },
    formatTime(time) {
      return moment(time).format('HH:mm:ss')
    },
    getResultTagType(result) {
      const typeMap = {
        'Accepted': 'success',
        'Wrong Answer': 'danger',
        'Time Limit Exceeded': 'warning',
        'Memory Limit Exceeded': 'warning',
        'Runtime Error': 'danger',
        'Compile Error': 'info',
        'Pending': 'info',
        'Judging': 'primary'
      }
      return typeMap[result] || 'info'
    },
    rejudgeSubmission(submissionId) {
      this.$confirm('Rejudge this submission?', 'Confirm', {
        type: 'warning'
      }).then(() => {
        api.rejudgeSubmission(submissionId).then(() => {
          this.$message.success('Rejudge request sent')
          setTimeout(() => this.loadSubmissions(), 1000)
        }).catch(() => {
          this.$message.error('Rejudge failed')
        })
      })
    },
    removeUserFromContest(userId) {
      this.$confirm('Remove this user from the contest? This will clear their attempts and rank.', 'Warning', {
        type: 'warning'
      }).then(() => {
        api.removeContestUser({
          contest_id: this.contestId,
          user_id: userId
        }).then(() => {
          this.$message.success('User removed from contest')
          this.loadLeaderboard()
          this.loadSubmissions()
        }).catch(() => {
          this.$message.error('Failed to remove user')
        })
      })
    },
    reallowUser(userId) {
      this.$confirm('Unflag and re-open this user\'s contest attempt?', 'Confirm', {
        type: 'info'
      }).then(() => {
        api.reallowContestUser({
          contest_id: this.contestId,
          user_id: userId
        }).then(() => {
          this.$message.success('User attempt re-opened')
          this.loadLeaderboard()
          this.loadSubmissions()
        }).catch(() => {
          this.$message.error('Failed to re-allow user')
        })
      })
    },
    viewLeaderboard() {
      this.activeTab = 'leaderboard'
      this.loadLeaderboard()
    },
    broadcastAnnouncement() {
      if (!this.announcement.title || !this.announcement.content) {
        this.$message.error('Please fill in both title and content')
        return
      }
      api.createContestAnnouncement({
        contest_id: this.contestId,
        title: this.announcement.title,
        content: this.announcement.content,
        visible: true
      }).then(() => {
        this.$message.success('Announcement broadcasted!')
        this.showAnnouncementDialog = false
        this.announcement = { title: '', content: '' }
        this.loadActivityFeed()
      }).catch(() => {
        this.$message.error('Failed to broadcast announcement')
      })
    },
    endContestEarly() {
      this.$confirm('End this contest early? This action cannot be undone.', 'Warning', {
        type: 'warning',
        confirmButtonText: 'End Contest',
        cancelButtonText: 'Cancel'
      }).then(() => {
        const now = new Date().toISOString()
        api.editContest({
          id: this.contestId,
          end_time: now,
          title: this.contestData.title,
          start_time: this.contestData.start_time,
          contest_type: this.contestData.contest_type,
          rule_type: this.contestData.rule_type,
          description: this.contestData.description,
          visible: this.contestData.visible,
          real_time_rank: this.contestData.real_time_rank,
          allowed_ip_ranges: this.contestData.allowed_ip_ranges || []
        }).then(() => {
          this.$message.success('Contest ended')
          this.loadContestData()
        }).catch(() => {
          this.$message.error('Failed to end contest')
        })
      })
    },
    // Time Extension Methods
    loadTimeExtensions() {
      this.loadingExtensions = true
      api.getTimeExtensions(this.contestId).then(res => {
        this.timeExtensions = res.data.data
        this.loadingExtensions = false
      }).catch(() => {
        this.loadingExtensions = false
      })
    },
    searchUsers(query) {
      if (query.length < 2) {
        this.userSearchResults = []
        return
      }
      this.searchingUsers = true
      api.getUserList(0, 20, query).then(res => {
        this.userSearchResults = res.data.data.results
        this.searchingUsers = false
      }).catch(() => {
        this.searchingUsers = false
      })
    },
    grantTimeExtension() {
      if (!this.timeExtension.user_id) {
        this.$message.warning('Please select a user')
        return
      }
      if (this.timeExtension.extra_minutes === 0 && this.timeExtension.penalty_cleared_minutes === 0) {
        this.$message.warning('Please specify extra time or penalty to clear')
        return
      }
      this.submittingExtension = true
      api.grantTimeExtension({
        contest_id: this.contestId,
        user_id: this.timeExtension.user_id,
        extra_minutes: this.timeExtension.extra_minutes,
        penalty_cleared_minutes: this.timeExtension.penalty_cleared_minutes,
        reason: this.timeExtension.reason || 'Admin granted extension'
      }).then(res => {
        this.$message.success(`Extension granted for ${res.data.data.user}`)
        this.submittingExtension = false
        this.timeExtension = {
          user_id: null,
          extra_minutes: 0,
          penalty_cleared_minutes: 0,
          reason: ''
        }
        this.loadTimeExtensions()
        this.timeExtensionTab = 'list'
      }).catch(() => {
        this.submittingExtension = false
      })
    },
    deleteTimeExtension(extensionId) {
      this.$confirm('Remove this time extension?', 'Confirm', {
        type: 'warning'
      }).then(() => {
        api.deleteTimeExtension(this.contestId, extensionId).then(() => {
          this.$message.success('Extension removed')
          this.loadTimeExtensions()
        })
      })
    },
    // Black Box Methods
    downloadBlackBox(format) {
      this.downloadingBlackBox = true
      api.downloadBlackBox(this.contestId, format).then(response => {
        const blob = new Blob([response.data])
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url

        // Set filename based on format
        const ext = format === 'zip' || format === 'csv' ? 'zip' : 'json'
        link.setAttribute('download', `contest_${this.contestId}_blackbox.${ext}`)

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.downloadingBlackBox = false
        this.showBlackBoxDialog = false
        this.$message.success('Black box downloaded successfully')
      }).catch(() => {
        this.downloadingBlackBox = false
        this.$message.error('Failed to download black box')
      })
    }
  }
}
</script>

<style scoped>
.stat-card {
  text-align: center;
  padding: 10px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 10px 0;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}

.pulse-badge {
  margin-bottom: 12px;
}

.status-container {
  display: flex;
  align-items: center;
}

.pulse-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 8px;
  position: relative;
}

.pulse-dot.online {
  background-color: #67C23A;
  box-shadow: 0 0 0 rgba(103, 194, 58, 0.4);
  animation: pulse 2s infinite;
}

.pulse-dot.offline {
  background-color: #909399;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(103, 194, 58, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(103, 194, 58, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(103, 194, 58, 0);
  }
}

.fingerprint {
  font-family: 'Courier New', Courier, monospace;
  background: #f4f4f5;
  padding: 2px 4px;
  border-radius: 4px;
  font-size: 12px;
}

.fingerprint:hover {
  background: #e9e9eb;
}
</style>
