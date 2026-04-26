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
            <component :is="item.icon" :size="item.iconSize || 18" class="nav-icon" />
            <span class="nav-label">{{ item.label }}</span>
          </div>
          
          <!-- Admin/Status items (Conditional) -->
          <div v-if="isAdminRole" class="nav-item" :class="{'active': activeMenu === '/status'}" @click="handleRoute('/status')">
             <Icon type="ios-pulse-strong" :size="18" class="nav-icon"></Icon>
             <span class="nav-label">Status</span>
          </div>
          <div v-if="isAdminRole" class="nav-item" @click="handleRoute('admin')">
             <Icon type="ios-gear" :size="18" class="nav-icon"></Icon>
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

.nav-bar-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  height: 100px;
  pointer-events: none;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);

  &.scrolled {
    height: 80px;
    .glass-nav {
      top: 12px;
      height: 56px;
    }
  }
}

.glass-nav {
  position: absolute;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px 0 28px;
  height: 64px;
  width: auto;
  min-width: 320px;
  max-width: 95vw;
  background: var(--nexus-surface);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  border-radius: 100px;
  pointer-events: auto;
  transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  
  &::before {
    content: '';
    position: absolute;
    inset: -1px;
    padding: 1px;
    border-radius: 100px;
    background: linear-gradient(135deg, 
      rgba(99, 102, 241, 0.5), 
      rgba(0, 242, 255, 0.2) 40%, 
      rgba(99, 102, 241, 0.2) 60%, 
      rgba(0, 242, 255, 0.5)
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 20%;
    right: 20%;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(0, 242, 255, 0.3), transparent);
    filter: blur(2px);
  }

  &:hover {
    background: var(--nexus-surface-hover);
    box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.4), var(--nexus-ring-hover);
  }
}

.nav-brand {
  position: relative;
  display: flex;
  align-items: center;
  margin-right: 16px;
  transition: transform 0.2s ease-out;

  .nav-name {
    font-family: "Outfit", sans-serif;
    font-weight: 900;
    font-size: 1.1rem;
    letter-spacing: -0.04em;
    background: linear-gradient(to right, #fff, #a5b4fc);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 0 10px rgba(99, 102, 241, 0.3));
  }
}

.nav-links-container {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.03);
  padding: 4px;
  border-radius: 50px;
  flex: 1;

  .sliding-pill {
    position: absolute;
    height: calc(100% - 8px);
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: inset 0 0 10px rgba(255, 255, 255, 0.05);
    border-radius: 40px;
    z-index: 0;
    transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
  }

  .nav-item {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    cursor: pointer;
    border-radius: 40px;
    transition: all 0.3s ease;
    white-space: nowrap;

    .nav-label {
      font-size: 13px;
      font-weight: 600;
      color: var(--nexus-text-secondary);
      transition: all 0.3s ease;
    }

    &.active .nav-label { color: #fff; }
    &.active .nav-icon { 
      color: var(--nexus-cyan);
      filter: drop-shadow(0 0 8px var(--nexus-cyan));
    }
  }
}

.user-status-cluster {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: 12px;

  .cluster-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-right: 12px;
    border-right: 1px solid rgba(255, 255, 255, 0.1);
  }

  .streak-pill {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    background: rgba(255, 204, 0, 0.05);
    border: 1px solid rgba(255, 204, 0, 0.15);
    border-radius: 30px;
    font-size: 12px;
    font-weight: 700;
    color: var(--nexus-warning);
  }

  .profile-pill {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 12px 2px 4px;
    background: rgba(255, 255, 255, 0.04);
    border-radius: 40px;
    cursor: pointer;

    .username { font-size: 12px; color: #fff; font-weight: 700; }
  }
}
</style>
