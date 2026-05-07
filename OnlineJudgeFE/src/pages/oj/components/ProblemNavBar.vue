<template>
  <div class="problem-nav-container">
    <div class="nav-bar-wrapper">
      <div id="header">
        <div class="glass-nav">
          <div v-if="isContestMode" style="font-weight: 800; font-size: 1.4rem; color: white; padding-right: 24px; cursor: default; user-select: none; pointer-events: none;">
            N
          </div>
          <div v-else class="nav-brand cursor-pointer" @click="handleRoute('/')">
            <span class="nav-name">N</span>
          </div>

          <div class="nav-left-actions">
            <Tooltip content="Problem List" placement="bottom">
              <button class="problem-list-btn" @click="toggleDrawer">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="3" y1="6" x2="15" y2="6"></line>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="18" x2="11" y2="18"></line>
                </svg>
              </button>
            </Tooltip>

            <div class="nav-divider"></div>

            <Tooltip content="Previous Problem" placement="bottom">
              <button class="control-btn" @click="goPrevious">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
            </Tooltip>
            <Tooltip content="Shuffle" placement="bottom">
              <button v-if="!isContestMode" class="control-btn shuffle" @click="goRandom">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
                  <path d="m18 2 4 4-4 4" />
                  <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" />
                  <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" />
                  <path d="m18 14 4 4-4 4" />
                </svg>
              </button>
            </Tooltip>
            <Tooltip content="Next Problem" placement="bottom">
              <button class="control-btn" @click="goNext">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </Tooltip>
          </div>



          <div class="user-section">
            <Tooltip content="Workspace Settings" placement="bottom">
              <div class="nav-icon-btn" @click="toggleWorkspaceSettings(true)">
                <Icon type="ios-gear" :size="20" />
              </div>
            </Tooltip>
            <Tooltip content="Keyboard Shortcuts" placement="bottom">
              <div class="nav-icon-btn" @click="shortcutsModalVisible = true">
                <Icon type="ios-keypad" :size="20" />
              </div>
            </Tooltip>
            <template v-if="isAuthenticated">
              <NotificationBell v-if="!isContestMode" />
              <div v-if="!isContestMode" class="streak-badge" title="Current Streak">
                🔥 {{ streak }}
              </div>
              <div class="user-dropdown" @click="!isContestMode && handleRoute('/dashboard')" :style="isContestMode ? 'cursor: default' : ''">
                <Avatar :src="profile.avatar" icon="person" size="small" class="nav-avatar"></Avatar>
                <span class="username">{{ user.username }}</span>
              </div>
            </template>
            <template v-else>
              <div class="auth-buttons">
                <Button type="primary" class="login-btn" @click="handleBtnClick('login')">{{ $t('m.Login') }}</Button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Keyboard Shortcuts Modal -->
    <transition name="settings-fade">
      <div v-if="shortcutsModalVisible" class="shortcuts-modal-overlay" @click.self="shortcutsModalVisible = false">
        <div class="shortcuts-modal-container">
          <div class="modal-header">
            <div class="header-left">
              <Icon type="ios-keypad" class="settings-icon" />
              <span class="modal-title">Keyboard Shortcuts</span>
            </div>
            <div class="esc-hint">ESC</div>
          </div>

          <div class="modal-content nexus-scrollbar">
            <div class="settings-list">
              <div class="setting-item">
                <div class="item-icon">
                  <Icon type="ios-play" />
                </div>
                <div class="item-info">
                  <span class="item-name">Run Code</span>
                  <span class="item-desc">Execute code against custom testcases</span>
                </div>
                <div class="item-shortcut">Ctrl/⌘ + '</div>
              </div>
              <div class="setting-item">
                <div class="item-icon">
                  <Icon type="ios-paperplane" />
                </div>
                <div class="item-info">
                  <span class="item-name">Submit Code</span>
                  <span class="item-desc">Submit solution to judge server</span>
                </div>
                <div class="item-shortcut">Ctrl/⌘ + Enter</div>
              </div>
              <div class="setting-item">
                <div class="item-icon">
                  <Icon type="code-working" />
                </div>
                <div class="item-info">
                  <span class="item-name">Format Code</span>
                  <span class="item-desc">Auto-format editor content</span>
                </div>
                <div class="item-shortcut">Shift + Alt + F</div>
              </div>
              <div class="setting-item">
                <div class="item-icon">
                  <Icon type="navicon" />
                </div>
                <div class="item-info">
                  <span class="item-name">Command Palette</span>
                  <span class="item-desc">Open Monaco command palette</span>
                </div>
                <div class="item-shortcut">F1</div>
              </div>
            </div>
          </div>
          
          <div class="modal-footer">
            <div class="footer-hint">
              <span class="key">ESC</span> to close
            </div>
            <div class="brand-badge">NEXUS v4.2</div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import api from '@oj/api'
import NotificationBell from './NotificationBell.vue'

export default {
  components: {
    NotificationBell
  },
  data() {
    return {
      loadingProblems: false,
      streak: 0,
      shortcutsModalVisible: false
    }
  },
  mounted() {
    this.getProfile()
    if (this.isAuthenticated) {
      this.calculateStreak()
    }
  },
  watch: {
    isAuthenticated(val) {
      if (val) {
        this.calculateStreak()
      }
    },
    shortcutsModalVisible(val) {
      if (val) {
        window.addEventListener('keydown', this.handleEsc)
      } else {
        window.removeEventListener('keydown', this.handleEsc)
      }
    }
  },
  methods: {
    handleEsc(e) {
      if (e.key === 'Escape') {
        this.shortcutsModalVisible = false
      }
    },
    ...mapActions(['getProfile', 'changeModalStatus', 'toggleProblemListDrawer', 'triggerRunCode', 'triggerSubmitCode', 'resetLayout', 'toggleWorkspaceSettings']),
    calculateStreak() {
      api.getSubmissionList(0, 500, { myself: 1, result: 0 }).then(res => {
        const submissions = res.data.data.results
        if (!submissions || submissions.length === 0) {
          this.streak = 0
          return
        }

        // Get unique days based on local browser time (consistent with ProblemList.vue)
        const uniqueDays = new Set()
        submissions.forEach(sub => {
          const date = new Date(sub.create_time)
          const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
          uniqueDays.add(dayKey)
        })

        const daysArray = Array.from(uniqueDays).map(key => {
          const parts = key.split('-')
          return new Date(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]))
        }).sort((a, b) => b - a)

        // Calculate streak from today backwards
        let streak = 0
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        for (let i = 0; i < daysArray.length; i++) {
          const checkDate = new Date(today)
          checkDate.setDate(checkDate.getDate() - i)
          checkDate.setHours(0, 0, 0, 0)

          const hasActivityOnDay = daysArray.some(d => {
            d.setHours(0, 0, 0, 0)
            return d.getTime() === checkDate.getTime()
          })

          if (hasActivityOnDay) {
            streak++
          } else if (i > 0) {
            // Break streak if we miss a day (but allow today to be empty)
            break
          }
        }
        this.streak = streak
      })
    },
    handleRoute(route) {
      if (route && route.indexOf('admin') < 0) {
        this.$router.push(route)
      } else {
        window.open('/admin/')
      }
    },
    handleBtnClick(mode) {
      this.changeModalStatus({
        visible: true,
        mode: mode
      })
    },
    fetchProblemList() {
      // Logic moved to backend. No longer need to fetch 5000 problems in frontend.
    },
    goPrevious() {
      if (this.navigationIds.prev_id) {
        if (this.isContestMode) {
          this.$router.push({ name: 'contest-problem-details', params: { contestID: this.contestID, problemID: this.navigationIds.prev_id } })
        } else {
          this.$router.push({ name: 'problem-details', params: { problemID: this.navigationIds.prev_id } })
        }
      } else {
        this.$Message.info('This is the first problem.')
      }
    },
    goNext() {
      if (this.navigationIds.next_id) {
        if (this.isContestMode) {
          this.$router.push({ name: 'contest-problem-details', params: { contestID: this.contestID, problemID: this.navigationIds.next_id } })
        } else {
          this.$router.push({ name: 'problem-details', params: { problemID: this.navigationIds.next_id } })
        }
      } else {
        this.$Message.info('This is the last problem.')
      }
    },
    goRandom() {
      api.pickone().then(res => {
        const randomId = res.data.data
        if (randomId) {
          this.$router.push({ name: 'problem-details', params: { problemID: randomId } })
        }
      })
    },
    toggleDrawer() {
      this.toggleProblemListDrawer(true)
    },
    handleRun() {
      this.triggerRunCode()
    },
    handleSubmit() {
      this.triggerSubmitCode()
    }
  },
  computed: {
    ...mapGetters(['website', 'modalStatus', 'user', 'isAuthenticated', 'isAdminRole', 'profile', 'navigationIds', 'problemRunning', 'problemSubmitting', 'problemType']),
    modalVisible: {
      get() {
        return this.modalStatus.visible
      },
      set(value) {
      if (value) {
        this.$router.push({
          name: 'login',
          query: { redirect: this.$route.fullPath }
        })
      }
      }
    },
    isContestMode() {
      return !!this.$route.params.contestID
    },
    contestID() {
      return this.$route.params.contestID
    },
    isProblemPage() {
      return this.$route.name === 'problem-details' || this.$route.name === 'contest-problem-details'
    }
  },
  watch: {
    isAuthenticated(val) {
      if (val) {
        this.calculateStreak()
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../../styles/theme.less';
#header {
  display: contents;

  .glass-nav {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    z-index: 9999;
    background: rgba(9, 9, 11, 0.85);
    backdrop-filter: blur(12px) saturate(180%);
    -webkit-backdrop-filter: blur(12px) saturate(180%);
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
    padding: 0 24px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex !important;
    align-items: center;
    justify-content: space-between;
    height: 52px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  }

  .nav-left-actions {
    display: flex;
    align-items: center;
    margin-right: auto;
    padding-left: 12px;
    gap: 4px;

    .nav-divider {
      width: 1px;
      height: 20px;
      background: rgba(255, 255, 255, 0.1);
      margin: 0 8px;
    }

    .problem-list-btn, .control-btn {
      background: transparent !important;
      border: var(--nexus-border-width) solid var(--nexus-border) !important;
      color: var(--nexus-text-secondary);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 6px;
      transition: var(--nexus-transition);
      box-shadow: none !important;

      &:hover {
        color: var(--nexus-text-primary);
        background: var(--nexus-surface-hover) !important;
        border-color: var(--nexus-border-hover) !important;
      }

      svg {
        transition: transform 0.2s;
      }

      &.shuffle:hover svg {
        transform: rotate(180deg);
      }
    }
  }

  .nav-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
    cursor: pointer;
  }

  .nav-logo {
    width: 32px;
    height: 32px;
    color: var(--nexus-warning);
    transition: color 0.3s ease;
  }

  .nav-name {
    font-weight: 800;
    font-size: 1.4rem;
    letter-spacing: 0;
    color: var(--nexus-text-primary);
  }





  .user-section {
    display: flex;
    align-items: center;
    gap: 12px;

    .streak-badge {
      display: flex;
      align-items: center;
      font-size: 14px;
      font-weight: 600;
      color: var(--nexus-warning);
      background: rgba(255, 255, 255, 0.02);
      border: var(--nexus-border-width) solid var(--nexus-border);
      padding: 4px 10px;
      border-radius: var(--nexus-radius);
      cursor: help;
      transition: var(--nexus-transition);

      &:hover {
        transform: scale(1.05);
        background: var(--nexus-surface-hover);
        border-color: var(--nexus-border-hover);
      }
    }

    .user-dropdown {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 4px 12px;
      border-radius: var(--nexus-radius-lg);
      border: var(--nexus-border-width) solid var(--nexus-border);
      background: rgba(255, 255, 255, 0.02);
      transition: var(--nexus-transition);

      &:hover {
        background: var(--nexus-surface-hover);
        border-color: var(--nexus-border-hover);
      }

      .nav-avatar {
        background-color: @nexus-primary;
      }

      .username {
        font-size: 14px;
        font-weight: 600;
        color: var(--nexus-text-primary);
      }
    }

    .auth-buttons {
      .login-btn {
        border-radius: var(--nexus-radius-lg);
        padding: 6px 18px;
      }
    }

    .nav-icon-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 6px;
      cursor: pointer;
      color: var(--nexus-text-secondary);
      border: var(--nexus-border-width) solid var(--nexus-border);
      transition: var(--nexus-transition);

      &:hover {
        background: var(--nexus-surface-hover);
        color: var(--nexus-text-primary);
        border-color: var(--nexus-border-hover);
        transform: translateY(-1px);
      }

      &:active {
        transform: scale(0.96);
      }
    }
  }
}

.shortcuts-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  z-index: 10001;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
}

.shortcuts-modal-container {
  width: 100%;
  max-width: 600px;
  background: var(--nexus-surface);
  border: var(--nexus-border-width) solid var(--nexus-border);
  border-radius: var(--nexus-radius-lg);
  box-shadow: var(--nexus-shadow);
  overflow: hidden;
  animation: modalEnter 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: transparent;
  border-bottom: var(--nexus-border-width) solid var(--nexus-border);

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--nexus-text-secondary);

    .settings-icon {
      font-size: 20px;
      color: var(--nexus-primary);
    }

    .modal-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
  }

  .esc-hint {
    font-size: 10px;
    font-weight: 800;
    color: var(--nexus-text-muted);
    padding: 2px 6px;
    background: var(--nexus-surface-hover);
    border: var(--nexus-border-width) solid var(--nexus-border);
    border-radius: var(--nexus-radius);
  }
}

.modal-content {
  max-height: 380px;
  overflow-y: auto;
  padding: 10px;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.setting-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-radius: 12px;
  gap: 16px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    background: var(--nexus-surface-hover);

    .item-icon {
      background: var(--nexus-surface);
      color: var(--nexus-primary);
      box-shadow: none;
    }
  }

  .item-icon {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
      background: var(--nexus-surface);
    border-radius: 10px;
    font-size: 20px;
      color: var(--nexus-text-muted);
      transition: var(--nexus-transition);
  }

  .item-info {
    flex: 1;
    display: flex;
    flex-direction: column;

    .item-name {
      font-size: 15px;
      font-weight: 600;
        color: var(--nexus-text-primary);
    }

    .item-desc {
      font-size: 12px;
        color: var(--nexus-text-secondary);
    }
  }

  .item-shortcut {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #475569;
    padding: 3px 8px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 6px;
  }
}

.modal-footer {
  padding: 14px 20px;
  background: rgba(255, 255, 255, 0.01);
  border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;

  .footer-hint {
    font-size: 11px;
    color: #475569;
    .key {
      color: #94a3b8;
      font-weight: 700;
    }
  }

  .brand-badge {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #3b82f6;
    text-transform: uppercase;
    opacity: 0.5;
  }
}

@keyframes modalEnter {
  from { opacity: 0; transform: translateY(-30px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.settings-fade-enter-active, .settings-fade-leave-active {
  transition: opacity 0.3s ease;
}
.settings-fade-enter, .settings-fade-leave-to {
  opacity: 0;
}
</style>
