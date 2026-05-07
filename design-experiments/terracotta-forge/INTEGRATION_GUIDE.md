# 🔨 Terracotta Forge - Integration Guide

Step-by-step guide to integrate this design into your NexusCode Vue.js application.

## 📋 Prerequisites

1. Google Fonts API access (for Space Grotesk)
2. Vue.js 2.x (your current version)
3. Less preprocessor (already installed)

## 🚀 Step 1: Add Fonts

Add to `OnlineJudgeFE/index.html` in the `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700;900&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

## 🎨 Step 2: Copy Theme File

Copy the theme file to your styles directory:

```bash
cp design-experiments/terracotta-forge/themes/forge-theme.less \
   OnlineJudgeFE/src/styles/themes/terracotta-forge.less
```

## 📝 Step 3: Update theme.less

Add the new theme to `OnlineJudgeFE/src/styles/theme.less`:

```less
// Import Terracotta Forge theme
@import './themes/terracotta-forge.less';

// Or inline the theme variables:
[data-theme="terracotta-forge"] {
  --nexus-bg: #0a0a0a;
  --nexus-surface: #1a1a1a;
  --nexus-primary: #c96442;
  // ... (copy from forge-theme.less)
}
```

## 🔧 Step 4: Update App.vue Background

Replace the background layers in `OnlineJudgeFE/src/pages/oj/App.vue`:

### Current Background (to replace):
```vue
<div class="bg-grid" aria-hidden="true"></div>
<div class="bg-orbs" aria-hidden="true">
  <!-- Current orbs -->
</div>
```

### New Forge Background:
```vue
<div class="forge-background" aria-hidden="true" v-if="isForgeTheme">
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
        values="M0,160L48,176...;M0,96L48,112...;M0,160L48,176..." />
    </path>
  </svg>
  <div ref="forgeEmbers" class="forge-embers"></div>
</div>
```

### Add Script Methods:
```javascript
export default {
  computed: {
    isForgeTheme() {
      return this.$store.getters.theme === 'terracotta-forge'
    }
  },
  mounted() {
    if (this.isForgeTheme) {
      this.initForgeBackground()
    }
  },
  methods: {
    initForgeBackground() {
      this.initGridDistortion()
      this.initEmberParticles()
    },
    
    initGridDistortion() {
      const canvas = this.$refs.forgeGrid
      if (!canvas) return
      
      const ctx = canvas.getContext('2d')
      let mouseX = 0, mouseY = 0
      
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
        
        // Draw distorted grid (see preview.html for full implementation)
        // ... grid drawing code ...
        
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
        container.appendChild(ember)
        
        setTimeout(() => ember.remove(), 10000)
      }
      
      setInterval(createEmber, 300)
      for (let i = 0; i < 20; i++) {
        setTimeout(createEmber, i * 150)
      }
    }
  }
}
```

### Add Styles:
```less
.forge-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

.forge-grid {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0.15;
}

.forge-lava-waves {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 40%;
  opacity: 0.2;
}

.forge-embers {
  position: absolute;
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
  0% { transform: translateY(0) translateX(0); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { transform: translateY(-100vh) translateX(var(--drift)); opacity: 0; }
}
```

## 🎴 Step 5: Update Components

### ProblemList Cards

Update `OnlineJudgeFE/src/pages/oj/views/problem/ProblemList.vue`:

```vue
<template>
  <div class="problem-card" :class="{'forge-card': isForgeTheme}">
    <!-- Card content -->
  </div>
</template>

<style lang="less">
.problem-card.forge-card {
  border: 3px solid var(--nexus-primary) !important;
  border-radius: 0 !important;
  box-shadow: 6px 6px 0px rgba(201, 100, 66, 0.3) !important;
  
  &:hover {
    transform: translate(-4px, -4px) !important;
    box-shadow: 10px 10px 0px rgba(201, 100, 66, 0.5) !important;
  }
}
</style>
```

### Difficulty Badges

```vue
<template>
  <div class="difficulty-badge" 
       :class="[getDifficultyClass(problem.difficulty), {'forge-hex': isForgeTheme}]">
    {{ getDifficultyLetter(problem.difficulty) }}
  </div>
</template>

<style lang="less">
.difficulty-badge.forge-hex {
  clip-path: polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%);
  box-shadow: 0 0 15px rgba(201, 100, 66, 0.6);
}
</style>
```

### Buttons

```vue
<template>
  <Button :class="{'btn-forge': isForgeTheme}" type="primary">
    Submit
  </Button>
</template>

<style lang="less">
.btn-forge {
  border-radius: 0 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.05em !important;
  box-shadow: 4px 4px 0px rgba(0, 0, 0, 0.5) !important;
  
  &:hover {
    box-shadow: 6px 6px 0px rgba(0, 0, 0, 0.7), 0 0 30px rgba(201, 100, 66, 0.6) !important;
    transform: translate(-2px, -2px) !important;
  }
}
</style>
```

### Navigation

Update `OnlineJudgeFE/src/pages/oj/components/NavBar.vue`:

```vue
<template>
  <nav :class="{'nav-forge': isForgeTheme}">
    <a v-for="item in menuItems" 
       :class="['nav-link', {'nav-forge-link': isForgeTheme}]">
      {{ item.label }}
    </a>
  </nav>
</template>

<style lang="less">
.nav-forge {
  border: 4px solid var(--nexus-primary) !important;
  border-radius: 0 !important;
  box-shadow: 6px 6px 0px rgba(201, 100, 66, 0.3) !important;
}

.nav-forge-link {
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -4px;
    left: 0;
    width: 0;
    height: 3px;
    background: var(--nexus-primary);
    transition: width 0.3s ease;
  }
  
  &:hover::after,
  &.active::after {
    width: 100%;
  }
}
</style>
```

## 🎛️ Step 6: Add Theme Switcher

Add to your theme switcher component:

```vue
<template>
  <Dropdown>
    <DropdownMenu slot="list">
      <DropdownItem @click.native="changeTheme('cyber-monolith')">
        Cyber Monolith
      </DropdownItem>
      <DropdownItem @click.native="changeTheme('terracotta-forge')">
        🔥 Terracotta Forge
      </DropdownItem>
      <!-- Other themes -->
    </DropdownMenu>
  </Dropdown>
</template>

<script>
export default {
  methods: {
    changeTheme(theme) {
      this.$store.dispatch('changeTheme', theme)
      document.documentElement.setAttribute('data-theme', theme)
    }
  }
}
</script>
```

## ✅ Step 7: Test

1. **Switch to Forge theme** in theme selector
2. **Check background animations** (grid, waves, embers)
3. **Test hover effects** on cards and buttons
4. **Verify typography** (Space Grotesk headings, JetBrains Mono body)
5. **Test navigation** underline animation
6. **Check difficulty badges** hexagonal shape

## 🐛 Troubleshooting

### Fonts not loading
- Check Google Fonts link in index.html
- Verify font-family names match exactly
- Clear browser cache

### Animations laggy
- Reduce ember particle count (line 20 → 10)
- Increase particle creation interval (300ms → 500ms)
- Disable grid distortion on low-end devices

### Shadows not showing
- Check CSS variable support in browser
- Verify theme attribute is set correctly
- Inspect element to see computed styles

### Theme not switching
- Check Vuex store theme getter
- Verify data-theme attribute on <html>
- Ensure theme.less is imported

## 📊 Performance Optimization

### For Production:

1. **Lazy load animations**:
```javascript
if (this.isForgeTheme && !this.isMobile) {
  this.initForgeBackground()
}
```

2. **Reduce particle count on mobile**:
```javascript
const particleCount = this.isMobile ? 5 : 20
```

3. **Use CSS animations instead of Canvas** where possible

4. **Debounce mouse movement**:
```javascript
const debouncedMouseMove = debounce((e) => {
  mouseX = e.clientX
  mouseY = e.clientY
}, 16) // ~60fps
```

## 🎉 Done!

Your Terracotta Forge theme is now integrated! Users can switch to it from the theme selector and experience the warm industrial brutalism design.

---

**Need help?** Check the preview.html for reference implementation or ask for assistance with specific components.
