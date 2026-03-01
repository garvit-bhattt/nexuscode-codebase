<template>
  <div class="overview-stats">
    <el-row :gutter="20">
      <el-col :span="6">
        <div class="stat-card">
          <i class="el-icon-fa-check-circle stat-icon success"></i>
          <div class="stat-content">
            <div class="stat-value">{{ overview.problems_solved }} / {{ overview.total_problems }}</div>
            <div class="stat-label">Problems Solved</div>
            <el-progress :percentage="solvedPercentage" :show-text="false" color="#67C23A"></el-progress>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <i class="el-icon-fa-trophy stat-icon primary"></i>
          <div class="stat-content">
            <div class="stat-value">{{ overview.contest_participation }}</div>
            <div class="stat-label">Contests Joined</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <i class="el-icon-fa-percent stat-icon warning"></i>
          <div class="stat-content">
            <div class="stat-value">{{ overview.acceptance_rate }}%</div>
            <div class="stat-label">Acceptance Rate</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <i class="el-icon-fa-users stat-icon info"></i>
          <div class="stat-content">
            <div class="stat-value">Top {{ overview.rank_percentile }}%</div>
            <div class="stat-label">Rank #{{ overview.global_rank }} of {{ overview.total_users }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card shadow="never">
          <div slot="header">vs. Class Average</div>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="comparison">
                <div>Problems Solved</div>
                <div><strong>{{ overview.problems_solved }}</strong> vs <span class="avg">{{ comparative.class_average.problems_solved }}</span></div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="comparison">
                <div>Acceptance Rate</div>
                <div><strong>{{ overview.acceptance_rate }}%</strong> vs <span class="avg">{{ comparative.class_average.acceptance_rate }}%</span></div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="comparison">
                <div>Contest Participation</div>
                <div><strong>{{ overview.contest_participation }}</strong> vs <span class="avg">{{ comparative.class_average.contest_participation }}</span></div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  name: 'OverviewStats',
  props: {
    overview: { type: Object, required: true },
    comparative: { type: Object, required: true }
  },
  computed: {
    solvedPercentage() {
      return parseFloat((this.overview.problems_solved / this.overview.total_problems * 100).toFixed(1))
    }
  }
}
</script>

<style scoped lang="less">
.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;

  .stat-icon {
    font-size: 42px;
    margin-right: 16px;

    &.success { color: #67C23A; }
    &.primary { color: #409EFF; }
    &.warning { color: #E6A23C; }
    &.info { color: #909399; }
  }

  .stat-content {
    flex: 1;

    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #303133;
      margin-noidtom: 4px;
    }

    .stat-label {
      font-size: 13px;
      color: #606266;
    }
  }
}

.comparison {
  text-align: center;

  div:first-child {
    font-size: 13px;
    color: #909399;
    margin-noidtom: 8px;
  }

  div:last-child {
    font-size: 16px;

    strong {
      color: #409EFF;
    }

    .avg {
      color: #909399;
    }
  }
}
</style>
