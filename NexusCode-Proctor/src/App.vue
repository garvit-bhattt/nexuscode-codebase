<script setup>
import { onMounted, ref } from 'vue'
import { onOpenUrl } from '@tauri-apps/plugin-deep-link'
import { fetch } from '@tauri-apps/plugin-http'
import ContestDashboard from './components/ContestDashboard.vue'

const launchStatus = ref('Waiting for NexusCode Launch Signal...')
const proctorToken = ref(null)
const contestId = ref(null)
const isLoading = ref(false)
const showDashboard = ref(false)

const API_BASE = 'http://localhost:8000/api'

async function performHandshake(token) {
  isLoading.value = true
  launchStatus.value = 'Exchanging Secure Launch Token...'
  
  try {
    const response = await fetch(`${API_BASE}/login/token/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token })
    })
    
    if (response.ok) {
      launchStatus.value = 'Authentication Successful. Preparing Secure Environment...'
      setTimeout(() => {
        showDashboard.value = true
      }, 1000)
    } else {
      const result = await response.json()
      launchStatus.value = `Authentication Failed: ${result.data || 'Invalid Token'}`
      proctorToken.value = null
    }
  } catch (e) {
    console.error('Handshake error:', e)
    launchStatus.value = 'Network Error: Unable to reach NexusCode servers.'
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  await onOpenUrl((urls) => {
    console.log('Received deep link:', urls)
    if (!urls || urls.length === 0) return
    
    try {
      const url = new URL(urls[0])
      if (url.protocol === 'nexuscode:' && url.hostname === 'launch') {
        const token = url.searchParams.get('token')
        const cid = url.searchParams.get('contest_id')
        
        if (token && cid) {
          proctorToken.value = token
          contestId.value = cid
          performHandshake(token)
        }
      }
    } catch (e) {
      console.error('Failed to parse deep link URL', e)
    }
  })
})
</script>

<template>
  <div class="proctor-stage">
    <div class="bg-glow"></div>
    <main class="content">
      <transition name="fade" mode="out-in">
        <ContestDashboard 
          v-if="showDashboard" 
          :contestId="contestId" 
          :proctorToken="proctorToken" 
        />
        
        <div v-else class="handshake-card glass-panel">
          <div class="logo">NEXUSCODE PROCTOR</div>
          <div class="status-box">
            <div class="pulse-ring" :class="{ 'active': !!proctorToken }"></div>
            <div class="status-text">{{ launchStatus }}</div>
          </div>
          <div v-if="!proctorToken" class="hint">
            Please launch a contest from the NexusCode portal to begin.
          </div>
          <div v-else class="action-footer">
            <button class="btn-primary" disabled>Initializing Secure Environment...</button>
          </div>
        </div>
      </transition>
    </main>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.proctor-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: #000;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bg-glow {
  position: absolute;
  top: -20%;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at 50% 0%, rgba(0, 242, 255, 0.15) 0%, transparent 70%);
  pointer-events: none;
}

.handshake-card {
  padding: 48px;
  text-align: center;
  width: 440px;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.logo {
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 4px;
  color: var(--nexus-primary);
  text-shadow: 0 0 20px rgba(0, 242, 255, 0.3);
}

.status-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.status-text {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.pulse-ring {
  width: 12px;
  height: 12px;
  background: #333;
  border-radius: 50%;
  position: relative;
}

.pulse-ring.active {
  background: var(--nexus-primary);
}

.pulse-ring.active::after {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  border: 4px solid var(--nexus-primary);
  border-radius: 50%;
  animation: pulse 2s infinite;
  opacity: 0;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 0.5; }
  100% { transform: scale(3); opacity: 0; }
}

.hint {
  font-size: 13px;
  color: var(--nexus-text-secondary);
  line-height: 1.6;
}

.action-footer {
  margin-top: 10px;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}
</style>
