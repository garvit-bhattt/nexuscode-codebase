<template>
  <div class="notification-bell">
    <Dropdown trigger="click" placement="bottom-end" @on-visible-change="handleDropdownChange">
      <div class="bell-container">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Alert Radar Sigil -->
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2" opacity="0.4"/>
          <path d="M12 3V21M3 12H21" stroke="currentColor" stroke-width="0.5" opacity="0.2"/>
          <path d="M12 12L18 6" stroke="currentColor" stroke-width="2" stroke-linecap="square">
            <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="4s" repeatCount="indefinite"/>
          </path>
          <rect x="15" y="5" width="2" height="2" fill="currentColor"/>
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
          <div v-for="notification in notifications" :key="notification.id" class="notification-item"
            :class="{ unread: !notification.is_read }" @click="handleNotificationClick(notification)">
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
              <Icon type="ios-close-circle-outline" size="18" class="delete-btn"
                @click="deleteNotification(notification.id)" />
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

<style lang="less" scoped>
@import '../../../styles/theme.less';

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
  width: 380px;
  max-height: 500px;
  overflow: hidden;
  background: var(--nexus-surface) !important;
  backdrop-filter: blur(20px) saturate(180%);
  border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
  border-radius: 0px !important;
  box-shadow: var(--nexus-shadow-brutal) !important;
  margin-top: 12px;
  animation: dropdownEntrance 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes dropdownEntrance {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.02);

  .title {
    font-weight: 700;
    color: #ffffff;
    font-size: 15px;
    letter-spacing: 0.5px;
  }

  .mark-read {
    font-size: 12px;
    color: @nexus-primary;
    background: rgba(74, 222, 128, 0.1);
    padding: 4px 10px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
      background: rgba(74, 222, 128, 0.2);
      transform: translateY(-1px);
    }
  }
}

.notification-loading,
.notification-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 40px;
  color: rgba(255, 255, 255, 0.4);

  :deep(.ivu-spin) {
    color: @nexus-primary;
  }

  p {
    margin-top: 16px;
    font-size: 14px;
    font-weight: 500;
  }
}

.notification-list {
  max-height: 380px;
  overflow-y: auto;
  padding: 8px;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;

    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  }
}

.notification-item {
  display: flex;
  align-items: center;
  padding: 12px 14px;
  margin-bottom: 4px;
  cursor: pointer;
  border-radius: 12px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  border: var(--nexus-border-width) solid transparent;

  &:last-child {
    margin-bottom: 0;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.05);
  }

  &.unread {
    background: rgba(74, 222, 128, 0.04);

    &::before {
      content: '';
      position: absolute;
      left: 6px;
      width: 6px;
      height: 6px;
      background: @nexus-primary;
      border-radius: 50%;
      box-shadow: 0 0 10px @nexus-primary;
    }

    &:hover {
      background: rgba(74, 222, 128, 0.08);
    }
  }
}

.notification-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  margin-right: 14px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

  .icon-emoji {
    font-size: 18px;
    filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.1));
  }
}

.notification-content {
  flex: 1;
  min-width: 0;

  .notification-message {
    color: rgba(255, 255, 255, 0.9);
    font-size: 13px;
    line-height: 1.5;
    margin: 0;
    font-weight: 500;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .notification-time {
    color: rgba(255, 255, 255, 0.35);
    font-size: 11px;
    margin-top: 4px;
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
}

.notification-actions {
  flex-shrink: 0;
  margin-left: 12px;
  opacity: 0;
  transform: translateX(5px);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  .delete-btn {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: rgba(248, 113, 113, 0.1);
    color: #F87171;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: #F87171;
      color: white;
      transform: scale(1.1);
    }
  }
}

.notification-item:hover .notification-actions {
  opacity: 1;
  transform: translateX(0);
}

.notification-footer {
  padding: 12px 16px;
  text-align: center;
  border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.02);

  a {
    color: @nexus-primary;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    display: inline-block;
    padding: 6px 16px;
    border-radius: 8px;

    &:hover {
      background: rgba(74, 222, 128, 0.1);
      transform: translateY(-1px);
    }
  }
}
</style>
