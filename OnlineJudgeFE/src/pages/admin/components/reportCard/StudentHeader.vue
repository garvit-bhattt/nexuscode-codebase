<template>
  <el-card class="student-header-card" shadow="hover">
    <el-row :gutter="20" align="middle">
      <el-col :span="4">
        <img :src="student.avatar" class="student-avatar" />
      </el-col>
      <el-col :span="14">
        <h2><i class="el-icon-fa-user"></i> {{ student.real_name }}</h2>
        <p class="username">@{{ student.username }}</p>
        <div class="student-meta">
          <span><i class="el-icon-fa-calendar"></i> Joined {{ formatDate(student.joined_date) }}</span>
          <span><i class="el-icon-fa-clock-o"></i> Active {{ student.active_days }} days</span>
          <span v-if="student.current_streak > 0"><i class="el-icon-fa-fire"></i> {{ student.current_streak }} day streak</span>
        </div>
      </el-col>
      <el-col :span="6" class="stats-quick">
        <!-- Export PDF Button -->
        <el-button
          type="success"
          size="medium"
          icon="el-icon-download"
          @click="exportPDF"
          :loading="exporting"
          style="width: 100%; margin-bottom: 16px"
        >
          Export PDF
        </el-button>

        <el-row :gutter="12">
          <el-col :span="12">
            <div class="stat-item">
              <div class="stat-value">{{ overview.problems_solved }}</div>
              <div class="stat-label">Problems Solved</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="stat-item">
              <div class="stat-value">{{ overview.acceptance_rate }}%</div>
              <div class="stat-label">Acceptance Rate</div>
            </div>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
  </el-card>
</template>

<script>
import api from '@admin/api'

export default {
  name: 'StudentHeader',
  props: {
    student: { type: Object, required: true },
    overview: { type: Object, required: true }
  },
  data() {
    return {
      exporting: false
    }
  },
  methods: {
    formatDate(date) {
      return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    },

    async exportPDF() {
      this.exporting = true
      try {
        const url = `/api/admin/report_card/${this.student.username}/export/`

        // Create a temporary link to download the PDF
        const link = document.createElement('a')
        link.href = url
        link.download = `report-card-${this.student.username}.pdf`
        link.target = '_blank'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        this.$success('PDF export started! Check your downloads.')
      } catch (error) {
        this.$error('Failed to export PDF')
        console.error(error)
      } finally {
        this.exporting = false
      }
    }
  }
}
</script>

<style scoped lang="less">
.student-header-card {
  margin-bottom: 20px;
}

.student-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  border: var(--nexus-border-width) solid #409EFF;
}

h2 {
  margin: 0 0 8px 0;
  font-size: 28px;
  color: #303133;

  i {
    margin-right: 8px;
    color: #409EFF;
  }
}

.username {
  font-size: 16px;
  color: #909399;
  margin: 0 0 12px 0;
}

.student-meta {
  display: flex;
  gap: 24px;
  font-size: 14px;
  color: #606266;

  i {
    margin-right: 6px;
    color: #909399;
  }
}

.stats-quick {
  .stat-item {
    text-align: center;

    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #409EFF;
    }

    .stat-label {
      font-size: 11px;
      color: #909399;
      margin-top: 4px;
    }
  }
}
</style>
