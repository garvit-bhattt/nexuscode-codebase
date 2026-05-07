<template>
  <div class="activity-timeline">
    <el-timeline v-if="timeline && timeline.length > 0">
      <el-timeline-item
        v-for="activity in timeline"
        :key="activity.id"
        :timestamp="formatDate(activity.created_at)"
        :type="getActivityColor(activity.activity_type)"
        :icon="getActivityIcon(activity.activity_type)"
        placement="top"
      >
        <el-card shadow="hover">
          <h4>
            {{ getActivityTitle(activity.activity_type) }}
            <el-tag :type="getActivityColor(activity.activity_type)" size="mini" style="margin-left: 8px">
              {{ activity.activity_type.replace('_', ' ') }}
            </el-tag>
          </h4>
          <p style="margin: 8px 0; color: #606266">{{ activity.description }}</p>

          <!-- Metadata display -->
          <div v-if="activity.metadata" class="metadata">
            <el-tag
              v-for="(value, key) in activity.metadata"
              :key="key"
              size="mini"
              type="info"
              style="margin-right: 8px"
            >
              {{ key }}: {{ value }}
            </el-tag>
          </div>
        </el-card>
      </el-timeline-item>
    </el-timeline>

    <!-- Empty State -->
    <el-card v-else>
      <div style="text-align: center; padding: 60px 0">
        <i class="el-icon-time" style="font-size: 64px; color: #DCDFE6"></i>
        <h3 style="margin-top: 20px; color: #909399">No timeline events yet</h3>
        <p style="color: #C0C4CC">Activities will appear here as the student progresses</p>
      </div>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'ActivityTimeline',
  props: {
    timeline: {
      type: Array,
      required: true,
      default: () => []
    }
  },
  methods: {
    getActivityIcon(type) {
      const iconMap = {
        'first_submission': 'el-icon-star-on',
        'problem_solved': 'el-icon-check',
        'contest_joined': 'el-icon-trophy',
        'contest_won': 'el-icon-medal',
        'top_3_finish': 'el-icon-medal-1',
        'milestone_10': 'el-icon-trophy',
        'milestone_50': 'el-icon-trophy',
        'milestone_100': 'el-icon-trophy',
        'streak_started': 'el-icon-sunrise',
        'streak_milestone': 'el-icon-sunrise-1',
        'new_language': 'el-icon-document',
        'perfect_score': 'el-icon-star-on',
        'hard_problem': 'el-icon-price-tag',
        'speed_solve': 'el-icon-lightning',
        'comeback': 'el-icon-refresh',
        'long_inactivity': 'el-icon-time',
        'achievement': 'el-icon-medal'
      }
      return iconMap[type] || 'el-icon-info'
    },

    getActivityColor(type) {
      const colorMap = {
        'first_submission': 'primary',
        'problem_solved': 'success',
        'contest_joined': 'info',
        'contest_won': 'warning',
        'top_3_finish': 'warning',
        'milestone_10': 'success',
        'milestone_50': 'success',
        'milestone_100': 'success',
        'hard_problem': 'danger',
        'speed_solve': 'warning',
        'perfect_score': 'warning'
      }
      return colorMap[type] || 'info'
    },

    getActivityTitle(type) {
      const titleMap = {
        'first_submission': 'First Submission Ever!',
        'problem_solved': 'Problem Solved',
        'contest_joined': 'Joined Contest',
        'contest_won': '🏆 Contest Winner!',
        'top_3_finish': '🥉 Top 3 Finish',
        'milestone_10': '🎯 10 Problems Milestone',
        'milestone_50': '🎯 50 Problems Milestone',
        'milestone_100': '🏆 100 Problems Milestone',
        'streak_started': 'Streak Started',
        'streak_milestone': 'Streak Milestone',
        'new_language': 'New Language',
        'perfect_score': '💯 Perfect Score',
        'hard_problem': '🔥 Hard Problem Conquered',
        'speed_solve': '⚡ Speed Solve',
        'comeback': 'Made a Comeback',
        'long_inactivity': 'Returned After Break',
        'achievement': 'Achievement Unlocked'
      }
      return titleMap[type] || type.replace('_', ' ').toUpperCase()
    },

    formatDate(dateStr) {
      const date = new Date(dateStr)
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }
}
</script>

<style scoped lang="less">
.activity-timeline {
  .metadata {
    margin-top: 12px;
    padding-top: 12px;
    border-top: var(--nexus-border-width) solid #EBEEF5;
  }

  .el-timeline-item {
    padding-bottom: 20px;
  }

  h4 {
    margin: 0 0 8px 0;
    color: #303133;
    font-size: 16px;
  }

  p {
    margin: 0;
    font-size: 14px;
  }
}
</style>
