<template>
  <el-row type="flex" :gutter="20">
    <el-col :md="10" :lg="8">
      <el-card class="admin-info">
        <el-row :gutter="20">
          <el-col :span="10">
            <img class="avatar" :src="profile.avatar"/>
          </el-col>
          <el-col :span="14">
            <p class="admin-info-name">{{user.username}}</p>
            <p>{{user.admin_type}}</p>
          </el-col>
        </el-row>
        <hr/>
        <div class="last-info">
          <p class="last-info-title">{{$t('m.Last_Login')}}</p>
          <el-form label-width="80px" class="last-info-body">
            <el-form-item label="Time:">
              <span>{{session.last_activity | localtime}}</span>
            </el-form-item>
            <el-form-item label="IP:">
              <span>{{session.ip}}</span>
            </el-form-item>
            <el-form-item label="OS">
              <span>{{os}}</span>
            </el-form-item>
            <el-form-item label="Browser:">
              <span>{{browser}}</span>
            </el-form-item>
          </el-form>
        </div>
      </el-card>
      <panel :title="$t('m.System_Overview')" v-if="isSuperAdmin">
        <p>{{$t('m.DashBoardJudge_Server')}}:  {{infoData.judge_server_count}}</p>
        <p>{{$t('m.HTTPS_Status')}}:
          <el-tag :type="https ? 'success' : 'danger'" size="small">
            {{ https ? 'Enabled' : 'Disabled'}}
          </el-tag>
        </p>
        <p>{{$t('m.Force_HTTPS')}}:
          <el-tag :type="forceHttps ? 'success' : 'danger'" size="small">
            {{forceHttps ? 'Enabled' : 'Disabled'}}
          </el-tag>
        </p>
        <p>{{$t('m.CDN_HOST')}}:
          <el-tag :type="cdn ? 'success' : 'warning'" size="small">
            {{cdn ? cdn : 'Not Use'}}
          </el-tag>
        </p>
      </panel>
    </el-col>

    <el-col :md="14" :lg="16" v-if="isSuperAdmin">
      <div class="info-container">
        <info-card color="#909399" icon="el-icon-fa-users" message="Total Users" iconSize="30px" class="info-item"
                   :value="infoData.user_count"></info-card>
        <info-card color="#67C23A" icon="el-icon-fa-list" message="Today Submissions" class="info-item"
                   :value="infoData.today_submission_count"></info-card>
        <info-card color="#409EFF" icon="el-icon-fa-trophy" message="Recent Contests" class="info-item"
                   :value="infoData.recent_contest_count"></info-card>
      </div>

      <!-- Security Activity Feed -->
      <panel style="margin-top: 5px">
        <span slot="title">
          <i class="el-icon-fa-shield"></i> Security Activity Feed
          <el-tag size="mini" type="success" style="margin-left: 8px">Live</el-tag>
          <el-select v-model="activityFilter" size="mini" style="width: 120px; margin-left: 10px;">
            <el-option label="All Activity" value="all"></el-option>
            <el-option label="Logins Only" value="login"></el-option>
            <el-option label="Changes Only" value="changes"></el-option>
          </el-select>
        </span>
        <div class="activity-feed" v-loading="loadingLogs">
          <div v-if="filteredLogs.length === 0" class="no-activity">
            No recent activity
          </div>
          <div v-for="log in filteredLogs" :key="log.id" class="activity-item" :class="{'activity-login': isLoginAction(log.action)}">
            <div class="activity-icon" :class="getActionClass(log.action)">
              <i :class="getActionIcon(log.action)"></i>
            </div>
            <div class="activity-content">
              <div class="activity-header">
                <span class="activity-actor">{{ log.actor }}</span>
                <span class="activity-action" :class="getActionTextClass(log.action)">{{ log.action }}</span>
                <span class="activity-model">{{ log.model }}</span>
              </div>
              <div class="activity-object">{{ log.object_repr }}</div>
              <div class="activity-meta">
                <span class="activity-time">
                  <i class="el-icon-time"></i> {{ formatTime(log.timestamp) }}
                </span>
                <span v-if="log.ip_address" class="activity-ip">
                  <i class="el-icon-fa-map-marker"></i> {{ log.ip_address }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </panel>
    </el-col>
  </el-row>
</template>


<script>
  import { mapGetters } from 'vuex'
  import browserDetector from 'browser-detect'
  import InfoCard from '@admin/components/infoCard.vue'
  import api from '@admin/api'

  function normalizeStaticCdnHost(value) {
    const host = value ? String(value).trim() : ''
    if (!host || host.includes('__STATIC_CDN_HOST__')) {
      return ''
    }
    return host.replace(/^\/+/, '').replace(/\/+$/, '')
  }

  export default {
    name: 'dashboard',
    components: {
      InfoCard
    },
    data () {
      return {
        infoData: {
          user_count: 0,
          recent_contest_count: 0,
          today_submission_count: 0,
          judge_server_count: 0,
          env: {}
        },
        session: {},
        auditLogs: [],
        loadingLogs: true,
        pollInterval: null,
        activityFilter: 'all'
      }
    },
    mounted () {
      api.getDashboardInfo().then(resp => {
        this.infoData = resp.data.data
      }, () => {
      })
      api.getSessions().then(resp => {
        this.parseSession(resp.data.data)
      }, () => {
      })
      this.fetchAuditLogs()
      // Poll for updates every 30 seconds
      this.pollInterval = setInterval(() => {
        this.fetchAuditLogs()
      }, 30000)
    },
    beforeDestroy () {
      if (this.pollInterval) {
        clearInterval(this.pollInterval)
      }
    },
    methods: {
      parseSession (sessions) {
        let session = sessions[0]
        if (sessions.length > 1) {
          session = sessions.filter(s => !s.current_session).sort((a, b) => {
            return a.last_activity < b.last_activity
          })[0]
        }
        this.session = session
      },
      fetchAuditLogs () {
        api.getAuditLogs(30, 0).then(resp => {
          this.loadingLogs = false
          if (resp.data.data && resp.data.data.entries) {
            this.auditLogs = resp.data.data.entries
          }
        }, () => {
          this.loadingLogs = false
        })
      },
      isLoginAction (action) {
        return ['Login', 'Logout', 'Login Failed'].includes(action)
      },
      getActionClass (action) {
        const classes = {
          'Created': 'action-create',
          'Updated': 'action-update',
          'Deleted': 'action-delete',
          'Login': 'action-login',
          'Logout': 'action-logout',
          'Login Failed': 'action-danger'
        }
        return classes[action] || 'action-default'
      },
      getActionTextClass (action) {
        if (action === 'Login Failed') return 'text-danger'
        if (action === 'Deleted') return 'text-danger'
        if (action === 'Login') return 'text-success'
        return ''
      },
      getActionIcon (action) {
        const icons = {
          'Created': 'el-icon-fa-plus',
          'Updated': 'el-icon-fa-pencil',
          'Deleted': 'el-icon-fa-trash',
          'Login': 'el-icon-fa-sign-in',
          'Logout': 'el-icon-fa-sign-out',
          'Login Failed': 'el-icon-fa-ban'
        }
        return icons[action] || 'el-icon-fa-info'
      },
      formatTime (timestamp) {
        const date = new Date(timestamp)
        const now = new Date()
        const diff = (now - date) / 1000

        if (diff < 60) return 'Just now'
        if (diff < 3600) return Math.floor(diff / 60) + ' min ago'
        if (diff < 86400) return Math.floor(diff / 3600) + ' hours ago'
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
      }
    },
    computed: {
      ...mapGetters(['profile', 'user', 'isSuperAdmin']),
      cdn () {
        return normalizeStaticCdnHost(this.infoData.env.STATIC_CDN_HOST)
      },
      https () {
        return document.URL.slice(0, 5) === 'https'
      },
      forceHttps () {
        return this.infoData.env.FORCE_HTTPS
      },
      browser () {
        let b = browserDetector(this.session.user_agent)
        if (b.name && b.version) {
          return b.name + ' ' + b.version
        } else {
          return 'Unknown'
        }
      },
      os () {
        let b = browserDetector(this.session.user_agent)
        return b.os ? b.os : 'Unknown'
      },
      filteredLogs () {
        if (this.activityFilter === 'all') {
          return this.auditLogs
        } else if (this.activityFilter === 'login') {
          return this.auditLogs.filter(log => this.isLoginAction(log.action))
        } else {
          return this.auditLogs.filter(log => !this.isLoginAction(log.action))
        }
      }
    }
  }
</script>

<style lang="less">
  .admin-info {
    margin-bottom: 20px;
    &-name {
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 10px;
      color: #409EFF;
    }
    .avatar {
      max-width: 100%;
    }
    .last-info {
      &-title {
        font-size: 16px;
      }
      &-body {
        .el-form-item {
          margin-bottom: 5px;
        }
      }
    }
  }

  .info-container {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    .info-item {
      flex: 1 0 auto;
      min-width: 200px;
      margin-bottom: 10px;
    }
  }

  .activity-feed {
    max-height: 450px;
    overflow-y: auto;
  }

  .no-activity {
    text-align: center;
    color: #909399;
    padding: 40px;
  }

  .activity-item {
    display: flex;
    padding: 12px 0;
    border-bottom: 1px solid #ebeef5;

    &:last-child {
      border-bottom: none;
    }

    &.activity-login {
      background: rgba(64, 158, 255, 0.03);
    }
  }

  .activity-icon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 12px;
    flex-shrink: 0;

    i {
      color: #fff;
      font-size: 14px;
    }

    &.action-create {
      background: #67C23A;
    }
    &.action-update {
      background: #E6A23C;
    }
    &.action-delete {
      background: #F56C6C;
    }
    &.action-login {
      background: #409EFF;
    }
    &.action-logout {
      background: #909399;
    }
    &.action-danger {
      background: #F56C6C;
    }
    &.action-default {
      background: #909399;
    }
  }

  .activity-content {
    flex: 1;
    min-width: 0;
  }

  .activity-header {
    margin-bottom: 4px;

    .activity-actor {
      font-weight: 600;
      color: #303133;
    }
    .activity-action {
      color: #606266;
      margin: 0 4px;

      &.text-danger {
        color: #F56C6C;
        font-weight: 600;
      }
      &.text-success {
        color: #67C23A;
      }
    }
    .activity-model {
      background: #f0f2f5;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 12px;
      color: #606266;
    }
  }

  .activity-object {
    color: #303133;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .activity-meta {
    display: flex;
    gap: 16px;
    margin-top: 4px;
  }

  .activity-time, .activity-ip {
    font-size: 12px;
    color: #909399;

    i {
      margin-right: 4px;
    }
  }

  .activity-ip {
    color: #606266;
    font-family: monospace;
  }
</style>
