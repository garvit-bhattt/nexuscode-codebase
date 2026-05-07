<template>
  <div class="view">
    <Panel>
      <div slot="title">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item><a @click="$router.push('/batches')">Batch Management</a></el-breadcrumb-item>
          <el-breadcrumb-item>{{ batch.name || 'Loading...' }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    </Panel>

    <!-- Top Stat Cards -->
    <el-row :gutter="20" class="stat-container" v-if="batch.id">
      <el-col :span="6">
        <el-card shadow="hover" class="feature-card" :class="{active: activeTab === 'students'}" @click.native="activeTab = 'students'">
          <div class="card-content">
            <div class="card-icon students-icon"><i class="el-icon-user"></i></div>
            <div class="card-info">
              <div class="card-number">{{ studentTotal }}</div>
              <div class="card-label">Enrolled Students</div>
            </div>
          </div>
          <div class="card-footer">Manage Students <i class="el-icon-arrow-right"></i></div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="feature-card" :class="{active: activeTab === 'contests'}" @click.native="activeTab = 'contests'">
          <div class="card-content">
            <div class="card-icon contests-icon"><i class="el-icon-trophy"></i></div>
            <div class="card-info">
              <div class="card-number">{{ batchContests.length }}</div>
              <div class="card-label">Active Contests</div>
            </div>
          </div>
          <div class="card-footer">Manage Contests <i class="el-icon-arrow-right"></i></div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="feature-card disabled">
          <div class="card-content">
            <div class="card-icon future-icon"><i class="el-icon-data-analysis"></i></div>
            <div class="card-info">
              <div class="card-number">--</div>
              <div class="card-label">Batch Analytics</div>
            </div>
          </div>
          <div class="card-footer">Coming Soon...</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <div class="batch-quick-info">
          <h3>{{ batch.name }}</h3>
          <p><i class="el-icon-office-building"></i> {{ batch.organization_name }}</p>
          <p><i class="el-icon-collection-tag"></i> <code>{{ batch.slug }}</code></p>
          <el-button size="small" type="primary" plain icon="el-icon-back" @click="$router.push('/batches')">Back to Batches</el-button>
        </div>
      </el-col>
    </el-row>

    <div class="tab-container" v-if="batch.id">
      <el-tabs v-model="activeTab" type="border-card">
        <!-- Students Tab -->
        <el-tab-pane name="students" label="Enrolled Students">
          <div class="tab-header">
            <el-input v-model="studentKeyword" prefix-icon="el-icon-search" placeholder="Search students..." style="width: 300px;"></el-input>
          </div>
          <el-table :data="filteredStudents" v-loading="loadingStudents" style="width: 100%">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="username" label="Username"></el-table-column>
            <el-table-column prop="real_name" label="Real Name"></el-table-column>
            <el-table-column prop="email" label="Email"></el-table-column>
            <el-table-column label="Submissions" width="120" align="center">
              <template slot-scope="{row}">{{ row.submission_number || 0 }}</template>
            </el-table-column>
            <el-table-column label="Accepted" width="120" align="center">
              <template slot-scope="{row}">{{ row.accepted_number || 0 }}</template>
            </el-table-column>
            <el-table-column fixed="right" label="Action" width="100">
              <template slot-scope="{row}">
                <el-tooltip content="View in User Management" placement="top">
                  <icon-btn name="View" icon="user" @click.native="$router.push({name: 'user'})"></icon-btn>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
          <div class="panel-options">
            <el-pagination class="page" layout="prev, pager, next" @current-change="getStudents" :page-size="studentPageSize"
              :total="studentTotal" :current-page="currentPage">
            </el-pagination>
          </div>
        </el-tab-pane>

        <!-- Contests Tab -->
        <el-tab-pane name="contests" label="Batch Contests">
          <div class="tab-header">
            <el-button type="primary" icon="el-icon-plus" size="small" @click="$router.push({name: 'create-contest', query: {batchId}})">New Batch Contest</el-button>
          </div>
          <el-table :data="batchContests" v-loading="loadingContests" style="width: 100%">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="title" label="Title">
              <template slot-scope="{row}">
                <a class="contest-link" @click="$router.push({name: 'edit-contest', params: {contestId: row.id}})">{{ row.title }}</a>
              </template>
            </el-table-column>
            <el-table-column label="Status" width="120">
              <template slot-scope="{row}">
                <el-tag :type="row.status === '0' ? 'success' : (row.status === '1' ? 'warning' : 'info')" size="mini" effect="dark">
                  {{ row.status === '0' ? 'Upcoming' : (row.status === '1' ? 'Underway' : 'Ended') }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="Timeline">
              <template slot-scope="{row}">
                <span class="timeline-text">{{ row.start_time | localtime }}</span>
                <span class="timeline-sep">to</span>
                <span class="timeline-text">{{ row.end_time | localtime }}</span>
              </template>
            </el-table-column>
            <el-table-column fixed="right" label="Actions" width="200">
              <template slot-scope="{row}">
                <icon-btn name="Edit" icon="edit" @click.native="$router.push({name: 'edit-contest', params: {contestId: row.id}})"></icon-btn>
                <icon-btn name="Problems" icon="list-ul" @click.native="$router.push({name: 'contest-problem-list', params: {contestId: row.id}})"></icon-btn>
                <icon-btn name="Stats" icon="bar-chart" @click.native="$router.push({name: 'contest-detail', params: {contestId: row.id}})"></icon-btn>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import api from '../../api.js'

export default {
  name: 'BatchDetail',
  data() {
    return {
      batch: {},
      students: [],
      batchContests: [],
      loadingStudents: false,
      loadingContests: false,
      studentKeyword: '',
      studentPageSize: 15,
      studentTotal: 0,
      currentPage: 1,
      activeTab: 'students'
    }
  },
  computed: {
    batchId() {
      return this.$route.params.batchId
    },
    filteredStudents() {
      if (!this.studentKeyword) return this.students
      const kw = this.studentKeyword.toLowerCase()
      return this.students.filter(s =>
        (s.username && s.username.toLowerCase().includes(kw)) ||
        (s.real_name && s.real_name.toLowerCase().includes(kw)) ||
        (s.email && s.email.toLowerCase().includes(kw))
      )
    }
  },
  mounted() {
    this.loadBatch()
    this.getStudents(1)
    this.getContests()
  },
  methods: {
    loadBatch() {
      api.getBatch(this.batchId).then(res => {
        this.batch = res.data.data
      })
    },
    getStudents(page) {
      this.loadingStudents = true
      this.currentPage = page
      api.getBatchStudents(this.batchId, (page - 1) * this.studentPageSize, this.studentPageSize).then(res => {
        let data = res.data.data
        if (data && data.results !== undefined) {
          this.students = data.results
          this.studentTotal = data.batch_total || data.total || 0
        } else if (Array.isArray(data)) {
          this.students = data
          if (this.studentTotal === 0 || this.currentPage === 1) {
            this.studentTotal = data.length
          }
        }
        this.loadingStudents = false
      }).catch(() => {
        this.loadingStudents = false
      })
    },
    getContests() {
      this.loadingContests = true
      api.getBatchContests(this.batchId).then(res => {
        this.batchContests = res.data.data || []
        this.loadingContests = false
      }).catch(() => {
        this.loadingContests = false
      })
    }
  }
}
</script>

<style scoped lang="less">
.stat-container {
  margin-bottom: 20px;
}

.feature-card {
  cursor: pointer;
  transition: all 0.3s;
  border: var(--nexus-border-width) solid transparent;
  
  &:hover {
    transform: translateY(-5px);
    border-color: #409EFF;
  }
  
  &.active {
    border-color: #409EFF;
    background: #ecf5ff;
  }
  
  &.disabled {
    cursor: not-allowed;
    opacity: 0.7;
    &:hover {
      transform: none;
      border-color: transparent;
    }
  }

  .card-content {
    display: flex;
    align-items: center;
    padding: 10px 0;
  }

  .card-icon {
    width: 50px;
    height: 50px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    margin-right: 15px;
    
    &.students-icon { background: #e6f7ff; color: #1890ff; }
    &.contests-icon { background: #f6ffed; color: #52c41a; }
    &.future-icon { background: #fff7e6; color: #faad14; }
  }

  .card-number {
    font-size: 24px;
    font-weight: bold;
    color: #303133;
  }

  .card-label {
    font-size: 13px;
    color: #909399;
  }

  .card-footer {
    border-top: var(--nexus-border-width) solid #ebeef5;
    margin: 10px -20px -20px -20px;
    padding: 10px 20px;
    font-size: 12px;
    color: #409EFF;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.batch-quick-info {
  padding: 5px 15px;
  h3 { margin: 0 0 10px 0; font-size: 20px; color: #303133; }
  p { 
    margin: 5px 0; 
    font-size: 14px; 
    color: #606266;
    i { margin-right: 8px; color: #909399; }
    code { background: #f5f7fa; padding: 2px 6px; border-radius: 4px; }
  }
  .el-button { margin-top: 10px; }
}

.tab-container {
  background: #fff;
  border-radius: 4px;
  overflow: hidden;
}

.tab-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-start;
}

.timeline-text {
  font-size: 12px;
  color: #606266;
}
.timeline-sep {
  margin: 0 8px;
  color: #c0c4cc;
  font-size: 12px;
}

.contest-link {
  color: #409EFF;
  font-weight: 500;
  cursor: pointer;
  &:hover { text-decoration: underline; }
}
</style>
