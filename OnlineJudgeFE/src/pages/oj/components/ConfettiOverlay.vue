<template>
  <canvas ref="confettiCanvas" class="confetti-canvas" v-if="active"></canvas>
</template>

<script>
export default {
  data() {
    return {
      active: false,
      ctx: null,
      particles: [],
      animationFrame: null
    }
  },
  methods: {
    fire() {
      this.active = true
      this.$nextTick(() => {
        const canvas = this.$refs.confettiCanvas
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
        this.ctx = canvas.getContext('2d')
        this.createParticles()
        this.animate()
        
        // Auto-stop after 3 seconds
        setTimeout(() => {
          this.active = false
          cancelAnimationFrame(this.animationFrame)
        }, 3000)
      })
    },
    createParticles() {
      const particleCount = 100
      this.particles = []
      for (let i = 0; i < particleCount; i++) {
        this.particles.push({
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 20 - 5,
          size: Math.random() * 8 + 4,
          color: Math.random() > 0.5 ? '#26e3ff' : '#ffffff', // Nexus Cyan or White
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.2,
          opacity: 1,
          type: Math.random() > 0.7 ? 'square' : 'rect' // Circuit chip shapes
        })
      }
    },
    animate() {
      this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      
      this.particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.5 // Gravity
        p.opacity -= 0.01
        p.rotation += p.rotationSpeed
        
        this.ctx.save()
        this.ctx.translate(p.x, p.y)
        this.ctx.rotate(p.rotation)
        this.ctx.globalAlpha = Math.max(0, p.opacity)
        this.ctx.fillStyle = p.color
        this.ctx.shadowBlur = 10
        this.ctx.shadowColor = p.color
        
        if (p.type === 'square') {
           this.ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size)
        } else {
           this.ctx.fillRect(-p.size, -p.size/4, p.size*2, p.size/2)
        }
        this.ctx.restore()
      })
      
      if (this.active) {
        this.animationFrame = requestAnimationFrame(this.animate)
      }
    }
  }
}
</script>

<style scoped>
.confetti-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 99999;
}
</style>
