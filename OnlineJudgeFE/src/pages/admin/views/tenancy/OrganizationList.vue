<template>
  <div class="view">
    <Panel :title="'Organization Management'">
      <div slot="header">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-button type="primary" icon="el-icon-plus" @click="openCreateDialog">Create Organization</el-button>
          </el-col>
          <el-col :span="12">
            <el-input v-model="keyword" prefix-icon="el-icon-search" placeholder="Search Organizations..."></el-input>
          </el-col>
        </el-row>
      </div>
      <el-table v-loading="loading" :data="organizations" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="Name"></el-table-column>
        <el-table-column prop="slug" label="Slug"></el-table-column>
        <el-table-column label="Created At">
          <template slot-scope="scope">
            {{ scope.row.create_time | localtime }}
          </template>
        </el-table-column>
        <el-table-column fixed="right" label="Options" width="200">
          <template slot-scope="{row}">
            <icon-btn name="Edit" icon="edit" @click.native="openEditDialog(row)"></icon-btn>
            <icon-btn name="Delete" icon="trash" @click.native="deleteOrg(row.id)"></icon-btn>
          </template>
        </el-table-column>
      </el-table>
      <div class="panel-options">
        <el-pagination class="page" layout="prev, pager, next" @current-change="getOrganizations" :page-size="pageSize"
          :total="total">
        </el-pagination>
      </div>
    </Panel>

    <el-dialog :title="dialogTitle" :visible.sync="showDialog" width="40%" :close-on-click-modal="false">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="Basic Info" name="basic">
          <el-form :model="currentOrg" label-position="top">
            <el-form-item label="Organization Name" required>
              <el-input v-model="currentOrg.name" placeholder="Enter full name (e.g. Nexus University)"></el-input>
            </el-form-item>
            <el-form-item label="Slug" required>
              <el-input v-model="currentOrg.slug" placeholder="unique-identifier"></el-input>
            </el-form-item>
            <el-form-item label="Description">
              <el-input type="textarea" v-model="currentOrg.description" rows="3"></el-input>
            </el-form-item>
            <el-form-item label="Logo URL">
              <el-input v-model="currentOrg.logo" placeholder="https://..."></el-input>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane v-if="!isCreate" label="Organization Admins" name="admins">
          <div class="admin-management">
             <!-- Search existing users -->
             <el-row :gutter="10">
               <el-col :span="18">
                 <el-autocomplete
                   v-model="adminSearchKeyword"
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
                   <el-button type="primary" size="small" @click="createAndAppoint" :loading="creatingUser">Create &amp; Appoint as Admin</el-button>
                 </el-form>
               </el-collapse-item>
             </el-collapse>

             <!-- Current Admins List -->
             <el-table :data="orgAdmins" style="width: 100%; margin-top: 15px;" v-loading="loadingAdmins">
               <el-table-column prop="user.username" label="Username"></el-table-column>
               <el-table-column prop="role" label="Role"></el-table-column>
               <el-table-column label="Option" width="100">
                 <template slot-scope="{row}">
                   <el-button type="danger" size="mini" icon="el-icon-delete" @click="removeAdmin(row.id)"></el-button>
                 </template>
               </el-table-column>
             </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showDialog = false">Cancel</el-button>
        <el-button type="primary" @click="saveOrg">Save</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import api from '../../api.js'

export default {
  name: 'OrganizationList',
  data() {
    return {
      pageSize: 10,
      total: 0,
      loading: false,
      organizations: [],
      keyword: '',
      showDialog: false,
      isCreate: true,
      currentOrg: {
        name: '',
        slug: '',
        description: '',
        logo: '',
      },
      activeTab: 'basic',
      adminSearchKeyword: '',
      selectedUser: null,
      orgAdmins: [],
      loadingAdmins: false,
      creatingUser: false,
      newUserForm: {
        username: '',
        real_name: '',
        email: '',
        password: ''
      }
    }
  },
  computed: {
    dialogTitle() {
      return this.isCreate ? 'Create New Organization' : 'Edit Organization'
    }
  },
  mounted() {
    this.getOrganizations(1)
  },
  methods: {
    getOrganizations(page) {
      this.loading = true
      api.getOrganizationList((page - 1) * this.pageSize, this.pageSize, this.keyword).then(res => {
        let data = res.data.data
        if (Array.isArray(data)) {
          this.organizations = data
          this.total = data.length
        } else {
          this.organizations = data.results || []
          this.total = data.total || 0
        }
        this.loading = false
      }).catch(() => {
        this.loading = false
      })
    },
    openCreateDialog() {
      this.isCreate = true
      this.activeTab = 'basic'
      this.currentOrg = { name: '', slug: '', description: '', logo: '' }
      this.showDialog = true
    },
    openEditDialog(org) {
      this.isCreate = false
      this.activeTab = 'basic'
      this.currentOrg = JSON.parse(JSON.stringify(org))
      this.orgAdmins = []
      this.selectedUser = null
      this.adminSearchKeyword = ''
      this.showDialog = true
      this.loadOrgAdmins()
    },
    saveOrg() {
      let func = this.isCreate ? api.createOrganization : api.editOrganization
      func(this.currentOrg).then(res => {
        this.$success('Success')
        this.showDialog = false
        this.getOrganizations(1)
      }).catch(() => {
        this.loading = false
      })
    },
    deleteOrg(id) {
      this.$confirm('Are you sure you want to delete this organization? This will also delete all associated batches and students.', 'Warning', {
        type: 'warning'
      }).then(() => {
        api.deleteOrganization(id).then(res => {
          this.$success('Deleted')
          this.getOrganizations(1)
        }).catch(() => {
          this.loading = false
        })
      })
    },
    // --- Admin Management ---
    loadOrgAdmins() {
      if (!this.currentOrg.id) return
      this.loadingAdmins = true
      api.getOrgAdmins(this.currentOrg.id).then(res => {
        this.orgAdmins = res.data.data || []
        this.loadingAdmins = false
      }).catch(() => {
        this.loadingAdmins = false
      })
    },
    searchUsers(queryString, cb) {
      if (!queryString || queryString.length < 2) {
        cb([])
        return
      }
      api.searchUsersForAdmin(queryString).then(res => {
        cb(res.data.data || [])
      }).catch(() => {
        cb([])
      })
    },
    handleUserSelect(item) {
      this.selectedUser = item
    },
    appointSelectedUser() {
      if (!this.selectedUser) return
      api.appointOrgAdmin({
        organization_id: this.currentOrg.id,
        user_id: this.selectedUser.id
      }).then(res => {
        this.$success('Appointed successfully')
        this.adminSearchKeyword = ''
        this.selectedUser = null
        this.loadOrgAdmins()
      }).catch(() => {})
    },
    createAndAppoint() {
      let f = this.newUserForm
      if (!f.username || !f.email || !f.password) {
        this.$error('Username, email, and password are required')
        return
      }
      this.creatingUser = true
      api.appointOrgAdmin({
        organization_id: this.currentOrg.id,
        username: f.username,
        email: f.email,
        password: f.password,
        real_name: f.real_name
      }).then(res => {
        this.$success('User created & appointed as admin')
        this.newUserForm = { username: '', real_name: '', email: '', password: '' }
        this.creatingUser = false
        this.loadOrgAdmins()
      }).catch(() => {
        this.creatingUser = false
      })
    },
    removeAdmin(id) {
      this.$confirm('Remove this admin from the organization?', 'Warning', { type: 'warning' }).then(() => {
        api.removeOrgAdmin(id).then(res => {
          this.$success('Removed')
          this.loadOrgAdmins()
        }).catch(() => {})
      })
    }
  },
  watch: {
    keyword() {
      this.getOrganizations(1)
    }
  }
}
</script>

<style scoped lang="less">
.admin-management {
  padding: 10px 0;
}
</style>
