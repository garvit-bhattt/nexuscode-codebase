<template>
  <div class="nav-bar-wrapper">
    <div id="header">
      <div class="glass-nav">
        <div class="nav-brand cursor-pointer" @click="goToLanding">
          <span class="nav-name">NEXUSCODE</span>
        </div>

        <div class="nav-links">
          <Menu mode="horizontal" :active-name="activeMenu" @on-select="handleRoute" class="custom-menu">
            <Menu-item name="/problem">
              <FlameIcon :size="20" style="vertical-align: middle; margin-right: 4px;" /> Problems
            </Menu-item>
            <Menu-item name="/contest">
              <TrophyIcon :size="22" style="vertical-align: middle; margin-right: 4px;" /> {{ $t('m.Contests') }}
            </Menu-item>
            <Menu-item v-if="isSuperAdmin" name="/status" :disabled="contestLocked">
              <Icon type="ios-pulse-strong"></Icon> {{ $t('m.NavStatus') }}
            </Menu-item>
            <Menu-item name="/discussions" :disabled="contestLocked">
              <DiscussionIcon :size="20" style="vertical-align: middle; margin-right: 4px;" /> Discussions
            </Menu-item>
            <Menu-item v-if="isAdminRole" name="admin">
              <Icon type="ios-gear"></Icon> Admin Panel
            </Menu-item>
            <template v-if="isSuperAdmin">
              <Submenu name="rank">
                <template slot="title">
                  <Icon type="podium"></Icon> {{ $t('m.Rank') }}
                </template>
                <Menu-item name="/acm-rank">{{ $t('m.ACM_Rank') }}</Menu-item>
                <Menu-item name="/oi-rank">{{ $t('m.OI_Rank') }}</Menu-item>
              </Submenu>
              <Submenu name="about">
                <template slot="title">
                  <Icon type="information-circled"></Icon> {{ $t('m.About') }}
                </template>
                <Menu-item name="/about">{{ $t('m.Judger') }}</Menu-item>
                <Menu-item name="/FAQ">{{ $t('m.FAQ') }}</Menu-item>
              </Submenu>
            </template>
          </Menu>
        </div>

        <div class="user-section">
          <Tooltip content="Reset Workspace Layout" v-if="isProblemPage" placement="bottom">
            <div class="nav-icon-btn" @click="resetWorkspace">
              <Icon type="md-refresh" :size="20" />
            </div>
          </Tooltip>
          <template v-if="isAuthenticated">
            <NotificationBell />
            <div class="streak-badge" title="Current Streak">
              🔥 {{ streak }}
            </div>
            <div class="user-dropdown" @click="handleRoute('/dashboard')">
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
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import NotificationBell from './NotificationBell.vue'
import api from '@oj/api'

export default {
  components: {
    NotificationBell,
    TrophyIcon: () => import('@oj/components/TrophyIcon.vue'),
    FlameIcon: () => import('@oj/components/FlameIcon.vue'),
    DiscussionIcon: () => import('@oj/components/DiscussionIcon.vue')
  },
  data() {
    return {
      streak: 0
    }
  },
  mounted() {
    this.getProfile()
    localStorage.setItem('theme', 'dark')

    if (this.isAuthenticated) {
      this.calculateStreak()
    }
  },
  methods: {
    ...mapActions(['getProfile', 'changeModalStatus', 'updateProblemSettings', 'resetLayout']),
    closeModal() {
      this.changeModalStatus({ visible: false })
    },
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
    resetWorkspace() {
      this.$store.dispatch('resetLayout')
      this.$Message.success('Workspace layout restored')
    },
    goToLanding() {
      window.location.href = 'https://nexuscode.codes/'
    },
    handleRoute(route) {
      if (route === 'landing') {
        this.goToLanding()
        return
      }
      const contest = this.$store.state.contest && this.$store.state.contest.contest
      const officialStatus = contest && contest.status !== undefined ? (contest.status + '') : null
      if (this.$store.state.contest && this.$store.state.contest.started && this.contestStatus === '0' && officialStatus !== '-1') {
        if (route && route.indexOf('/status') === 0) {
          this.$Message.warning('During the contest, open Submissions from the problem page only.')
          return
        }
        if (route && !route.startsWith('/contest/')) {
          this.$Message.warning('Contest in progress. Navigation is limited.')
          return
        }
      }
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
    }
  },
  computed: {
    ...mapGetters(['website', 'modalStatus', 'user', 'isAuthenticated', 'isAdminRole', 'isSuperAdmin', 'profile', 'contestStatus']),
    activeMenu() {
      return '/' + this.$route.path.split('/')[1]
    },
    contestLocked() {
      return this.$store.state.contest && this.$store.state.contest.started && this.contestStatus === '0'
    },
    isProblemPage() {
      // Robust path checking to cover all problem and contest-problem scenarios
      return this.$route.path.indexOf('/problem/') !== -1 ||
        this.$route.path.indexOf('/nexuscode/') !== -1 ||
        this.$route.name === 'problem-details' ||
        this.$route.name === 'contest-problem-details'
    },
    modalVisible: {
      get() {
        return this.modalStatus.visible
      },
      set(value) {
        this.changeModalStatus({ visible: value })
      }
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

@keyframes cardEntrance {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
  }

  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}

#header {
  display: contents;

  .glass-nav {
    position: fixed;
    top: 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;
    width: calc(100% - 32px);
    max-width: 1200px; /* Wider than maintenance to fit menus */
    background: rgba(3, 7, 18, 0.7);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 9999px;
    padding: 8px 32px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex !important;
    align-items: center;
    justify-content: space-between;
    height: 70px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);

    &:hover {
      border-color: rgba(255, 255, 255, 0.12);
    }
  }

  .nav-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
    margin-right: 40px;
  }

  .nav-logo {
    width: 32px;
    height: 32px;
    color: var(--nexus-warning);
    transition: color 0.3s ease;
  }

  .nav-name {
    font-weight: 800;
    font-size: 1rem;
    letter-spacing: 0.08em;
    background: linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.7) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .nav-links {
    flex: 1 1 auto;
    display: flex;
    justify-content: center;
    min-width: 0;

    .custom-menu {
      background: transparent;
      box-shadow: none;

      &:after {
        display: none !important;
      }
    }
  }

  .user-section {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 12px;

    .nav-icon-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      cursor: pointer;
      color: rgba(255, 255, 255, 0.7);
      transition: all 0.2s;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
      }
    }


    .streak-badge {
      display: flex;
      align-items: center;
      font-size: 14px;
      font-weight: 600;
      color: #ff9500;
      background: rgba(255, 149, 0, 0.1);
      padding: 4px 10px;
      border-radius: 12px;
      cursor: help;
      transition: all 0.2s;

      &:hover {
        transform: scale(1.05);
        background: rgba(255, 149, 0, 0.2);
      }
    }

    .user-dropdown {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 4px 12px;
      border-radius: 20px;
      transition: all 0.2s;

      &:hover {
        background: @nexus-hover;
      }

      .nav-avatar {
        background-color: @nexus-primary;
      }

      .username {
        font-size: 14px;
        font-weight: 600;
        color: @nexus-text-primary;
      }
    }

    .auth-buttons {
      display: flex;
      gap: 10px;

      .login-btn {
        border-radius: 20px;
        padding: 6px 18px;
      }

      .register-btn {
        border-radius: 20px;
        padding: 6px 18px;
      }
    }
  }
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
}
</style>

<style lang="less">
@import '../../../styles/theme.less';

/* Override iview menu styles to fit the glass pill */
.custom-menu.ivu-menu-horizontal {
  height: 40px !important;
  line-height: 40px !important;
}

.custom-menu .ivu-menu-item,
.custom-menu .ivu-menu-submenu-title {
  padding: 0 16px !important;
  font-family: 'Playfair Display', serif;
  /* Legendary Header Font */
  font-size: 14px !important;
  font-weight: 600;
  color: #FFFFFF !important;
  /* Pure White */
  transition: all 0.2s;
}

.custom-menu .ivu-menu-item:hover,
.custom-menu .ivu-menu-submenu-title:hover {
  color: @nexus-primary !important;
  /* Sapphire Blue Hover */
  border-bottom: none !important;
  background: transparent !important;
  text-shadow: 0 0 10px rgba(59, 130, 246, 0.4);
}

.custom-menu .ivu-menu-item-active,
.custom-menu .ivu-menu-item-selected {
  color: white !important;
  border-bottom: 2px solid @nexus-primary !important;
  background: transparent !important;
}
</style>
