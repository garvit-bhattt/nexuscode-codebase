<template>
  <div id="app" class="nexus-global-bg">
    <!-- Animated Background -->
    <div v-if="!isForgeTheme" class="bg-grid" aria-hidden="true"></div>
    <div v-if="!isForgeTheme" class="bg-orbs" aria-hidden="true">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
      <div class="orb orb-4"></div>
    </div>
    <div v-if="!isForgeTheme" class="noise-overlay" aria-hidden="true"></div>
    
    <!-- Terracotta Forge Background -->
    <div v-if="isForgeTheme" class="forge-background" aria-hidden="true">
      <canvas ref="forgeGrid" class="forge-grid"></canvas>
      <svg class="forge-lava-waves" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lavaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:#c96442;stop-opacity:0.4" />
            <stop offset="100%" style="stop-color:#a84d2f;stop-opacity:0.2" />
          </linearGradient>
        </defs>
        <path fill="url(#lavaGradient)" d="M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,149.3C672,149,768,203,864,213.3C960,224,1056,192,1152,165.3C1248,139,1344,117,1392,106.7L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z">
          <animate attributeName="d" dur="10s" repeatCount="indefinite" 
            values="M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,149.3C672,149,768,203,864,213.3C960,224,1056,192,1152,165.3C1248,139,1344,117,1392,106.7L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z;
                    M0,96L48,112C96,128,192,160,288,186.7C384,213,480,235,576,224C672,213,768,171,864,165.3C960,160,1056,192,1152,197.3C1248,203,1344,181,1392,170.7L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z;
                    M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,149.3C672,149,768,203,864,213.3C960,224,1056,192,1152,165.3C1248,139,1344,117,1392,106.7L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" />
        </path>
      </svg>
      <div ref="forgeEmbers" class="forge-embers"></div>
    </div>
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
    // Apply persisted theme on app load
    const savedTheme = this.$store.getters.theme || 'cyber-monolith'
    document.documentElement.setAttribute('data-theme', savedTheme)
    
    // Initialize Forge background if theme is active
    if (this.isForgeTheme) {
      this.$nextTick(() => {
        this.initForgeBackground()
      })
    }
  },
  methods: {
    ...mapActions(['getWebsiteConfig', 'changeDomTitle']),
    celebrate() {
      if (this.$refs.confetti) {
        this.$refs.confetti.fire()
      }
    },
    initForgeBackground() {
      this.initGridDistortion()
      this.initEmberParticles()
    },
    initGridDistortion() {
      const canvas = this.$refs.forgeGrid
      if (!canvas) return
      
      const ctx = canvas.getContext('2d')
      let mouseX = 0
      let mouseY = 0
      
      const resize = () => {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
      }
      resize()
      window.addEventListener('resize', resize)
      
      document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX
        mouseY = e.clientY
      })
      
      const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.strokeStyle = '#c96442'
        ctx.lineWidth = 1
        
        const gridSize = 60
        const distortionRadius = 150
        const distortionStrength = 30
        
        // Vertical lines
        for (let x = 0; x < canvas.width; x += gridSize) {
          ctx.beginPath()
          for (let y = 0; y <= canvas.height; y += 5) {
            const dx = x - mouseX
            const dy = y - mouseY
            const distance = Math.sqrt(dx * dx + dy * dy)
            
            let offsetX = 0
            if (distance < distortionRadius) {
              const force = (1 - distance / distortionRadius) * distortionStrength
              offsetX = (dx / distance) * force
            }
            
            if (y === 0) {
              ctx.moveTo(x + offsetX, y)
            } else {
              ctx.lineTo(x + offsetX, y)
            }
          }
          ctx.stroke()
        }
        
        // Horizontal lines
        for (let y = 0; y < canvas.height; y += gridSize) {
          ctx.beginPath()
          for (let x = 0; x <= canvas.width; x += 5) {
            const dx = x - mouseX
            const dy = y - mouseY
            const distance = Math.sqrt(dx * dx + dy * dy)
            
            let offsetY = 0
            if (distance < distortionRadius) {
              const force = (1 - distance / distortionRadius) * distortionStrength
              offsetY = (dy / distance) * force
            }
            
            if (x === 0) {
              ctx.moveTo(x, y + offsetY)
            } else {
              ctx.lineTo(x, y + offsetY)
            }
          }
          ctx.stroke()
        }
        
        requestAnimationFrame(draw)
      }
      draw()
    },
    initEmberParticles() {
      const container = this.$refs.forgeEmbers
      if (!container) return
      
      const createEmber = () => {
        const ember = document.createElement('div')
        ember.className = 'forge-ember'
        ember.style.left = Math.random() * 100 + '%'
        ember.style.setProperty('--drift', (Math.random() - 0.5) * 100 + 'px')
        ember.style.animationDuration = (5 + Math.random() * 5) + 's'
        ember.style.animationDelay = Math.random() * 2 + 's'
        container.appendChild(ember)
        
        setTimeout(() => ember.remove(), 10000)
      }
      
      setInterval(createEmber, 300)
      for (let i = 0; i < 20; i++) {
        setTimeout(createEmber, i * 150)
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
      'theme'
    ]),
    celebrationTrigger() {
      return this.$store.state.celebrationTrigger
    },
    isForgeTheme() {
      return this.$store.getters.theme === 'terracotta-forge'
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

/* ============================================
   TERRACOTTA FORGE BACKGROUND
   ============================================ */

.forge-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.forge-grid {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0.15;
}

.forge-lava-waves {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 40%;
  opacity: 0.2;
}

.forge-embers {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.forge-ember {
  position: absolute;
  width: 4px;
  height: 4px;
  background: #c96442;
  border-radius: 50%;
  box-shadow: 0 0 10px #c96442, 0 0 20px #c96442;
  animation: ember-float linear infinite;
  opacity: 0;
}

@keyframes ember-float {
  0% {
    transform: translateY(0) translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100vh) translateX(var(--drift));
    opacity: 0;
  }
}

</style>
