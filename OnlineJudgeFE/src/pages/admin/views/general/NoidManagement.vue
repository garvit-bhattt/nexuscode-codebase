<template>
  <div class="view">
    <Panel :title="'Noid Global Configuration'">
      <el-form label-position="left" label-width="200px" :model="globalConfig">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="Daily New Noids Limit" required>
              <el-input-number v-model="globalConfig.daily_creation_limit" :min="0" :step="1"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Min Submissions per Noid" required>
              <el-input-number v-model="globalConfig.submission_min_amount" :min="1" :step="1"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Max Submissions per Noid" required>
              <el-input-number v-model="globalConfig.submission_max_amount" :min="1" :step="1"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="Wake Window Min (Hours)" required>
              <el-input-number v-model="globalConfig.wake_up_window_min_hours" :min="0.1" :precision="1" :step="0.5"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Wake Window Max (Hours)" required>
              <el-input-number v-model="globalConfig.wake_up_window_max_hours" :min="0.5" :precision="1" :step="0.5"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Max Concurrent Noids" required>
              <el-input-number v-model="globalConfig.max_concurrent_noids" :min="1" :step="1"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="System Active">
              <el-switch
                v-model="globalConfig.is_active"
                active-color="#13ce66"
                inactive-color="#ff4949"
                @change="toggleGlobalActive"
              ></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Community Noids Active">
              <el-switch
                v-model="globalConfig.community_noid_active"
                active-color="#13ce66"
                inactive-color="#ff4949"
                @change="toggleCommunityActive"
              ></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="Daily Community Comment Limit">
              <el-input-number v-model="globalConfig.daily_comment_limit" :min="0" :step="1"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-button type="primary" @click="saveGlobalConfig">Save Global Config</el-button>
      </el-form>
    </Panel>

    <Panel :title="'Active Noid Accounts'">
      <div slot="header">
        <el-button type="primary" icon="el-icon-refresh" @click="getNoidList">Refresh List</el-button>
      </div>
      <el-table v-loading="loadingNoidList" :data="noidList" style="width: 100%" :default-sort = "{prop: 'create_time', order: 'descending'}">
        <el-table-column prop="real_name" label="Full Name" sortable></el-table-column>
        <el-table-column prop="username" label="Username" sortable></el-table-column>
        <el-table-column prop="email" label="Email" sortable></el-table-column>
        <el-table-column label="Profile Info">
          <template slot-scope="scope">
            <div style="font-size: 12px; color: #666;">{{ scope.row.mood || 'No Bio' }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="Created At" sortable>
          <template slot-scope="scope">
            {{ scope.row.create_time | localtime }}
          </template>
        </el-table-column>
        <el-table-column prop="last_login" label="Last Login" sortable>
          <template slot-scope="scope">
            {{ scope.row.last_login | localtime }}
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-container">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalNoids">
        </el-pagination>
      </div>
    </Panel>

    <Panel :title="'Noid User Overrides'">
      <div slot="header">
        <el-button type="primary" icon="el-icon-plus" @click="openOverrideDialog()">Add Override</el-button>
      </div>
      <el-table v-loading="loadingOverrides" :data="overrides" style="width: 100%">
        <el-table-column prop="user.username" label="Username"></el-table-column>
        <el-table-column prop="creation_rate_multiplier" label="Creation Multiplier"></el-table-column>
        <el-table-column prop="submission_rate_multiplier" label="Submission Multiplier"></el-table-column>
        <el-table-column label="Status">
          <template slot-scope="scope">
            <el-tag :type="scope.row.is_active ? 'success' : 'danger'">
              {{ scope.row.is_active ? 'Active' : 'Inactive' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Options" width="200">
          <template slot-scope="scope">
            <icon-btn name="Edit" icon="edit" @click.native="openOverrideDialog(scope.row)"></icon-btn>
            <icon-btn name="Delete" icon="trash" @click.native="deleteOverride(scope.row.id)"></icon-btn>
          </template>
        </el-table-column>
      </el-table>
    </Panel>

    <el-dialog :title="editingOverride.id ? 'Edit Override' : 'Add Override'" :visible.sync="showOverrideDialog" :close-on-click-modal="false">
      <el-form :model="editingOverride" label-width="150px">
        <el-form-item label="User ID / Username" v-if="!editingOverride.id">
          <el-input v-model="editingOverride.user" placeholder="Enter User ID"></el-input>
          <p class="hint">Note: Use the User ID for now.</p>
        </el-form-item>
        <el-form-item label="Creation Multiplier">
          <el-input-number v-model="editingOverride.creation_rate_multiplier" :min="0" :precision="2" :step="0.1"></el-input-number>
        </el-form-item>
        <el-form-item label="Submission Multiplier">
          <el-input-number v-model="editingOverride.submission_rate_multiplier" :min="0" :precision="2" :step="0.1"></el-input-number>
        </el-form-item>
        <el-form-item label="Is Active">
          <el-switch v-model="editingOverride.is_active"></el-switch>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showOverrideDialog = false">Cancel</el-button>
        <el-button type="primary" @click="saveOverride">Save</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import api from '../../api.js'

export default {
  name: 'NoidManagement',
  data() {
    return {
      globalConfig: {
        daily_creation_limit: 0,
        submission_min_amount: 1,
        submission_max_amount: 10,
        wake_up_window_min_hours: 0.5,
        wake_up_window_max_hours: 5.0,
        max_concurrent_noids: 50,
        daily_comment_limit: 10,
        community_noid_active: false,
        is_active: false
      },
      overrides: [],
      loadingOverrides: false,
      showOverrideDialog: false,
      editingOverride: {
        user: '',
        creation_rate_multiplier: 1.0,
        submission_rate_multiplier: 1.0,
        is_active: true
      },
      noidList: [],
      loadingNoidList: false,
      currentPage: 1,
      pageSize: 10,
      totalNoids: 0
    }
  },
  mounted() {
    this.refreshData()
  },
  methods: {
    refreshData() {
      api.getNoidConfig().then(res => {
        if (res.data.data) {
          this.globalConfig = res.data.data
        }
      })
      this.getOverrides()
      this.getNoidList()
    },
    getNoidList() {
      this.loadingNoidList = true
      api.getNoidList((this.currentPage - 1) * this.pageSize, this.pageSize).then(res => {
        this.noidList = res.data.data.results
        this.totalNoids = res.data.data.total
        this.loadingNoidList = false
      }).catch(() => {
        this.loadingNoidList = false
      })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.getNoidList()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.getNoidList()
    },
    getOverrides() {
      this.loadingOverrides = true
      api.getNoidOverrides().then(res => {
        this.overrides = res.data.data
        this.loadingOverrides = false
      }).catch(() => {
        this.loadingOverrides = false
      })
    },
    saveGlobalConfig() {
      api.updateNoidConfig(this.globalConfig).then(res => {
        this.$success('Global configuration saved successfully')
        this.refreshData()
      })
    },
    toggleGlobalActive(nextValue) {
      const previousValue = !nextValue
      api.updateNoidConfig({ is_active: nextValue }).then(() => {
        this.$success(`Noid system ${nextValue ? 'enabled' : 'disabled'}`)
        this.refreshData()
      }).catch(() => {
        this.globalConfig.is_active = previousValue
      })
    },
    toggleCommunityActive(nextValue) {
      const previousValue = !nextValue
      api.updateNoidConfig({ community_noid_active: nextValue }).then(() => {
        this.$success(`Community noids ${nextValue ? 'enabled' : 'disabled'}`)
        this.refreshData()
      }).catch(() => {
        this.globalConfig.community_noid_active = previousValue
      })
    },
    openOverrideDialog(override = null) {
      if (override) {
        this.editingOverride = JSON.parse(JSON.stringify(override))
        if (this.editingOverride.user && typeof this.editingOverride.user === 'object') {
          this.editingOverride.user = this.editingOverride.user.id
        } else if (!this.editingOverride.user && this.editingOverride.user_id) {
          this.editingOverride.user = this.editingOverride.user_id
        }
      } else {
        this.editingOverride = {
          user: '',
          creation_rate_multiplier: 1.0,
          submission_rate_multiplier: 1.0,
          is_active: true
        }
      }
      this.showOverrideDialog = true
    },
    saveOverride() {
      if (!this.editingOverride.user) {
        this.$error('User ID is required')
        return
      }
      const payload = {
        ...this.editingOverride,
        user_id: this.editingOverride.user,
        is_active: !!this.editingOverride.is_active
      }
      delete payload.user
      delete payload.username
      api.updateNoidOverride(payload).then(res => {
        this.$success('Override saved successfully')
        this.showOverrideDialog = false
        this.getOverrides()
      })
    },
    deleteOverride(id) {
      this.$confirm('Are you sure you want to delete this user override?', 'Confirm Delete', {
        type: 'warning'
      }).then(() => {
        api.deleteNoidOverride(id).then(res => {
          this.$success('Override deleted successfully')
          this.getOverrides()
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped lang="less">
.hint {
  font-size: 12px;
  color: #888;
  margin-top: 5px;
}
.pagination-container {
  margin-top: 20px;
  text-align: right;
}
</style>
