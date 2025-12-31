<template>
  <div id="header">
    <div class="glass-nav">
      <div class="logo"><span>NEXUSCODE</span></div>

      <div class="nav-links">
        <Menu mode="horizontal" :active-name="activeMenu" @on-select="handleRoute" class="custom-menu">
          <Menu-item name="/">
            <Icon type="home"></Icon> {{ $t('m.Home') }}
          </Menu-item>
          <Menu-item name="/problem">
            <Icon type="ios-keypad"></Icon> {{ $t('m.NavProblems') }}
          </Menu-item>
          <Menu-item name="/contest">
            <Icon type="trophy"></Icon> {{ $t('m.Contests') }}
          </Menu-item>
          <Menu-item v-if="isAdminRole" name="/status" :disabled="contestLocked">
            <Icon type="ios-pulse-strong"></Icon> {{ $t('m.NavStatus') }}
          </Menu-item>
          <Menu-item name="/discussions" :disabled="contestLocked">
            <Icon type="chatbubble-working"></Icon> Discussions
          </Menu-item>
          <template v-if="isAdminRole">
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
        <Button type="ghost" class="theme-toggle-btn" shape="circle" @click="toggleTheme"
          :icon="isDarkMode ? 'ios-sunny' : 'ios-moon'" :title="isDarkMode ? 'Light Mode' : 'Dark Mode'">
        </Button>

        <template v-if="isAuthenticated">
          <NotificationBell />
          <div class="streak-badge" title="Current Streak">
            🔥 {{ streak }}
          </div>
          <div class="user-dropdown" @click="handleRoute('/user-home')">
            <Avatar :src="profile.avatar" icon="person" size="small" class="nav-avatar"></Avatar>
            <span class="username">{{ user.username }}</span>
          </div>
        </template>
        <template v-else>
          <div class="auth-buttons">
            <Button type="primary" class="login-btn" @click="handleBtnClick('login')">{{ $t('m.Login') }}</Button>
            <Button v-if="website.allow_register" type="ghost" class="register-btn"
              @click="handleBtnClick('register')">{{ $t('m.Register') }}</Button>
          </div>
        </template>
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
    NotificationBell
  },
  data() {
    return {
      isDarkMode: false,
      streak: 0
    }
  },
  mounted() {
    this.getProfile()
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      this.isDarkMode = true
      document.documentElement.classList.add('dark-mode')
      document.body.classList.add('dark-mode')
    }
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
        const dates = new Set()
        submissions.forEach(s => {
          const d = new Date(s.create_time)
          dates.add(d.toISOString().split('T')[0])
        })
        const sortedDates = Array.from(dates).sort().reverse()
        if (sortedDates.length === 0) return

        const today = new Date().toISOString().split('T')[0]
        const dRequest = new Date()
        dRequest.setDate(dRequest.getDate() - 1)
        const yesterday = dRequest.toISOString().split('T')[0]

        let streak = 0
        let currentCheck = today
        const mostRecent = sortedDates[0]

        if (mostRecent !== today && mostRecent !== yesterday) {
          this.streak = 0
          return
        }
        if (mostRecent === yesterday) {
          currentCheck = yesterday
        }

        for (let i = 0; i < sortedDates.length; i++) {
          if (sortedDates[i] === currentCheck) {
            streak++
            const d = new Date(currentCheck)
            d.setDate(d.getDate() - 1)
            currentCheck = d.toISOString().split('T')[0]
          } else {
            break
          }
        }
        this.streak = streak
      })
    },
    handleRoute(route) {
      if (this.$store.state.contest && this.$store.state.contest.started) {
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
    },
    toggleTheme() {
      this.isDarkMode = !this.isDarkMode
      if (this.isDarkMode) {
        document.documentElement.classList.add('dark-mode')
        document.body.classList.add('dark-mode')
        localStorage.setItem('theme', 'dark')
      } else {
        document.documentElement.classList.remove('dark-mode')
        document.body.classList.remove('dark-mode')
        localStorage.setItem('theme', 'light')
      }
    }
  },
  computed: {
    ...mapGetters(['website', 'modalStatus', 'user', 'isAuthenticated', 'isAdminRole', 'profile']),
    activeMenu() {
      return '/' + this.$route.path.split('/')[1]
    },
    contestLocked() {
      return this.$store.state.contest && this.$store.state.contest.started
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
@import '../../../styles/nexus-theme.less';

.auth-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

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
      background: linear-gradient(90deg, transparent, rgba(74, 222, 128, 0.2), transparent);
    }

    .circuit-node {
      position: absolute;
      width: 6px;
      height: 6px;
      background: @nexus-green;
      border-radius: 50%;
      box-shadow: 0 0 10px @nexus-green;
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
  }

  .auth-card {
    width: 420px;
    /* Fixed width for the card aesthetics */
    background: #09090b;
    /* Zinc 950 */
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    padding: 20px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05);
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    }

    .close-btn {
      position: absolute;
      top: 15px;
      right: 15px;
      color: #71717a;
      cursor: pointer;
      font-size: 20px;
      transition: color 0.2s;
      z-index: 20;

      &:hover {
        color: white;
      }
    }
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
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;
    width: calc(100% - 32px);
    background: rgba(2, 4, 8, 0.8);
    /* Deep Space Black */
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: 100px;
    padding: 8px 32px;
    transition: all 0.3s ease;
    display: flex !important;
    align-items: center;
    justify-content: space-between;
    height: 70px;
    /* Slightly taller for elegance */
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.05);
  }

  .logo {
    display: flex;
    align-items: center;
    margin-right: 40px;
    font-family: 'Playfair Display', serif;
    /* Legendary Header Font */
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.5px;
    color: white;

    span {
      color: white;
      text-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
      /* background: linear-gradient(135deg, @nexus-primary 0%, @nexus-secondary 100%); */
    }
  }

  .nav-links {
    flex: 1;
    display: flex;
    justify-content: center;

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
    gap: 12px;

    .theme-toggle-btn {
      color: @nexus-text-secondary;
      margin-right: 8px;

      &:hover {
        color: @nexus-accent;
        transform: rotate(360deg);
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
      margin-right: 12px;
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
@import '../../../styles/nexus-theme.less';

/* Override iview menu styles to fit the glass pill */
.custom-menu.ivu-menu-horizontal {
  height: 40px !important;
  line-height: 40px !important;
}

.custom-menu .ivu-menu-item,
.custom-menu .ivu-menu-submenu-title {
  padding: 0 16px !important;
  font-family: 'Space Mono', monospace;
  /* Developer Tech Font */
  font-size: 13px !important;
  font-weight: 500;
  color: #94A3B8;
  /* Muted Slate */
  transition: all 0.2s;
}

.custom-menu .ivu-menu-item:hover,
.custom-menu .ivu-menu-submenu-title:hover {
  color: @nexus-green !important;
  /* Neon Green Hover */
  border-bottom: none !important;
  background: transparent !important;
  text-shadow: 0 0 10px rgba(74, 222, 128, 0.4);
}

.custom-menu .ivu-menu-item-active,
.custom-menu .ivu-menu-item-selected {
  color: white !important;
  border-bottom: 2px solid @nexus-green !important;
  background: transparent !important;
}
</style>
