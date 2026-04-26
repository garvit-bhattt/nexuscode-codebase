import re

with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'r') as f:
    content = f.read()

# 1. Replace panel-header with nexus-tabs
panel_header_pattern = r'<div class="panel-header">.*?</div>'
new_panel_header = """
      <div class="nexus-tabs" style="flex-wrap: wrap; gap: 12px; padding: 12px 24px; border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
        <button class="tab-item" :class="{ active: activeTab === 'description' }" @click="activeTab = 'description'">Description</button>
        <button class="tab-item" :class="{ active: activeTab === 'schema' }" @click="activeTab = 'schema'">Schema</button>
        <button class="tab-item" :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'">Information</button>
        <button class="tab-item" :class="{ active: activeTab === 'editorial' }" @click="activeTab = 'editorial'">Editorial</button>
        <button class="tab-item" :class="{ active: activeTab === 'discussion' }" @click="activeTab = 'discussion'">Discussion</button>
        <button class="tab-item" :class="{ active: activeTab === 'submissions' }" @click="activeTab = 'submissions'">Submissions</button>
      </div>
"""
content = re.sub(panel_header_pattern, new_panel_header, content, flags=re.DOTALL)

# 2. Add the info, editorial, discussion, submissions tabs
tabs_pattern = r'(<!-- Tab: Schema -->.*?</div>\s*</div>)'
new_tabs = """\\1

        <!-- Tab: Information -->
        <div v-if="activeTab === 'info'" class="tab-content">
          <div class="nexus-info-grid">
            <div class="info-card">
              <label>Difficulty</label>
              <div class="value" v-if="problem.difficulty">
                <span :class="'diff-' + problem.difficulty.toLowerCase()">{{ problem.difficulty }}</span>
              </div>
            </div>
            <div class="info-card">
              <label>Success Rate</label>
              <div class="value">{{ getAcRate(problem.accepted_number, problem.submission_number) }}</div>
            </div>
            <div class="info-card">
              <label>Total Attempts</label>
              <div class="value">{{ problem.submission_number }}</div>
            </div>
            <div class="info-card">
              <label>Total Accepted</label>
              <div class="value">{{ problem.accepted_number }}</div>
            </div>
          </div>
          <ProblemStatsChart v-if="problem.statistic_info" :stats="problem.statistic_info" :total="problem.submission_number" />
        </div>

        <!-- Tab: Editorial -->
        <div v-if="activeTab === 'editorial'" class="tab-content">
          <div class="editorial-view">
            <div v-if="editorialLoading" class="loading-state">
              <span class="ivu-load-loop"><Icon type="ios-loading" size="24"></Icon></span>
            </div>
            <div v-else-if="editorial" class="markdown-body" v-html="editorial"></div>
            <div v-else class="empty-state">
              <p>{{ editorialError || 'Solve this problem to unlock the solution.' }}</p>
              <button class="action-btn" style="margin-top: 10px;" @click="loadEditorial">Unlock Editorial</button>
            </div>
          </div>
        </div>

        <!-- Tab: Discussion -->
        <div v-if="activeTab === 'discussion'" class="tab-content">
          <ProblemDiscussion :problemID="problem._id" :contestID="contestId" :currentCode="code" />
        </div>

        <!-- Tab: Submissions -->
        <div v-if="activeTab === 'submissions'" class="tab-content">
          <SubmissionList :problem-id="problem.id" :contest-id="contestId" />
        </div>
"""
content = re.sub(tabs_pattern, new_tabs, content, flags=re.DOTALL)

# 3. Add imports
imports_pattern = r"(import MonacoEditor from '@oj/components/MonacoEditor\.vue')"
new_imports = """\\1
import SubmissionList from '../submission/SubmissionList.vue'
import ProblemDiscussion from './ProblemDiscussion.vue'
import ProblemStatsChart from '@oj/components/ProblemStatsChart.vue'
"""
content = re.sub(imports_pattern, new_imports, content)

# 4. Add components
components_pattern = r"(MonacoEditor)"
new_components = "\\1,\n    SubmissionList,\n    ProblemDiscussion,\n    ProblemStatsChart"
content = re.sub(components_pattern, new_components, content)

# 5. Add data properties
data_pattern = r"(isResizing: false,)"
new_data = "\\1\n      editorial: null,\n      editorialLoading: false,\n      editorialError: null,"
content = re.sub(data_pattern, new_data, content)

# 6. Add methods
methods_pattern = r"(methods: \{)"
new_methods = """\\1
    getAcRate(ac, total) {
      if (!total) return '0.0%'
      return (ac / total * 100).toFixed(1) + '%'
    },
    loadEditorial() {
      this.editorialLoading = true
      this.editorialError = null
      api.getProblemEditorial(this.problem.id).then(res => {
        this.editorial = res.data.data.editorial
        this.editorialLoading = false
      }).catch(err => {
        this.editorialLoading = false
        if (err.response && err.response.status === 403) {
          this.editorialError = 'You need to solve this problem first to view the editorial, or wait for the contest to end.'
        } else if (err.response && err.response.data && err.response.data.error) {
          this.editorialError = err.response.data.error
        } else {
          this.editorialError = 'Failed to load editorial. Please try again later.'
        }
      })
    },
"""
content = re.sub(methods_pattern, new_methods, content)

# 7. Add styles for nexus-tabs and info-grid
styles = """
.nexus-tabs {
  display: flex;
  background: transparent;
}
.nexus-tabs .tab-item {
  background: transparent;
  border: none;
  padding: 8px 4px;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}
.nexus-tabs .tab-item:hover { color: #fafafa; }
.nexus-tabs .tab-item.active { color: #6366f1; }
.nexus-tabs .tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: #6366f1;
  border-radius: 2px 2px 0 0;
}
.nexus-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.info-card {
  background: rgba(255, 255, 255, 0.03);
  padding: 16px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.info-card label {
  font-size: 12px;
  color: #71717a;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
  display: block;
}
.info-card .value {
  font-size: 18px;
  color: #fafafa;
  font-weight: 600;
}
"""
content += styles

with open('OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue', 'w') as f:
    f.write(content)
