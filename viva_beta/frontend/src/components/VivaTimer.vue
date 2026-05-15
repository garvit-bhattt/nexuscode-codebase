<template>
  <div class="viva-timer" :class="{ warning: timeLeft < 60, critical: timeLeft < 30 }">
    <Icon type="ios-timer" />
    <span class="time">{{ formattedTime }}</span>
  </div>
</template>

<script>
export default {
  name: 'VivaTimer',
  props: {
    seconds: { type: Number, default: 0 }
  },
  computed: {
    timeLeft () {
      return this.seconds
    },
    formattedTime () {
      const m = Math.floor(this.seconds / 60)
      const s = this.seconds % 60
      return `${m}:${s.toString().padStart(2, '0')}`
    }
  }
}
</script>

<style scoped>
.viva-timer {
  display: inline-flex;
  align-items: center;
  font-family: monospace;
  font-size: 24px;
  font-weight: bold;
  color: #333;
}
.viva-timer.warning {
  color: #f90;
}
.viva-timer.critical {
  color: #ed4014;
  animation: pulse 1s infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
.time {
  margin-left: 8px;
}
</style>
