<template>
  <div class="voice-indicator" :class="{ active: isSpeaking }">
    <div class="voice-waves">
      <span class="wave" v-for="i in 3" :key="i"></span>
    </div>
    <span class="voice-label">{{ isSpeaking ? 'AI Mentor is speaking...' : 'AI Mentor' }}</span>
  </div>
</template>

<script>
export default {
  name: 'VoiceIndicator',
  props: {
    isSpeaking: { type: Boolean, default: false }
  }
}
</script>

<style scoped>
.voice-indicator {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  background: #f5f7fa;
  border-radius: 20px;
}
.voice-waves {
  display: flex;
  align-items: center;
  gap: 3px;
  margin-right: 8px;
}
.wave {
  width: 4px;
  height: 16px;
  background: #2d8cf0;
  border-radius: 2px;
  opacity: 0.4;
}
.active .wave {
  animation: waveAnim 1.2s ease-in-out infinite;
}
.active .wave:nth-child(2) {
  animation-delay: 0.2s;
  height: 24px;
}
.active .wave:nth-child(3) {
  animation-delay: 0.4s;
}
@keyframes waveAnim {
  0%, 100% { transform: scaleY(0.5); opacity: 0.4; }
  50% { transform: scaleY(1); opacity: 1; }
}
.voice-label {
  font-size: 13px;
  color: #666;
}
</style>
