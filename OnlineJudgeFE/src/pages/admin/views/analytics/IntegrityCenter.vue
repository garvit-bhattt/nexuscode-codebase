<template>
  <div class="integrity-center">
    <Panel title="Integrity Center">
      <div slot="header">
        <el-row type="flex" justify="space-between" align="middle">
          <span class="panel-title">Integrity Center (Beta)</span>
          <el-button type="primary" size="small" icon="el-icon-refresh" @click="refreshDashboard" :loading="loading">Refresh</el-button>
        </el-row>
      </div>

      <div class="dashboard-body">
        <!-- Section 1: Anomaly Detection / Speed Trap -->
        <el-card class="box-card anomaly-card">
          <div slot="header" class="clearfix">
            <span><i class="el-icon-warning-outline"></i> Suspicious Activity (Speed Trap)</span>
            <el-tooltip content="Users with >3 'Hard' problem submissions in the last 24 hours." placement="top">
               <i class="el-icon-info info-icon"></i>
            </el-tooltip>
          </div>

          <el-table :data="flaggedUsers" style="width: 100%" v-loading="loading" empty-text="No suspicious activity detected">
            <el-table-column prop="username" label="User">
              <template slot-scope="scope">
                <span class="user-link" @click="$router.push({name: 'user-details', params: {id: scope.row.user_id}})">{{ scope.row.username }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="Flag Reason"></el-table-column>
            <el-table-column prop="severity" label="Severity" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.severity === 'High' ? 'danger' : 'warning'" size="small">{{ scope.row.severity }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="Action" width="120">
               <template slot-scope="scope">
                 <el-button size="mini" type="text" @click="investigateUser(scope.row)">Investigate</el-button>
               </template>
            </el-table-column>
          </el-table>
        </el-card>

        <!-- Section 2: Similarity Check -->
        <el-card class="box-card similarity-card">
          <div slot="header" class="clearfix">
            <span><i class="el-icon-document-copy"></i> Code Similarity Check</span>
          </div>

          <el-form :inline="true" class="similarity-form">
            <el-form-item label="Submission 1 ID">
              <el-input v-model="submissionId1" placeholder="e.g 1024"></el-input>
            </el-form-item>
             <el-form-item label="Submission 2 ID">
              <el-input v-model="submissionId2" placeholder="e.g 1025"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="checkSimilarity" :loading="checkingSimilarity">Compare</el-button>
            </el-form-item>
          </el-form>

          <div v-if="comparisonResult" class="comparison-result">
            <el-alert
              :title="'Similarity Score: ' + comparisonResult.similarity_score + '%'"
              :type="comparisonResult.similarity_score > 80 ? 'error' : 'info'"
              show-icon :closable="false">
            </el-alert>

            <div class="diff-viewer">
               <div v-for="(line, index) in comparisonResult.diff_lines" :key="index" class="diff-line"
                    :class="{'diff-add': line.startsWith('+'), 'diff-remove': line.startsWith('-'), 'diff-header': line.startsWith('---') || line.startsWith('+++') || line.startsWith('@@')}">
                 <pre>{{ line }}</pre>
               </div>
            </div>
          </div>
        </el-card>
      </div>
    </Panel>
  </div>
</template>

<script>
import api from '../../api'

export default {
  name: 'IntegrityCenter',
  data () {
    return {
      loading: false,
      checkingSimilarity: false,
      flaggedUsers: [],
      submissionId1: '',
      submissionId2: '',
      comparisonResult: null
    }
  },
  mounted () {
    this.refreshDashboard()
  },
  methods: {
    refreshDashboard () {
      this.loading = true
      api.getIntegrityDashboard().then(res => {
        this.flaggedUsers = res.data.data.flagged_users
        this.loading = false
      }, () => {
        this.loading = false
      })
    },
    investigateUser(row) {
      this.$router.push({name: 'user-details', params: {id: row.user_id}})
    },
    checkSimilarity () {
      if (!this.submissionId1 || !this.submissionId2) {
        this.$error('Please enter noidh Submission IDs')
        return
      }
      this.checkingSimilarity = true
      this.comparisonResult = null
      api.checkSubmissionSimilarity(this.submissionId1, this.submissionId2).then(res => {
        this.comparisonResult = res.data.data
        this.checkingSimilarity = false
      }, () => {
        this.checkingSimilarity = false
      })
    }
  }
}
</script>

<style lang="less" scoped>
.integrity-center {
  .dashboard-body {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .box-card {
    border-radius: 8px; /* Consistent with Flame theme */
  }

  .info-icon {
    margin-left: 8px;
    color: #909399;
    cursor: pointer;
  }

  .user-link {
    color: #409EFF;
    cursor: pointer;
    font-weight: 500;
  }

  .similarity-form {
    margin-noidtom: 0;
  }

  .comparison-result {
    margin-top: 20px;
  }

  .diff-viewer {
    margin-top: 15px;
    background: #1e1e1e; /* Dark background for code */
    color: #d4d4d4;
    padding: 15px;
    border-radius: 4px;
    font-family: 'Courier New', Courier, monospace;
    font-size: 13px;
    max-height: 400px;
    overflow-y: auto;

    .diff-line {
       line-height: 1.5;
       pre {
         margin: 0;
         white-space: pre-wrap;
       }
    }

    .diff-add {
      background-color: rgba(40, 167, 69, 0.2);
      color: #a6e22e;
    }

    .diff-remove {
      background-color: rgba(220, 53, 69, 0.2);
       color: #f92672;
    }

    .diff-header {
      color: #75715e;
      font-weight: bold;
    }
  }
}
</style>
