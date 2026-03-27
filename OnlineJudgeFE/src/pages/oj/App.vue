<template>
  <div id="app" class="nexus-global-bg">
    <!-- Animated Background -->
    <div class="bg-grid" aria-hidden="true"></div>
    <div class="bg-orbs" aria-hidden="true">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
      <div class="orb orb-4"></div>
    </div>
    <div class="noise-overlay" aria-hidden="true"></div>
    <!-- Global Mobile Warning Overlay -->
    <div class="mobile-warning-overlay">
      <div class="mobile-warning-card">
        <div class="mobile-warning-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#ff6b35" stroke-width="1.5"
            stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="8" y1="21" x2="16" y2="21"></line>
            <line x1="12" y1="17" x2="12" y2="21"></line>
          </svg>
        </div>
        <h2 class="mobile-warning-title">Desktop Experience Required</h2>
        <p class="mobile-warning-text">
          NexusCode's coding environment, contests, and problem sets are optimized for desktop and tablet screens.
          Please open this on a larger device for the best experience.
        </p>
        <a href="https://nexuscode.codes" class="mobile-warning-btn">
          ← Back to Home
        </a>
      </div>
    </div>

    <!-- Global Components -->
    <ProblemListDrawer />

    <component v-if="showNavBar" :is="navBarComponent" v-bind="navBarProps" />

    <!-- Global Premium Auth Overlay -->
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
    <div class="content-app"
      :class="{ 'content-app-compact': isCompactLayout, 'content-app-home': isHomeRoute, 'no-navbar': !showNavBar }">

    <transition name="fadeInUp" mode="out-in">
        <router-view></router-view>
      </transition>
    </div>
    <ConfettiOverlay ref="confetti" />
    <CommandPalette />
  </div>
</template>

<script>
import { mapActions, mapState, mapGetters } from 'vuex'
import NavBar from '@oj/components/NavBar.vue'
import ProblemNavBar from '@oj/components/ProblemNavBar.vue'
import ContestProblemNavBar from '@oj/components/ContestProblemNavBar.vue'
import login from '@oj/views/user/Login'
import register from '@oj/views/user/Register'
import ConfettiOverlay from './components/ConfettiOverlay.vue'

export default {
  name: 'app',
  components: {
    NavBar,
    ProblemNavBar,
    ContestProblemNavBar,
    login,
    register,
    ConfettiOverlay,
    ProblemListDrawer: () => import('@oj/components/ProblemListDrawer.vue'),
    CommandPalette: () => import('./components/CommandPalette.vue')
  },
  data() {
    return {
      version: process.env.VERSION
    }
  },
  created() {
    try {
      document.body.removeChild(document.getElementById('app-loader'))
    } catch (e) {
    }
  },
  mounted() {
    this.getWebsiteConfig()
    // Apply persisted theme on app load
    const savedTheme = this.$store.getters.theme || 'solar-forge'
    document.documentElement.setAttribute('data-theme', savedTheme)
  },
  methods: {
    ...mapActions(['getWebsiteConfig', 'changeDomTitle', 'changeModalStatus']),
    closeModal() {
      this.changeModalStatus({ visible: false })
    },
    celebrate() {
      if (this.$refs.confetti) {
        this.$refs.confetti.fire()
      }
    }
  },
  watch: {
    celebrationTrigger(newVal) {
      if (newVal > 0) {
        this.celebrate()
      }
    }
  },
  computed: {
    ...mapState(['website']),
    ...mapGetters([
      'contest',
      'OIContestRealTimePermission',
      'isContestAdmin',
      'contestRuleType',
      'modalStatus'
    ]),
    modalVisible: {
      get() {
        return this.modalStatus.visible
      },
      set(value) {
        this.changeModalStatus({ visible: value })
      }
    },
    celebrationTrigger() {
      return this.$store.state.celebrationTrigger
    },

    isCompactLayout() {
      const name = this.$route.name
      return [
        'problem-details',
        'contest-problem-details',
        'problem-list',
        'contest-list',
        'submission-list',
        'acm-rank',
        'oi-rank',
        'user-home',
        'discussion-list',
        'contest-details'
      ].includes(name)
    },

    isProblemSolvingRoute() {
      const name = this.$route.name
      const path = this.$route.path
      return name === 'problem-details' || name === 'contest-problem-details' || path.includes('/lobby/') || path.includes('/problem/')
    },

    isHomeRoute() {
      return this.$route.name === 'home'
    },
    navBarComponent() {
      if (this.$route.name === 'contest-problem-details' || this.$route.path.includes('/lobby/')) {
        return 'ContestProblemNavBar'
      }
      if (this.isProblemSolvingRoute) return 'ProblemNavBar'
      // Use standard NavBar for lists and everything else
      return 'NavBar'
    },
    showNavBar() {
      const name = this.$route.name
      const path = this.$route.path
      // Explicitly allow NavBar for problem solving routes (including contests)
      if (name === 'contest-problem-details' || name === 'problem-details' || path.includes('/lobby/')) {
        return true
      }
      // Hide NavBar in contest lobby
      return !(name === 'contest-lobby')
    },
    navBarProps() {
      return {}
    }
  },
  watch: {
    'website'() {
      this.changeDomTitle()
    },
    '$route'() {
      this.changeDomTitle()
    }
  }
}
</script>

<style lang="less">
@import '../../styles/theme.less';
* {
  -webkit-box-sizing: border-box;
  -moz-box-sizing: border-box;
  box-sizing: border-box;
}

body {
  background-color: var(--nexus-bg);
  color: var(--nexus-text-primary);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  min-height: 100vh;
}

// Ensure scrolling works in fullscreen mode
html:fullscreen,
html:-webkit-full-screen,
html:-moz-full-screen,
html:-ms-fullscreen {
  overflow: auto !important;
  height: 100%;
}

body:fullscreen,
body:-webkit-full-screen,
body:-moz-full-screen,
body:-ms-fullscreen {
  overflow: auto !important;
  height: 100%;
}

a {
  text-decoration: none;
  background-color: transparent;
  color: var(--nexus-primary);
  transition: var(--nexus-transition);

  &:active,
  &:hover {
    outline-width: 0;
    color: var(--nexus-primary-hover);
  }
}

.nexus-global-bg {
  min-height: 100vh;
  background-color: var(--nexus-bg);
  position: relative;
  overflow: hidden;
}

.content-app {
  padding-top: 100px;
  padding-left: 0;
  padding-right: 0;
  width: 100%;
  margin: 0;
  min-height: calc(100vh - 150px);
  position: relative;
  z-index: 2;

  &.content-app-compact {
    padding-top: 0;
    margin-top: 0;
  }

  &.content-app-home {
    /* Respect global padding for navbar clearance */
  }

  &.no-navbar {
    padding-top: 0 !important;
  }
}

.footer {
  margin-top: 40px;
  margin-bottom: 20px;
  text-align: center;
  font-size: small;
  color: var(--nexus-text-secondary);
}

.fadeInUp-enter-active {
  animation: fadeInUp .5s;
}

/* Global Mobile Warning */
.mobile-warning-overlay {
  display: none;
}

@media (max-width: 768px) {
  .mobile-warning-overlay {
    display: flex !important;
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: #0a0a0a;
    z-index: 99999;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  .content-app,
  nav,
  .nexus-navbar {
    display: none !important;
  }
}

.mobile-warning-card {
  text-align: center;
  max-width: 360px;
}

.mobile-warning-icon {
  margin-bottom: 24px;
  opacity: 0.9;
}

.mobile-warning-title {
  font-size: 22px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 12px;
  letter-spacing: -0.02em;
}

.mobile-warning-text {
  font-size: 14px;
  color: #888;
  line-height: 1.6;
  margin-bottom: 28px;
}

.mobile-warning-btn {
  display: inline-block;
  padding: 12px 28px;
  background: linear-gradient(135deg, #ff6b35, #ff8c5a);
  color: #000;
  font-weight: 600;
  font-size: 14px;
  border-radius: 10px;
  text-decoration: none;
  transition: transform 0.2s, box-shadow 0.2s;
}

.mobile-warning-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(255, 107, 53, 0.3);
  color: #000;
}

/* Custom Auth Overlay */
.auth-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(3, 7, 18, 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.circuit-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
  opacity: 0.15;

  .circuit-line {
    position: absolute;
    background: @nexus-primary;
    box-shadow: 0 0 15px @nexus-primary;
  }

  .circuit-node {
    position: absolute;
    width: 6px;
    height: 6px;
    background: white;
    border-radius: 50%;
    box-shadow: 0 0 10px white;
  }

  // Circuit animation patterns (from NavBar.vue)
  .c1 { top: 20%; right: 0; width: 300px; height: 1px; }
  .n1 { top: 20%; right: 300px; }
  .c2 { bottom: 20%; left: 0; width: 300px; height: 1px; }
  .n2 { bottom: 20%; left: 300px; }
  .c3 { top: 30%; left: 0; width: 200px; height: 1px; }
  .n3 { top: 30%; left: 200px; }
  .c4 { bottom: 30%; right: 0; width: 200px; height: 1px; }
  .n4 { bottom: 30%; right: 200px; }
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
  from { opacity: 0; transform: scale(0.9) translateY(20px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter, .fade-leave-to { opacity: 0; }
</style>
