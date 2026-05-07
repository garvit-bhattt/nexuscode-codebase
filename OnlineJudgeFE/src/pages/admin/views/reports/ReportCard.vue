<template>
  <div class="report-card-container">
    <!-- Search Section -->
    <el-card class="search-card" shadow="never">
      <div class="search-header">
        <h2><i class="el-icon-fa-graduation-cap"></i> Student Report Card</h2>
        <p class="subtitle">Comprehensive performance analytics and insights</p>
      </div>

      <el-row :gutter="20">
        <el-col :span="16">
          <el-autocomplete
            v-model="searchQuery"
            :fetch-suggestions="searchStudents"
            placeholder="Enter student name or username..."
            style="width: 100%"
            size="large"
            :trigger-on-focus="false"
            @select="selectStudent"
            clearable
          >
            <template slot-scope="{ item }">
              <div class="search-result-item">
                <img :src="item.avatar" class="search-avatar" />
                <div class="search-info">
                  <div class="search-name">{{ item.real_name }}</div>
                  <div class="search-username">@{{ item.username }}</div>
                </div>
                <div class="search-stats">
                  <el-tag size="mini" type="success">{{ item.problems_solved }} solved</el-tag>
                </div>
              </div>
            </template>
          </el-autocomplete>
        </el-col>
        <el-col :span="8">
          <el-button
            type="primary"
            size="large"
            icon="el-icon-search"
            @click="loadReportCard"
            :loading="loading"
            style="width: 100%"
          >
            Search
          </el-button>
        </el-col>
      </el-row>

      <!-- Recently Viewed -->
      <div v-if="recentlyViewed.length > 0" class="recently-viewed">
        <span class="label">Recently Viewed:</span>
        <el-tag
          v-for="username in recentlyViewed"
          :key="username"
          size="small"
          @click="loadStudentByUsername(username)"
          style="cursor: pointer; margin-left: 8px"
        >
          {{ username }}
        </el-tag>
      </div>
    </el-card>

    <!-- Loading State -->
    <div v-if="loading && !reportData" class="loading-container">
      <el-card>
        <div style="text-align: center; padding: 60px 0">
          <i class="el-icon-loading" style="font-size: 48px; color: #409EFF"></i>
          <p style="margin-top: 20px; color: #606266">Loading report card...</p>
        </div>
      </el-card>
    </div>

    <!-- Report Card Content -->
    <div v-if="reportData && !loading" class="report-content">
      <!-- Student Header -->
      <student-header :student="reportData.student" :overview="reportData.overview" />

      <!-- Main Content - Tabbed Interface -->
      <el-card class="tabs-card">
        <el-tabs v-model="activeTab" type="border-card">
          <!-- Overview Tab -->
          <el-tab-pane label="Overview" name="overview">
            <overview-stats
              :overview="reportData.overview"
              :comparative="reportData.comparative"
            />
          </el-tab-pane>

          <!-- Contests Tab -->
          <el-tab-pane label="Contests" name="contests">
            <contest-performance :data="reportData.contest_performance" />
          </el-tab-pane>

          <!-- Problems Tab -->
          <el-tab-pane label="Problems" name="problems">
            <problem-analytics :data="reportData.problem_analytics" />
          </el-tab-pane>

          <!-- Timeline Tab -->
          <el-tab-pane label="Timeline" name="timeline">
            <activity-timeline :timeline="reportData.timeline" />
          </el-tab-pane>

          <!-- Activity Tab -->
          <el-tab-pane label="Activity Patterns" name="activity">
            <submission-heatmap :data="reportData.time_analytics" />
          </el-tab-pane>
        </el-tabs>
      </el-card>

      <!-- Health Alerts Sidebar (if any) -->
      <health-alerts
        v-if="reportData.health_alerts && reportData.health_alerts.length > 0"
        :alerts="reportData.health_alerts"
        @acknowledge="acknowledgeAlert"
      />
    </div>

    <!-- Empty State -->
    <el-card v-if="!reportData && !loading" class="empty-state">
      <div style="text-align: center; padding: 60px 0">
        <i class="el-icon-fa-search" style="font-size: 64px; color: #DCDFE6"></i>
        <h3 style="margin-top: 20px; color: #909399">Search for a student to view their report card</h3>
        <p style="color: #C0C4CC">Enter a name or username in the search box above</p>
      </div>
    </el-card>
  </div>
</template>

<script>
import { reportCardAPI } from '@admin/api'
import StudentHeader from '@admin/components/reportCard/StudentHeader'
import OverviewStats from '@admin/components/reportCard/OverviewStats'
import ContestPerformance from '@admin/components/reportCard/ContestPerformance'
import ProblemAnalytics from '@admin/components/reportCard/ProblemAnalytics'
import ActivityTimeline from '@admin/components/reportCard/ActivityTimeline'
import SubmissionHeatmap from '@admin/components/reportCard/SubmissionHeatmap'
import HealthAlerts from '@admin/components/reportCard/HealthAlerts'

const RECENT_VIEWED_KEY = 'report_card_recent_viewed'
const MAX_RECENT = 5

export default {
  name: 'StudentReportCard',
  components: {
    StudentHeader,
    OverviewStats,
    ContestPerformance,
    ProblemAnalytics,
    ActivityTimeline,
    SubmissionHeatmap,
    HealthAlerts
  },
  data() {
    return {
      searchQuery: '',
      selectedUsername: '',
      reportData: null,
      loading: false,
      activeTab: 'overview',
      recentlyViewed: []
    }
  },
  mounted() {
    this.loadRecentlyViewed()

    // Check if username passed via route params
    if (this.$route.params.username) {
      this.loadStudentByUsername(this.$route.params.username)
    }
  },
  methods: {
    searchStudents(queryString, cb) {
      if (!queryString || queryString.length < 2) {
        cb([])
        return
      }

      reportCardAPI.searchStudents(queryString).then(resp => {
        const results = resp.data.data.map(student => ({
          value: student.username,
          ...student
        }))
        cb(results)
      }).catch(() => {
        cb([])
      })
    },

    selectStudent(item) {
      this.selectedUsername = item.username
      this.searchQuery = item.username
      this.loadReportCard()
    },

    loadReportCard() {
      if (!this.searchQuery) {
        this.$error('Please enter a student username')
        return
      }

      this.loadStudentByUsername(this.searchQuery)
    },

    loadStudentByUsername(username) {
      this.loading = true
      this.selectedUsername = username
      this.searchQuery = username

      reportCardAPI.getReportCard(username).then(resp => {
        this.reportData = resp.data.data
        this.loading = false
        this.activeTab = 'overview'

        // Add to recently viewed
        this.addToRecentlyViewed(username)

        // Update route
        if (this.$route.params.username !== username) {
          this.$router.push({ name: 'student-report-card', params: { username } })
        }
      }).catch(err => {
        this.loading = false
        this.$error(err.data.data || 'Failed to load report card')
      })
    },

    acknowledgeAlert(alertId) {
      reportCardAPI.acknowledgeAlert(alertId).then(() => {
        this.$success('Alert acknowledged')
        // Remove from alerts list
        this.reportData.health_alerts = this.reportData.health_alerts.filter(a => a.id !== alertId)
      }).catch(() => {
        this.$error('Failed to acknowledge alert')
      })
    },

    loadRecentlyViewed() {
      const stored = localStorage.getItem(RECENT_VIEWED_KEY)
      if (stored) {
        try {
          this.recentlyViewed = JSON.parse(stored)
        } catch (e) {
          this.recentlyViewed = []
        }
      }
    },

    addToRecentlyViewed(username) {
      // Remove if already exists
      this.recentlyViewed = this.recentlyViewed.filter(u => u !== username)

      // Add to front
      this.recentlyViewed.unshift(username)

      // Keep only MAX_RECENT
      this.recentlyViewed = this.recentlyViewed.slice(0, MAX_RECENT)

      // Save to localStorage
      localStorage.setItem(RECENT_VIEWED_KEY, JSON.stringify(this.recentlyViewed))
    }
  },
  watch: {
    activeTab(newTab) {
      // Trigger chart re-rendering when switching tabs
      // ECharts needs visible DOM to calculate dimensions
      this.$nextTick(() => {
        // Dispatch resize event to trigger chart resize
        window.dispatchEvent(new Event('resize'))
      })
    }
  }
}
</script>

<style scoped lang="less">
.report-card-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-header {
  margin-bottom: 20px;

  h2 {
    margin: 0 0 8px 0;
    font-size: 24px;
    color: #303133;

    i {
      margin-right: 8px;
      color: #409EFF;
    }
  }

  .subtitle {
    margin: 0;
    color: #909399;
    font-size: 14px;
  }
}

.search-result-item {
  display: flex;
  align-items: center;
  padding: 8px 0;

  .search-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    margin-right: 12px;
  }

  .search-info {
    flex: 1;

    .search-name {
      font-weight: 600;
      color: #303133;
    }

    .search-username {
      font-size: 12px;
      color: #909399;
    }
  }

  .search-stats {
    margin-left: auto;
  }
}

.recently-viewed {
  margin-top: 16px;
  padding-top: 16px;
  border-top: var(--nexus-border-width) solid #EBEEF5;

  .label {
    color: #606266;
    font-size: 14px;
    font-weight: 500;
  }
}

.loading-container {
  margin-top: 20px;
}

.report-content {
  margin-top: 20px;
}

.tabs-card {
  margin-top: 20px;
}

.empty-state {
  margin-top: 40px;
}
</style>
