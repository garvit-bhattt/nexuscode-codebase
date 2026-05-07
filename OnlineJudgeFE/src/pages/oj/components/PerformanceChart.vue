<template>
  <div class="performance-chart-container">
    <div class="chart-header" v-if="!isMini">
      <div class="perf-metric">
        <span class="label">{{ title }}</span>
        <div class="value-row">
          <span class="value cyan-glow-text">{{ displayPercent }}%</span>
          <span class="unit">Beats</span>
        </div>
      </div>
    </div>

    <!-- SVG Bell Curve -->
    <div class="chart-svg-wrapper">
      <svg width="100%" height="80" viewBox="0 0 200 80" preserveAspectRatio="none" class="perf-svg">
        <!-- Main Curve Area (Muted) -->
        <path :d="curvePath" fill="rgba(0, 242, 255, 0.05)" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1.5" />
        
        <!-- Filter for Glowing Dot -->
        <defs>
          <filter id="perf-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
            <feOffset in="blur" dx="0" dy="0" result="offsetBlur" />
            <feFlood flood-color="rgba(0, 242, 255, 0.8)" result="color" />
            <feComposite in="color" in2="offsetBlur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- User Position Indicator -->
        <g :style="{ transform: `translateX(${markerX}px)` }" class="marker-group">
          <!-- Guide Line -->
          <line x1="0" y1="0" x2="0" y2="80" stroke="rgba(0, 242, 255, 0.3)" stroke-width="1" stroke-dasharray="2,2" />
          
          <!-- Glowing Dot -->
          <circle cx="0" :cy="markerY" r="4" fill="#00f2ff" filter="url(#perf-glow)" />
        </g>
      </svg>
      
      <!-- Axis Labels -->
      <div class="axis-labels" v-if="!isMini">
        <span>Slower</span>
        <span>Faster</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PerformanceChart',
  props: {
    title: {
      type: String,
      default: 'Runtime'
    },
    percentile: {
      type: Number,
      required: true
    },
    isMini: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      displayPercent: 0,
      animating: false
    }
  },
  computed: {
    // Generate an SVG path for a bell-like curve
    curvePath() {
      // Manual control points for a nice asymmetric bell curve
      // Higher frequency on the left (slower), tapering to the right (faster)
      return "M 0 80 Q 40 10 100 40 T 200 80 L 200 80 L 0 80 Z"
    },
    // Map 0-100 percentile to 0-200 SVG coordinate
    // Note: LeetCode's "beats x%" usually means higher is better (you are at the top)
    markerX() {
      // 0% beats = right most (slowest), 100% beats = left most (fastest) 
      // Actually, wait: "Beats 90%" means you are faster than 90%.
      // In a time distribution, faster is LEFT (less time).
      // So 90% beats => marker is near 0.
      return 200 - (this.percentile * 2)
    },
    // Calculate Y on the curve for the dot
    markerY() {
      const x = this.markerX / 200 // normalized 0-1
      // Simplified quadratic approximation of the curve defined in curvePath
      // Q 40 10 100 40 T 200 80
      // We'll just use a simple sine wave for visual alignment
      let y = 80 - (Math.sin(x * Math.PI) * 60 + 10)
      return Math.max(15, y)
    }
  },
  mounted() {
    this.animateValue()
  },
  methods: {
    animateValue() {
      let start = 0
      const end = this.percentile
      const duration = 1500
      const startTime = performance.now()

      const step = (currentTime) => {
        const progress = Math.min((currentTime - startTime) / duration, 1)
        this.displayPercent = (progress * (end - start) + start).toFixed(1)
        if (progress < 1) {
          requestAnimationFrame(step)
        }
      }
      requestAnimationFrame(step)
    }
  },
  watch: {
    percentile() {
      this.animateValue()
    }
  }
}
</script>

<style scoped lang="less">
.performance-chart-container {
  width: 100%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.02);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  margin-bottom: 16px;
}

.chart-header {
  margin-bottom: 12px;
}

.perf-metric {
  .label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: rgba(255, 255, 255, 0.5);
    display: block;
    margin-bottom: 2px;
  }

  .value-row {
    display: flex;
    align-items: baseline;
    gap: 6px;

    .value {
      font-size: 24px;
      font-weight: 700;
      font-family: 'JetBrains Mono', monospace;
    }

    .unit {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.4);
    }
  }
}

.cyan-glow-text {
  color: #00f2ff;
  text-shadow: 0 0 15px rgba(0, 242, 255, 0.3);
}

.chart-svg-wrapper {
  position: relative;
  height: 90px;
}

.perf-svg {
  overflow: visible;
}

.marker-group {
  transition: transform 1.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.axis-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

@keyframes dash {
  to {
    stroke-dashoffset: 0;
  }
}
</style>
