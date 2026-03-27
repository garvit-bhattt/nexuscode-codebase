<template>
  <div class="view">
    <Panel :title="'Proctoring Logs: ' + contestTitle">
      <div slot="header">
        <el-input v-model="userKeyword" prefix-icon="el-icon-search" placeholder="Filter by User ID" style="width: 200px;">
        </el-input>
      </div>
      
      <el-table v-loading="loading" :data="logList" style="width: 100%">
        <el-table-column prop="timestamp" label="Time" width="180">
          <template slot-scope="scope">
            {{ scope.row.timestamp | localtime }}
          </template>
        </el-table-column>
        
        <el-table-column label="User" width="120">
          <template slot-scope="scope">
            User #{{ scope.row.details.user_id || scope.row.user }}
          </template>
        </el-table-column>

        <el-table-column label="OS / Device" width="150">
          <template slot-scope="scope">
            <el-tag size="small" type="info">{{ scope.row.details.os }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column label="Security Flags">
          <template slot-scope="scope">
            <el-tooltip v-if="scope.row.details.is_vm" content="Virtual Machine Detected" placement="top">
              <el-tag type="danger" size="small" style="margin-right: 5px;">VM</el-tag>
            </el-tooltip>
            
            <el-tag v-if="scope.row.details.flagged_apps && scope.row.details.flagged_apps.length > 0" type="warning" size="small">
              Apps: {{ scope.row.details.flagged_apps.join(', ') }}
            </el-tag>
            
            <el-tag v-if="scope.row.details.switch_count > 0" type="danger" size="small" style="margin-left: 5px;">
              Switches: {{ scope.row.details.switch_count }}
            </el-tag>

            <el-tag v-if="!scope.row.details.is_vm && (!scope.row.details.flagged_apps || scope.row.details.flagged_apps.length === 0) && !scope.row.details.switch_count" type="success" size="small">
              CLEAN
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="ip_address" label="IP Address" width="140">
        </el-table-column>
      </el-table>

      <div class="panel-options">
        <el-pagination class="page" layout="prev, pager, next" @current-change="currentChange" :page-size="pageSize"
          :total="total">
        </el-pagination>
      </div>
    </Panel>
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
      userKeyword: ''
    }
  },
  mounted() {
    this.contestId = this.$route.params.contestId
    this.getLogs(1)
    this.getContestInfo()
  },
  methods: {
    currentChange(page) {
      this.currentPage = page
      this.getLogs(page)
    },
    getLogs(page) {
      this.loading = true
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
</style>
