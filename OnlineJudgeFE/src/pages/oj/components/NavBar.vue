<template>
  <div class="nav-bar-wrapper" :class="{'scrolled': isScrolled}">
    <div id="header">
      <div class="glass-nav" :style="magneticStyles">
        <!-- Logo Section with Shimmer -->
        <div class="nav-brand cursor-pointer" @click="goToLanding" @mousemove="handleMagneticLogo" @mouseleave="resetMagneticLogo">
          <div class="logo-glow"></div>
          <span class="nav-name">NEXUSCODE</span>
        </div>

        <!-- Navigation Links with Sliding Pill -->
        <div class="nav-links-container">
          <div class="sliding-pill" :style="activePillStyles"></div>
          <div class="nav-item" 
               v-for="item in menuItems" 
               :key="item.name"
               :class="{'active': activeMenu === item.path, 'disabled': item.disabled && contestLocked}"
               @click="!item.disabled || !contestLocked ? handleRoute(item.path) : null">
            <div class="nav-icon-container">
              <span class="corner-tl"></span>
              <span class="corner-br"></span>
              <component :is="item.icon" :size="item.iconSize || 18" class="nav-icon" />
            </div>
            <span class="nav-label">{{ item.label }}</span>
          </div>
          
          <!-- Admin/Status items (Conditional) -->
          <div v-if="isAdminRole" class="nav-item" :class="{'active': activeMenu === '/status'}" @click="handleRoute('/status')">
            <div class="nav-icon-container">
              <span class="corner-tl"></span>
              <span class="corner-br"></span>
              <Icon type="ios-pulse-strong" :size="18" class="nav-icon"></Icon>
            </div>
            <span class="nav-label">Status</span>
          </div>
          <div v-if="isAdminRole" class="nav-item" :class="{'active': activeMenu === '/admin'}" @click="handleRoute('admin')">
            <div class="nav-icon-container">
              <span class="corner-tl"></span>
              <span class="corner-br"></span>
              <Icon type="ios-gear" :size="18" class="nav-icon"></Icon>
            </div>
            <span class="nav-label">Admin</span>
          </div>
        </div>

        <!-- User/Status Cluster -->
        <div class="user-status-cluster">
          <template v-if="isAuthenticated">
            <div class="cluster-actions">
              <NotificationBell />
              <div class="streak-pill" title="Current Streak">
                <span class="streak-icon">🔥</span>
                <span class="streak-count">{{ streak }}</span>
              </div>
            </div>
            <div class="profile-pill" @click="handleRoute('/dashboard')">
              <Avatar :src="profile.avatar" icon="person" size="small" class="nav-avatar"></Avatar>
              <span class="username">{{ user.username }}</span>
            </div>
          </template>
          <template v-else>
            <div class="auth-actions">
              <Button type="text" class="modern-reg-btn" @click="handleRoute('/register')">
                {{ $t('m.Register') }}
              </Button>
              <Button type="primary" class="modern-login-btn" @click="handleRoute('/login')">
                {{ $t('m.Login') }}
              </Button>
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
      streak: 0,
      isScrolled: false,
      logoMagnetic: { x: 0, y: 0 },
      menuItems: [
        { name: 'Problems', path: '/problem', icon: 'FlameIcon', label: 'Problems' },
        { name: 'Contests', path: '/contest', icon: 'TrophyIcon', label: 'Contests' },
        { name: 'Discussions', path: '/discussions', icon: 'DiscussionIcon', label: 'Community' }
      ]
    }
  },
  mounted() {
    this.getProfile()
    if (this.isAuthenticated) {
      this.calculateStreak()
    }
    window.addEventListener('scroll', this.handleScroll)
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this.handleScroll)
  },
  methods: {
    ...mapActions(['getProfile']),
    handleScroll() {
      this.isScrolled = window.scrollY > 20
    },
    handleMagneticLogo(e) {
      const { offsetX, offsetY, target } = e
      const { clientWidth, clientHeight } = target
      const x = (offsetX - clientWidth / 2) / 4
      const y = (offsetY - clientHeight / 2) / 4
      this.logoMagnetic = { x, y }
    },
    resetMagneticLogo() {
      this.logoMagnetic = { x: 0, y: 0 }
    },
    calculateStreak() {
      api.getSubmissionList(0, 500, { myself: 1, result: 0 }).then(res => {
        const submissions = res.data.data.results
        if (!submissions || submissions.length === 0) {
          this.streak = 0
          return
        }
        const uniqueDays = new Set()
        submissions.forEach(sub => {
          const date = new Date(sub.create_time)
          uniqueDays.add(`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`)
        })
        const daysArray = Array.from(uniqueDays).sort((a, b) => new Date(b) - new Date(a))
        let streak = 0
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        for (let i = 0; i < daysArray.length; i++) {
          const checkDate = new Date(today)
          checkDate.setDate(checkDate.getDate() - i)
          const hasActivity = daysArray.some(d => new Date(d).getTime() === checkDate.getTime())
          if (hasActivity) streak++
          else if (i > 0) break
        }
        this.streak = streak
      })
    },
    goToLanding() {
      window.location.href = 'https://nexuscode.codes/'
    },
    handleRoute(route) {
      if (route === 'admin') {
        window.open('/admin/')
        return
      }
      this.$router.push(route)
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
    magneticStyles() {
      return {
        transform: `translateX(-50%) translate(${this.logoMagnetic.x / 2}px, ${this.logoMagnetic.y / 2}px)`
      }
    },
    activePillStyles() {
      const index = this.menuItems.findIndex(i => i.path === this.activeMenu)
      if (index === -1) {
        if (this.activeMenu === '/status') return { transform: 'translateX(300%)', opacity: 1, width: '90px' }
        return { opacity: 0 }
      }
      // Approximate positions for the sliding pill
      const offset = index * 120
      return {
        transform: `translateX(${offset}px)`,
        width: '110px',
        opacity: 1
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../../styles/theme.less';

/* ================================================
   NAVBAR — TERRACOTTA FORGE DESIGN SYSTEM
   Full-width industrial bar. Zero border-radius.
   Hard borders. Brutalist shadows on active items.
   ================================================ */

#header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  pointer-events: none;
}

.nav-bar-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  height: auto;
  pointer-events: none;
  transition: none;

  &.scrolled .glass-nav {
    border-bottom-width: 3px;
    box-shadow: 0 4px 0 var(--nexus-primary);
  }
}

/* Main Nav Bar */
.glass-nav {
  position: relative;
  left: 0;
  top: 0;
  transform: none !important; /* override magnetic */
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  height: 64px;
  width: 100%;
  max-width: 100%;
  background: var(--nexus-bg);
  border-bottom: var(--nexus-border-width) solid var(--nexus-border-solid);
  border-radius: 0 !important;
  pointer-events: auto;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;

  /* Remove old gradient overlays */
  &::before { display: none !important; }
  &::after { display: none !important; }

  &:hover {
    background: var(--nexus-bg);
    box-shadow: none;
  }
}

/* Logo / Brand */
.nav-brand {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-right: 24px;
  cursor: pointer;
  text-decoration: none;
  transition: var(--nexus-transition);

  /* Remove old glow */
  .logo-glow { display: none; }

  .nav-name {
    font-family: var(--font-heading, 'Space Grotesk', sans-serif);
    font-weight: 900;
    font-size: 18px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--nexus-text-primary);
    background: none;
    -webkit-background-clip: unset;
    background-clip: unset;
    -webkit-text-fill-color: unset;
    filter: none;

    /* Forge accent on the last word */
    &::after {
      content: '';
      display: block;
      height: 2px;
      width: 0;
      background: var(--nexus-primary);
      transition: width 0.25s ease;
      margin-top: 1px;
    }
  }

  &:hover .nav-name::after { width: 100%; }
  &:hover .nav-name { color: var(--nexus-primary); }
}

/* Nav Links Container */
.nav-links-container {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  background: transparent;
  padding: 0;
  border-radius: 0;
  flex: 1;

  /* Remove the sliding pill */
  .sliding-pill { display: none !important; }

  .nav-item {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 6px 16px;
    cursor: pointer;
    border-radius: 0;
    transition: var(--nexus-transition);
    white-space: nowrap;
    border: var(--nexus-border-width) solid transparent;

    .nav-icon-container {
      position: relative;
      padding: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(var(--nexus-primary-rgb), 0.03);
      border: var(--nexus-border-width) solid transparent;
      transition: var(--nexus-transition);

      .corner-tl, .corner-br {
        position: absolute;
        width: 3px;
        height: 3px;
        border-color: var(--nexus-primary);
        opacity: 0;
        transition: opacity 0.2s;
      }
      .corner-tl { top: 0; left: 0; border-top: 1px solid; border-left: 1px solid; }
      .corner-br { bottom: 0; right: 0; border-bottom: 1px solid; border-right: 1px solid; }
    }

    .nav-icon {
      color: var(--nexus-text-muted);
      transition: var(--nexus-transition);
      filter: grayscale(1);
    }

    .nav-label {
      font-family: var(--font-subheading, 'Inter', sans-serif);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--nexus-text-secondary);
      transition: var(--nexus-transition);
    }

    &:hover {
      background: transparent;
      border-color: transparent;

      .nav-label { color: var(--nexus-primary); }
      .nav-icon { color: var(--nexus-primary); filter: none; }
      .nav-icon-container {
        border-color: rgba(var(--nexus-primary-rgb), 0.2);
        .corner-tl, .corner-br { opacity: 0.6; }
      }
    }

    &.active {
      background: transparent;
      border-color: transparent;
      box-shadow: none;
      transform: none;

      .nav-label { color: var(--nexus-primary); font-weight: 800; }
      .nav-icon { 
        color: var(--nexus-primary); 
        filter: drop-shadow(0 0 8px rgba(var(--nexus-primary-rgb), 0.3)); 
      }
      .nav-icon-container {
        background: rgba(var(--nexus-primary-rgb), 0.08);
        border-color: var(--nexus-primary);
        .corner-tl, .corner-br { opacity: 1; }
      }
    }

    &.disabled {
      opacity: 0.4;
      cursor: not-allowed;
      pointer-events: none;
    }
  }
}

/* User Cluster (right side) */
.user-status-cluster {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 12px;

  .cluster-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-right: 12px;
    border-right: var(--nexus-border-width) solid var(--nexus-border);
  }

  /* Streak indicator — forge style */
  .streak-pill {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    background: transparent;
    border: var(--nexus-border-width) solid var(--nexus-warning);
    border-radius: 0;
    font-family: var(--font-body, 'JetBrains Mono', monospace);
    font-size: 12px;
    font-weight: 700;
    color: var(--nexus-warning);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    transition: var(--nexus-transition);

    .streak-icon { font-size: 14px; }

    &:hover {
      background: rgba(251, 191, 36, 0.1);
      transform: translate(-1px, -1px);
      box-shadow: 2px 2px 0px var(--nexus-warning);
    }
  }

  /* Profile pill — forge style */
  .profile-pill {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 12px 4px 6px;
    background: transparent;
    border: var(--nexus-border-width) solid var(--nexus-border);
    border-radius: 0;
    cursor: pointer;
    transition: var(--nexus-transition);

    .nav-avatar {
      border: var(--nexus-border-width) solid var(--nexus-border-solid) !important;
      border-radius: 0 !important;
    }

    .username {
      font-family: var(--font-body, 'JetBrains Mono', monospace);
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--nexus-text-primary);
    }

    &:hover {
      border-color: var(--nexus-primary);
      background: rgba(var(--nexus-primary-rgb), 0.08);
      transform: translate(-1px, -1px);
      box-shadow: 2px 2px 0px var(--nexus-primary);

      .username { color: var(--nexus-primary); }
    }
  }

  /* Auth buttons (guest) */
  .auth-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  :deep(.modern-reg-btn) {
    background: transparent !important;
    border: var(--nexus-border-width) solid var(--nexus-border) !important;
    border-radius: 0 !important;
    color: var(--nexus-text-secondary) !important;
    font-family: var(--font-subheading, 'Inter', sans-serif) !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
    padding: 6px 14px !important;
    transition: var(--nexus-transition) !important;

    &:hover {
      border-color: var(--nexus-primary) !important;
      color: var(--nexus-primary) !important;
      background: rgba(var(--nexus-primary-rgb), 0.08) !important;
      transform: translate(-1px, -1px) !important;
      box-shadow: 2px 2px 0px var(--nexus-primary) !important;
    }
  }

  :deep(.modern-login-btn) {
    background: var(--nexus-primary) !important;
    border: var(--nexus-border-width) solid var(--nexus-primary-dark) !important;
    border-radius: 0 !important;
    color: var(--nexus-bg) !important;
    font-family: var(--font-subheading, 'Inter', sans-serif) !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
    padding: 6px 14px !important;
    box-shadow: 3px 3px 0px rgba(0, 0, 0, 0.4) !important;
    transition: var(--nexus-transition) !important;

    &:hover {
      transform: translate(-2px, -2px) !important;
      box-shadow: 4px 4px 0px rgba(0, 0, 0, 0.5) !important;
      background: var(--nexus-primary-light, var(--nexus-primary)) !important;
    }
  }
}


@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.5); opacity: 0.6; }
  100% { transform: scale(1); opacity: 1; }
}
</style>
