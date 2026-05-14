<template>
  <div id="app" class="nexus-global-bg">
    <!-- Animated Background -->
    <div ref="bgGrid" class="bg-grid" aria-hidden="true"></div>
    <div class="bg-orbs" aria-hidden="true">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
      <div class="orb orb-4"></div>
    </div>
    <div class="noise-overlay" aria-hidden="true"></div>
    <div ref="particles" class="bg-particles" aria-hidden="true"></div>
    <!-- Global Mobile Warning Overlay -->
    <div class="mobile-warning-overlay">
      <div class="mobile-warning-card">
        <div class="mobile-warning-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="1.5"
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
import ConfettiOverlay from './components/ConfettiOverlay.vue'

export default {
  name: 'app',
  components: {
    NavBar,
    ProblemNavBar,
    ContestProblemNavBar,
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
    this.initGridFollow()
    this.initParticles()
  },
  beforeDestroy() {
    if (this._gridHandler) document.removeEventListener('mousemove', this._gridHandler)
    if (this._particleTimer) clearInterval(this._particleTimer)
  },
  methods: {
    ...mapActions(['getWebsiteConfig', 'changeDomTitle']),
    celebrate() {
      if (this.$refs.confetti) {
        this.$refs.confetti.fire()
      }
    },
    initGridFollow() {
      const grid = this.$refs.bgGrid
      if (!grid) return
      this._gridHandler = (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 12
        const y = (e.clientY / window.innerHeight - 0.5) * 12
        grid.style.transform = `translate(${x}px, ${y}px)`
      }
      document.addEventListener('mousemove', this._gridHandler)
    },
    initParticles() {
      const container = this.$refs.particles
      if (!container) return
      const spawn = () => {
        if (container.children.length > 25) return
        const p = document.createElement('div')
        p.className = 'particle'
        p.style.left = Math.random() * 100 + '%'
        p.style.animationDuration = (8 + Math.random() * 12) + 's'
        p.style.opacity = (0.15 + Math.random() * 0.25).toString()
        p.style.width = p.style.height = (1 + Math.random() * 2) + 'px'
        container.appendChild(p)
        setTimeout(() => p.remove(), 20000)
      }
      this._particleTimer = setInterval(spawn, 800)
      for (let i = 0; i < 15; i++) setTimeout(spawn, i * 200)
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
      'theme'
    ]),
    celebrationTrigger() {
      return this.$store.state.celebrationTrigger
    },


    isCompactLayout() {
      const name = this.$route.name
      return [
        'problem-details',
        'contest-problem-details'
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
      // Hide Navbar for login and register
      if (name === 'login' || name === 'register') {
        return false
      }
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
  // padding-top: 90px;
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
  background: var(--nexus-primary);
  border: var(--nexus-border-width) solid var(--nexus-primary);
  color: #000;
  font-weight: 600;
  font-size: 14px;
  border-radius: var(--nexus-radius-lg);
  text-decoration: none;
  transition: var(--nexus-transition);
}

.mobile-warning-btn:hover {
  transform: translateY(-1px);
  background: var(--nexus-primary-hover);
  border-color: var(--nexus-primary-hover);
  color: #000;
}


/* Floating Particles */
.bg-particles {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.particle {
  position: absolute;
  bottom: -5px;
  background: var(--nexus-primary);
  border-radius: 50%;
  animation: particle-rise linear infinite;
}

@keyframes particle-rise {
  0% {
    transform: translateY(0) translateX(0);
    opacity: 0;
  }
  5% {
    opacity: 1;
  }
  95% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100vh) translateX(calc((var(--drift, 0) - 0.5) * 80px));
    opacity: 0;
  }
}

</style>
