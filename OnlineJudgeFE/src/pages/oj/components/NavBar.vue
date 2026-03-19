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
              <FlameIcon :size="20" style="vertical-align: middle; margin-right: 4px;" /> {{ $t('m.NavProblems') }}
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
              <Button type="primary" class="login-btn" @click="handleBtnClick('login')">{{ $t('m.Login') }}
              </Button>
              <Button v-if="website.allow_register" type="ghost" class="register-btn"
                @click="handleBtnClick('register')">{{
                  $t('m.Register') }}</Button>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- Custom Auth Overlay -->
    <transition name="fade">
      <div v-if="modalVisible" class="auth-overlay" @click.self="closeModal">
        <!-- Circuit Background Aesthetics -->
        <div class="circuit-bg">
          <div class="circuit-line c1"></div>
          <div class="circuit-line c2"></div>
          <div class="circuit-line c3"></div>
          <div class="circuit-line c4"></div>
          <div class="circuit-node n1"></div>
          <div class="circuit-node n2"></div>
          <div class="circuit-node n3"></div>
          <div class="circuit-node n4"></div>
        </div>

        <div class="auth-card-wrapper">
          <div class="auth-card">
            <!-- Close Button -->
            <div class="close-btn" @click="closeModal">
              <Icon type="close-round"></Icon>
            </div>
            <!-- Dynamic Form Component -->
            <component :is="modalStatus.mode"></component>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import login from '@oj/views/user/Login'
import register from '@oj/views/user/Register'
import NotificationBell from './NotificationBell.vue'
import api from '@oj/api'

export default {
  components: {
    login,
    register,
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
    ...mapActions(['getProfile', 'changeModalStatus']),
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

.auth-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 10000;
  background: rgba(2, 4, 8, 0.75);
  backdrop-filter: blur(12px) saturate(180%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  animation: overlayFadeIn 0.4s ease-out;
}

@keyframes overlayFadeIn {
  from {
    opacity: 0;
    backdrop-filter: blur(0px);
  }

  to {
    opacity: 1;
    backdrop-filter: blur(12px) saturate(180%);
  }
}

.circuit-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;

  .circuit-line {
    position: absolute;
    background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.2), transparent);
  }

  .circuit-node {
    position: absolute;
    width: 4px;
    height: 4px;
    background: @nexus-primary;
    border-radius: 50%;
    box-shadow: 0 0 15px @nexus-primary;
    opacity: 0.6;
  }

  // Top Right
  .c1 {
    top: 20%;
    right: 0;
    width: 300px;
    height: 1px;
  }

  .n1 {
    top: 20%;
    right: 300px;
  }

  // Bottom Left
  .c2 {
    bottom: 20%;
    left: 0;
    width: 300px;
    height: 1px;
  }

  .n2 {
    bottom: 20%;
    left: 300px;
  }

  // Top Left
  .c3 {
    top: 30%;
    left: 0;
    width: 200px;
    height: 1px;
  }

  .n3 {
    top: 30%;
    left: 200px;
  }

  // Bottom Right
  .c4 {
    bottom: 30%;
    right: 0;
    width: 200px;
    height: 1px;
  }

  .n4 {
    bottom: 30%;
    right: 200px;
  }
}

.auth-card-wrapper {
  position: relative;
  z-index: 10;

  .auth-card {
    width: 440px;
    background: rgba(9, 9, 11, 0.8);
    backdrop-filter: blur(24px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 32px;
    padding: 32px;
    box-shadow:
      0 30px 60px rgba(0, 0, 0, 0.6),
      inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    position: relative;
    overflow: hidden;
    animation: cardEntrance 0.5s cubic-bezier(0.16, 1, 0.3, 1);

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.3), transparent);
    }

    .close-btn {
      position: absolute;
      top: 24px;
      right: 24px;
      color: rgba(255, 255, 255, 0.3);
      cursor: pointer;
      font-size: 24px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.03);

      &:hover {
        color: white;
        background: rgba(255, 255, 255, 0.1);
        transform: rotate(90deg);
      }
    }
  }
}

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
