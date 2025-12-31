<template>
  <div class="notification-bell">
    <Dropdown trigger="click" placement="bottom-end" @on-visible-change="handleDropdownChange">
      <div class="bell-container">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        <span v-if="unreadCount > 0" class="badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
      </div>
      <DropdownMenu slot="list" class="notification-dropdown">
        <div class="notification-header">
          <span class="title">Notifications</span>
          <a v-if="unreadCount > 0" class="mark-read" @click.stop="markAllRead">Mark all read</a>
        </div>
        
        <div v-if="loading" class="notification-loading">
          <Spin />
        </div>
        
        <div v-else-if="notifications.length === 0" class="notification-empty">
          <Icon type="ios-notifications-off-outline" size="40" />
          <p>No notifications</p>
        </div>
        
        <div v-else class="notification-list">
          <div
            v-for="notification in notifications"
            :key="notification.id"
            class="notification-item"
            :class="{ unread: !notification.is_read }"
            @click="handleNotificationClick(notification)"
          >
            <div class="notification-icon">
              <span v-if="notification.notification_type === 'contest_scheduled'" class="icon-emoji">🏆</span>
              <span v-else-if="notification.notification_type === 'discussion_reply'" class="icon-emoji">💬</span>
              <span v-else-if="notification.notification_type === 'discussion_upvote'" class="icon-emoji">👍</span>
              <span v-else-if="notification.notification_type === 'reply_upvote'" class="icon-emoji">👍</span>
              <span v-else-if="notification.notification_type === 'post_viewed'" class="icon-emoji">👁️</span>
              <span v-else-if="notification.notification_type === 'reply_to_reply'" class="icon-emoji">↩️</span>
              <span v-else class="icon-emoji">🔔</span>
            </div>
            <div class="notification-content">
              <p class="notification-message">{{ notification.message }}</p>
              <span class="notification-time">{{ formatTime(notification.created_at) }}</span>
            </div>
            <div class="notification-actions" @click.stop>
              <Icon
                type="ios-close-circle-outline"
                size="18"
                class="delete-btn"
                @click="deleteNotification(notification.id)"
              />
            </div>
          </div>
        </div>
        
        <div v-if="hasMore" class="notification-footer">
          <a @click.stop="loadMore">Load more</a>
        </div>
      </DropdownMenu>
    </Dropdown>
  </div>
</template>

<script>
import api from '../api'
import notificationWS from '@/utils/notificationWebSocket'

export default {
  name: 'NotificationBell',
  data: function () {
    return {
      notifications: [],
      unreadCount: 0,
      unseenCount: 0,
      loading: false,
      hasMore: false,
      offset: 0,
      limit: 10,
      total: 0
    }
  },
  mounted: function () {
    this.fetchNotificationCount()
    this.setupWebSocket()
    
    // Poll for count every minute
    var self = this
    this.pollInterval = setInterval(function () {
      self.fetchNotificationCount()
    }, 60000)
  },
  beforeDestroy: function () {
    if (this.pollInterval) {
      clearInterval(this.pollInterval)
    }
    notificationWS.removeListener(this.handleWebSocketMessage)
  },
  methods: {
    setupWebSocket: function () {
      notificationWS.connect()
      notificationWS.addListener(this.handleWebSocketMessage)
    },
    handleWebSocketMessage: function (data) {
      var self = this
      if (data.type === 'new_notification') {
        // Add new notification to the top
        self.notifications.unshift(data.data)
        self.unreadCount++
        self.unseenCount++
        
        // Show a notification toast
        self.$Notice.info({
          title: 'New Notification',
          desc: data.data.message,
          duration: 5
        })
      }
    },
    fetchNotificationCount: function () {
      var self = this
      api.getNotificationCount().then(function (res) {
        self.unreadCount = res.data.data.unread_count
        self.unseenCount = res.data.data.unseen_count
      }).catch(function () {
        // Silent fail
      })
    },
    fetchNotifications: function () {
      var self = this
      self.loading = true
      
      api.getNotifications({
        offset: self.offset,
        limit: self.limit
      }).then(function (res) {
        if (self.offset === 0) {
          self.notifications = res.data.data.results || []
        } else {
          self.notifications = self.notifications.concat(res.data.data.results || [])
        }
        self.total = res.data.data.total || 0
        self.unreadCount = res.data.data.unread_count || 0
        self.unseenCount = res.data.data.unseen_count || 0
        self.hasMore = self.notifications.length < self.total
        self.loading = false
      }).catch(function () {
        self.loading = false
      })
    },
    handleDropdownChange: function (visible) {
      if (visible) {
        this.offset = 0
        this.fetchNotifications()
        
        // Mark as seen
        if (this.unseenCount > 0) {
          api.markNotificationsSeen()
          this.unseenCount = 0
        }
      }
    },
    handleNotificationClick: function (notification) {
      // Mark as read
      if (!notification.is_read) {
        var self = this
        api.markNotificationRead({ notification_id: notification.id }).then(function () {
          notification.is_read = true
          self.unreadCount = Math.max(0, self.unreadCount - 1)
        })
      }
      
      // Navigate to action URL
      if (notification.action_url) {
        this.$router.push(notification.action_url)
      }
    },
    markAllRead: function () {
      var self = this
      api.markNotificationRead({ mark_all: true }).then(function () {
        self.notifications.forEach(function (n) {
          n.is_read = true
        })
        self.unreadCount = 0
      })
    },
    deleteNotification: function (notificationId) {
      var self = this
      api.deleteNotification({ notification_id: notificationId }).then(function () {
        var index = self.notifications.findIndex(function (n) {
          return n.id === notificationId
        })
        if (index > -1) {
          var notification = self.notifications[index]
          if (!notification.is_read) {
            self.unreadCount = Math.max(0, self.unreadCount - 1)
          }
          self.notifications.splice(index, 1)
        }
      })
    },
    loadMore: function () {
      this.offset += this.limit
      this.fetchNotifications()
    },
    formatTime: function (timestamp) {
      if (!timestamp) return ''
      
      var date = new Date(timestamp)
      var now = new Date()
      var diff = now - date
      
      var seconds = Math.floor(diff / 1000)
      var minutes = Math.floor(seconds / 60)
      var hours = Math.floor(minutes / 60)
      var days = Math.floor(hours / 24)
      
      if (days > 7) {
        return date.toLocaleDateString()
      } else if (days > 0) {
        return days + 'd ago'
      } else if (hours > 0) {
        return hours + 'h ago'
      } else if (minutes > 0) {
        return minutes + 'm ago'
      } else {
        return 'Just now'
      }
    }
  }
}
</script>

<style lang="less" scoped>@import '../../../styles/nexus-theme.less';
.notification-bell {
  position: relative;
  cursor: pointer;
  margin-right: 15px;
}

.bell-container {
  position: relative;
  display: flex;
  align-items: center;
  padding: 5px;
  color: #e0e0e0;
  
  :deep(.ivu-icon) {
    color: #e0e0e0 !important;
    font-size: 22px !important;
  }
  
  &:hover {
    opacity: 0.8;
    color: #4fc3f7;
    
    :deep(.ivu-icon) {
      color: #4fc3f7 !important;
    }
  }
}

.badge {
  position: absolute;
  top: -2px;
  right: -5px;
  background: #ed4014;
  color: white;
  font-size: 10px;
  padding: 2px 5px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
  line-height: 1;
}

.notification-dropdown {
  width: 360px;
  max-height: 450px;
  overflow: hidden;
  background: #0D1117 !important;
  border: 1px solid #1F2937 !important;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #1F2937;
  background: transparent;
  
  .title {
    font-weight: 600;
    color: #ffffff;
    font-size: 14px;
  }
  
  .mark-read {
    font-size: 12px;
    color: #4ADE80;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      text-decoration: underline;
      color: #2ea043;
    }
  }
}

.notification-loading,
.notification-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #888;
  
  p {
    margin-top: 10px;
    font-size: 14px;
  }
}

.notification-list {
  max-height: 350px;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: #1a1a2e;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #4d4d6a;
    border-radius: 3px;
  }
}

.notification-item {
  display: flex;
  align-items: flex-start;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid #1F2937;
  
  &:hover {
    background: rgba(74, 222, 128, 0.06);
  }
  
  &.unread {
    background: rgba(74, 222, 128, 0.08);
    
    &:hover {
      background: rgba(74, 222, 128, 0.12);
    }
  }
}

.notification-icon {
  flex-shrink: 0;
  margin-right: 12px;
  
  .icon-emoji {
    font-size: 20px;
  }
}

.notification-content {
  flex: 1;
  min-width: 0;
  
  .notification-message {
    color: #ffffff;
    font-size: 13px;
    line-height: 1.4;
    margin: 0;
    word-break: break-word;
  }
  
  .notification-time {
    color: #9CA3AF;
    font-size: 11px;
    margin-top: 4px;
    display: block;
  }
}

.notification-actions {
  flex-shrink: 0;
  margin-left: 8px;
  opacity: 0;
  transition: opacity 0.2s;
  
  .delete-btn {
    color: #6B7280;
    cursor: pointer;
    transition: color 0.2s;
    
    &:hover {
      color: #F87171;
    }
  }
}

.notification-item:hover .notification-actions {
  opacity: 1;
}

.notification-footer {
  padding: 10px 16px;
  text-align: center;
  border-top: 1px solid #1F2937;
  background: rgba(3, 7, 18, 0.3);
  
  a {
    color: #4ADE80;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      text-decoration: underline;
      color: #2ea043;
    }
  }
}
</style>
