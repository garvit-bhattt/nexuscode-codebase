<template>
  <div class="view">
    <Panel :title="'Bot Global Configuration'">
      <el-form label-position="left" label-width="200px" :model="globalConfig">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="Creation Rate (bots/sec)" required>
              <el-input-number v-model="globalConfig.creation_rate_per_sec" :min="0" :precision="2" :step="0.1"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Submission Rate (subs/sec)" required>
              <el-input-number v-model="globalConfig.submission_rate_per_sec" :min="0" :precision="2" :step="0.1"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="System Active">
              <el-switch v-model="globalConfig.is_active" active-color="#13ce66" inactive-color="#ff4949"></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-button type="primary" @click="saveGlobalConfig">Save Global Config</el-button>
      </el-form>
    </Panel>

    <Panel :title="'Bot User Overrides'">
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
  name: 'BotManagement',
  data() {
    return {
      globalConfig: {
        creation_rate_per_sec: 1.0,
        submission_rate_per_sec: 1.0,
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
      }
    }
  },
  mounted() {
    this.refreshData()
  },
  methods: {
    refreshData() {
      api.getBotConfig().then(res => {
        if (res.data.data) {
          this.globalConfig = res.data.data
        }
      })
      this.getOverrides()
    },
    getOverrides() {
      this.loadingOverrides = true
      api.getBotOverrides().then(res => {
        this.overrides = res.data.data
        this.loadingOverrides = false
      }).catch(() => {
        this.loadingOverrides = false
      })
    },
    saveGlobalConfig() {
      api.updateBotConfig(this.globalConfig).then(res => {
        this.$success('Global configuration saved successfully')
      })
    },
    openOverrideDialog(override = null) {
      if (override) {
        this.editingOverride = JSON.parse(JSON.stringify(override))
        if (this.editingOverride.user && typeof this.editingOverride.user === 'object') {
          this.editingOverride.user = this.editingOverride.user.id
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
      api.updateBotOverride(this.editingOverride).then(res => {
        this.$success('Override saved successfully')
        this.showOverrideDialog = false
        this.getOverrides()
      })
    },
    deleteOverride(id) {
      this.$confirm('Are you sure you want to delete this user override?', 'Confirm Delete', {
        type: 'warning'
      }).then(() => {
        api.deleteBotOverride(id).then(res => {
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
</style>
