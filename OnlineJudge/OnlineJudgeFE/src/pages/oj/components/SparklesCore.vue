<template>
  <div class="sparkles-wrapper" :class="className">
    <canvas ref="canvas" class="sparkles-canvas"></canvas>
  </div>
</template>

<script>
export default {
  name: 'SparklesCore',
  props: {
    id: { type: String, default: '' },
    className: { type: String, default: '' },
    background: { type: String, default: 'transparent' },
    minSize: { type: Number, default: 1 },
    maxSize: { type: Number, default: 3 },
    speed: { type: Number, default: 4 },
    particleColor: { type: String, default: '#FFFFFF' },
    particleDensity: { type: Number, default: 120 }
  },
  data: function () {
    return {
      particles: [],
      animationId: null
    }
  },
  mounted: function () {
    var self = this
    this.initCanvas()
    window.addEventListener('resize', function () { self.handleResize() })
  },
  beforeDestroy: function () {
    var self = this
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
    }
    window.removeEventListener('resize', function () { self.handleResize() })
  },
  methods: {
    initCanvas: function () {
      var canvas = this.$refs.canvas
      if (!canvas) return

      var ctx = canvas.getContext('2d')
      this.ctx = ctx
      this.handleResize()
      this.createParticles()
      this.animate()
    },
    handleResize: function () {
      var canvas = this.$refs.canvas
      if (!canvas) return

      var parent = canvas.parentElement
      canvas.width = parent.offsetWidth
      canvas.height = parent.offsetHeight
    },
    createParticles: function () {
      var canvas = this.$refs.canvas
      if (!canvas) return

      this.particles = []
      var numParticles = Math.floor((canvas.width * canvas.height) / (10000 / this.particleDensity * 100))
      numParticles = Math.min(numParticles, 500) // Cap particles

      for (var i = 0; i < numParticles; i++) {
        this.particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * (this.maxSize - this.minSize) + this.minSize,
          speedX: (Math.random() - 0.5) * 0.5,
          speedY: (Math.random() - 0.5) * 0.5,
          opacity: Math.random(),
          opacitySpeed: (Math.random() * 0.02 + 0.005) * (this.speed / 4),
          opacityDirection: Math.random() > 0.5 ? 1 : -1
        })
      }
    },
    animate: function () {
      var self = this
      var canvas = this.$refs.canvas
      var ctx = this.ctx

      if (!canvas || !ctx) return

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw particles
      for (var i = 0; i < this.particles.length; i++) {
        var p = this.particles[i]

        // Update position
        p.x += p.speedX
        p.y += p.speedY

        // Wrap around edges
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0

        // Update opacity (twinkle effect)
        p.opacity += p.opacitySpeed * p.opacityDirection
        if (p.opacity >= 1) {
          p.opacity = 1
          p.opacityDirection = -1
        } else if (p.opacity <= 0.1) {
          p.opacity = 0.1
          p.opacityDirection = 1
        }

        // Draw particle
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = this.particleColor
        ctx.globalAlpha = p.opacity
        ctx.fill()
        ctx.globalAlpha = 1
      }

      this.animationId = requestAnimationFrame(function () { self.animate() })
    }
  }
}
</script>

<style scoped>
.sparkles-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
}

.sparkles-canvas {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
</style>
