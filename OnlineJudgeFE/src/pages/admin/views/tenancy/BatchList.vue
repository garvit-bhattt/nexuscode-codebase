<template>
  <div class="view">
    <Panel :title="'Batch Management'">
      <div slot="header">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-select v-model="selectedOrgId" placeholder="Filter by Organization" @change="getBatches(1)" clearable>
              <el-option v-for="org in organizations" :key="org.id" :label="org.name" :value="org.id"></el-option>
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-tooltip v-if="canCreateBatch" :content="!selectedOrgId ? 'Please select an organization first' : 'Create a new batch'" placement="top">
              <span>
                <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog" :disabled="!selectedOrgId" style="pointer-events: auto;">
                  Create Batch
                </el-button>
              </span>
            </el-tooltip>
          </el-col>
          <el-col :span="12">
            <el-input v-model="keyword" prefix-icon="el-icon-search" placeholder="Search Batches..."></el-input>
          </el-col>
        </el-row>
      </div>
      <el-table v-loading="loading" :data="batches" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="Batch Name">
          <template slot-scope="{row}">
            <a class="batch-link" @click="$router.push({name: 'batch-detail', params: {batchId: row.id}})">{{ row.name }}</a>
          </template>
        </el-table-column>
        <el-table-column prop="slug" label="Slug"></el-table-column>
        <el-table-column prop="organization_name" label="Organization"></el-table-column>
        <el-table-column fixed="right" label="Options" width="250">
          <template slot-scope="{row}">
            <icon-btn name="Edit / Manage" icon="edit" @click.native="openEditDialog(row)"></icon-btn>
            <icon-btn name="Bulk Onboard" icon="plus" @click.native="openOnboardDialog(row)"></icon-btn>
            <icon-btn v-if="canCreateBatch" name="Delete" icon="trash" @click.native="deleteBatch(row.id)"></icon-btn>
          </template>
        </el-table-column>
      </el-table>
      <div class="panel-options">
        <el-pagination class="page" layout="prev, pager, next" @current-change="getBatches" :page-size="pageSize"
          :total="total">
        </el-pagination>
      </div>
    </Panel>

    <!-- Create/Edit Dialog -->
    <el-dialog :title="isCreate ? 'Create New Batch' : 'Edit Batch / Managers'" :visible.sync="showDialog" width="50%">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="Basic Info" name="basic">
          <el-form :model="currentBatch" label-position="top">
            <el-form-item label="Batch Name" required>
              <el-input v-model="currentBatch.name" placeholder="e.g. CS 2026 - Section A"></el-input>
            </el-form-item>
            <el-form-item label="Slug (optional)">
              <el-input v-model="currentBatch.slug" placeholder="batch-identifier"></el-input>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane v-if="!isCreate" label="Batch Managers" name="managers">
          <div class="manager-mgmt">
             <!-- Search existing users -->
             <el-row :gutter="10">
               <el-col :span="18">
                 <el-autocomplete
                   v-model="managerSearchKeyword"
                   :fetch-suggestions="searchUsers"
                   placeholder="Type username or email to search..."
                   :trigger-on-focus="false"
                   @select="handleUserSelect"
                   value-key="username"
                   style="width: 100%;">
                   <template slot-scope="{ item }">
                     <div style="line-height: 1.4;">
                       <strong>{{ item.username }}</strong>
                       <span style="color: #999; margin-left: 8px;">{{ item.email }}</span>
                       <span v-if="item.real_name" style="color: #666; margin-left: 8px;">({{ item.real_name }})</span>
                     </div>
                   </template>
                 </el-autocomplete>
               </el-col>
               <el-col :span="6">
                 <el-button type="success" icon="el-icon-plus" @click="appointSelectedUser" :disabled="!selectedUser">Appoint</el-button>
               </el-col>
             </el-row>

             <!-- Create New User (collapse) -->
             <el-collapse style="margin-top: 15px;">
               <el-collapse-item title="User not found? Create a new one" name="create">
                 <el-form :model="newUserForm" label-position="top" size="small">
                   <el-row :gutter="10">
                     <el-col :span="12">
                       <el-form-item label="Username" required>
                         <el-input v-model="newUserForm.username" placeholder="e.g. john_doe"></el-input>
                       </el-form-item>
                     </el-col>
                     <el-col :span="12">
                       <el-form-item label="Real Name">
                         <el-input v-model="newUserForm.real_name" placeholder="e.g. John Doe"></el-input>
                       </el-form-item>
                     </el-col>
                   </el-row>
                   <el-row :gutter="10">
                     <el-col :span="12">
                       <el-form-item label="Email" required>
                         <el-input v-model="newUserForm.email" placeholder="john@example.com"></el-input>
                       </el-form-item>
                     </el-col>
                     <el-col :span="12">
                       <el-form-item label="Password" required>
                         <el-input v-model="newUserForm.password" placeholder="min 6 chars" show-password></el-input>
                       </el-form-item>
                     </el-col>
                   </el-row>
                   <el-button type="primary" size="small" @click="createAndAppoint" :loading="creatingUser">Create &amp; Appoint as Manager</el-button>
                 </el-form>
               </el-collapse-item>
             </el-collapse>

             <!-- Current Managers List -->
             <el-table :data="batchAdmins" style="width: 100%; margin-top: 15px;" v-loading="loadingAdmins">
               <el-table-column prop="user.username" label="Username"></el-table-column>
               <el-table-column prop="role" label="Role"></el-table-column>
               <el-table-column label="Option" width="100">
                 <template slot-scope="{row}">
                   <el-button type="danger" size="mini" icon="el-icon-delete" @click="removeManager(row.id)"></el-button>
                 </template>
               </el-table-column>
             </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showDialog = false">Cancel</el-button>
        <el-button type="primary" @click="saveBatch">Save</el-button>
      </span>
    </el-dialog>

    <!-- Bulk Onboarding Dialog -->
    <el-dialog title="Bulk Student Onboarding" :visible.sync="showOnboardDialog" width="60%">
       <div class="onboard-instructions">
         <p>Upload a CSV file with the following columns: <b>username, real_name, email, password</b></p>
         <p>These students will be automatically enrolled in: <b>{{ selectedBatchName }}</b></p>
       </div>
       
       <el-upload action="" :show-file-list="false" accept=".csv" :before-upload="handleCSVUpload">
         <el-button size="medium" icon="el-icon-fa-upload" type="primary">Select CSV File</el-button>
       </el-upload>
       
       <el-table v-if="parsedStudents.length" :data="parsedStudents" max-height="300" style="margin-top: 20px;">
         <el-table-column label="Username" prop="0"></el-table-column>
         <el-table-column label="Real Name" prop="1"></el-table-column>
         <el-table-column label="Email" prop="2"></el-table-column>
       </el-table>

       <span slot="footer" class="dialog-footer">
         <el-button @click="showOnboardDialog = false">Cancel</el-button>
         <el-button type="success" :loading="onboarding" @click="submitOnboarding" :disabled="!parsedStudents.length">
           Confirm and Enroll
         </el-button>
       </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import api from '../../api.js'
import papa from 'papaparse'

export default {
  name: 'BatchList',
  computed: {
    ...mapGetters(['isSuperAdmin', 'isOrgAdmin', 'user']),
    canCreateBatch () {
      return this.isSuperAdmin || this.isOrgAdmin
    }
  },
  data() {
    return {
      pageSize: 10,
      total: 0,
      loading: false,
      onboarding: false,
      batches: [],
      organizations: [],
      selectedOrgId: null,
      keyword: '',
      showDialog: false,
      showOnboardDialog: false,
      isCreate: true,
      currentBatch: {
        name: '',
        slug: '',
      },
      batchAdmins: [],
      loadingAdmins: false,
      creatingUser: false,
      selectedUser: null,
      newUserForm: {
        username: '',
        real_name: '',
        email: '',
        password: ''
      },
      parsedStudents: [],
      selectedBatchId: null,
      selectedBatchName: '',
      activeTab: 'basic',
      managerSearchKeyword: ''
    }
  },
  mounted() {
    this.getOrganizations()
    this.getBatches(1)
  },
  methods: {
    getOrganizations() {
      api.getOrganizationList(0, 100).then(res => {
        let data = res.data.data
        this.organizations = Array.isArray(data) ? data : (data.results || [])
      }).catch(() => {})
    },
    getBatches(page) {
      this.loading = true
      api.getBatchList((page - 1) * this.pageSize, this.pageSize, this.selectedOrgId, this.keyword).then(res => {
        let data = res.data.data
        if (Array.isArray(data)) {
          this.batches = data
          this.total = data.length
        } else {
          this.batches = data.results || []
          this.total = data.total || 0
        }
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },
    openCreateDialog() {
      if (!this.selectedOrgId) {
        this.$warning('Please select an organization first before creating a batch.')
        return
      }
      this.isCreate = true
      this.activeTab = 'basic'
      this.currentBatch = { name: '', slug: '', organization_id: this.selectedOrgId }
      this.showDialog = true
    },
    openEditDialog(batch) {
      this.isCreate = false
      this.activeTab = 'basic'
      this.currentBatch = JSON.parse(JSON.stringify(batch))
      this.batchAdmins = []
      this.showDialog = true
      this.getBatchAdmins(batch.id)
    },
    saveBatch() {
      let func = this.isCreate ? api.createBatch : api.editBatch
      func(this.currentBatch).then(res => {
        this.$success('Succeeded')
        this.showDialog = false
        this.getBatches(1)
      }).catch(() => {
        this.loading = false
      })
    },
    deleteBatch(id) {
      this.$confirm('Delete this batch? All students will be unlinked (but not deleted from system).', 'Warning', {
        type: 'warning'
      }).then(() => {
        api.deleteBatch(id).then(res => {
          this.$success('Deleted')
          this.getBatches(1)
        }).catch(() => {
          this.loading = false
        })
      })
    },
    openOnboardDialog(batch) {
      this.selectedBatchId = batch.id
      this.selectedBatchName = batch.name
      this.parsedStudents = []
      this.showOnboardDialog = true
    },
    handleCSVUpload(file) {
      papa.parse(file, {
        complete: (results) => {
          this.parsedStudents = results.data.filter(row => row.length >= 3 && row[0])
        }
      })
      return false // Prevent auto upload
    },
    submitOnboarding() {
      this.onboarding = true
      let batch = this.batches.find(b => b.id === this.selectedBatchId)
      if (!batch) { this.onboarding = false; return }
      api.bulkUserCreate({ batch_slug: batch.slug, users: this.parsedStudents.map(row => row.slice(0, 4)) }).then(res => {
        this.$success('Onboarding Successful')
        this.onboarding = false
        this.showOnboardDialog = false
      }).catch(() => {
        this.onboarding = false
      })
    },
    // Manager Management logic
    getBatchAdmins(batchId) {
      this.loadingAdmins = true
      api.getBatchAdmins(batchId).then(res => {
        this.batchAdmins = res.data.data
        this.loadingAdmins = false
      }).catch(() => {
        this.loadingAdmins = false
      })
    },
    searchUsers(queryString, cb) {
      api.searchUsersForBatchAdmin(queryString).then(res => {
        cb(res.data.data)
      }).catch(() => {
        cb([])
      })
    },
    handleUserSelect(item) {
      this.selectedUser = item
    },
    appointSelectedUser() {
      if (!this.selectedUser) return
      api.appointBatchAdmin({
        batch_id: this.currentBatch.id,
        user_id: this.selectedUser.id,
        role: 'Manager'
      }).then(res => {
        this.getBatchAdmins(this.currentBatch.id)
        this.selectedUser = null
        this.managerSearchKeyword = ''
      })
    },
    createAndAppoint() {
      this.creatingUser = true
      api.appointBatchAdmin({
        batch_id: this.currentBatch.id,
        ...this.newUserForm,
        role: 'Manager'
      }).then(res => {
        this.creatingUser = false
        this.getBatchAdmins(this.currentBatch.id)
        this.newUserForm = { username: '', real_name: '', email: '', password: '' }
      }).catch(() => {
        this.creatingUser = false
      })
    },
    removeManager(id) {
      this.$confirm('Remove this manager from the batch?', 'Warning', {
        type: 'warning'
      }).then(() => {
        api.removeBatchAdmin(id).then(res => {
          this.getBatchAdmins(this.currentBatch.id)
        })
      })
    }
  },
  watch: {
    keyword() {
      this.getBatches(1)
    },
    activeTab(val) {
      if (val === 'managers' && this.currentBatch.id) {
        this.getBatchAdmins(this.currentBatch.id)
      }
    }
  }
}
</script>

<style scoped lang="less">
.onboard-instructions {
  margin-bottom: 20px;
  background: rgba(64, 158, 255, 0.05);
  padding: 15px;
  border-radius: 4px;
  border-left: var(--nexus-border-width) solid #409EFF;
}
.batch-link {
  color: #409EFF;
  cursor: pointer;
  font-weight: 500;
  &:hover {
    text-decoration: underline;
  }
}
</style>
