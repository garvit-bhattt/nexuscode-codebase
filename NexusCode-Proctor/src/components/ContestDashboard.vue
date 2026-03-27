<script setup>
import { onMounted, ref } from 'vue'
import { fetch } from '@tauri-apps/plugin-http'
import { invoke } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'

const props = defineProps({
  contestId: String,
  proctorToken: String
})

const contest = ref(null)
const problems = ref([])
const hardwareInfo = ref(null)
const processAudit = ref({ flagged: [], total_count: 0 })
const switchCount = ref(0)
const isWindowFocused = ref(true)
const isLoading = ref(true)
const error = ref(null)

const API_BASE = 'http://localhost:8000/api'

async function loadContestData() {
  isLoading.value = true
  try {
    const cReq = await fetch(`${API_BASE}/contest/?id=${props.contestId}`)
    const cData = await cReq.json()
    contest.value = cData.data
    
    const pReq = await fetch(`${API_BASE}/contest/problem/?contest_id=${props.contestId}`)
    const pData = await pReq.json()
    problems.value = pData.data
  } catch (e) {
    console.error('Failed to load contest data', e)
    error.value = 'Security Error: Unable to sync contest data.'
  } finally {
    isLoading.value = false
  }
}

async function checkProcesses() {
  try {
    processAudit.value = await invoke('get_process_audit')
    
    // Send Heartbeat to Backend
    await fetch(`${API_BASE}/proctor/heartbeat/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contest_id: props.contestId,
        is_vm: hardwareInfo.value?.is_vm || false,
        flagged_apps: processAudit.value.flagged,
        switch_count: switchCount.value,
        os: hardwareInfo.value?.os_name
      })
    })
  } catch (e) {
    console.error('Heartbeat/Audit failed', e)
  }
}

async function runAudit() {
  try {
    hardwareInfo.value = await invoke('get_hardware_audit')
  } catch (e) {
    console.error('Audit failed', e)
  }
}

async function toggleFullscreen(force = null) {
  const appWindow = getCurrentWindow()
  const current = await appWindow.isFullscreen()
  const target = force !== null ? force : !current
  
  await appWindow.setFullscreen(target)
  // Always on top is mandatory for secure mode
  await appWindow.setAlwaysOnTop(target)
}

async function enforceSecurity() {
  await toggleFullscreen(true)
}

onMounted(async () => {
  await Promise.all([
    loadContestData(),
    runAudit(),
    checkProcesses()
  ])
  
  // Mandatory Security Enforcement
  setTimeout(enforceSecurity, 2000) // Brief delay to let UI render
  
  setInterval(checkProcesses, 5000)

  // Focus Lock Logic
  const appWindow = getCurrentWindow()
  appWindow.onFocusChanged(({ payload: focused }) => {
    isWindowFocused.value = focused
    if (!focused) {
      switchCount.value++
      // Immediate heartbeat on focus loss to notify admin faster
      checkProcesses()
    }
  })
})
</script>

<template>
  <div class="dashboard">
    <header class="db-header glass-panel">
      <div v-if="contest" class="contest-info">
        <h1 class="contest-title">{{ contest.title }}</h1>
        <div class="proctor-status active">
          <div class="dot"></div> PROCTORING ACTIVE
        </div>
      </div>
      <div class="header-actions">
        <button class="btn-fullscreen glass-panel" @click="toggleFullscreen">
          SECURE FULLSCREEN
        </button>
      </div>
    </header>

    <div class="db-content">
      <section class="problem-list" :class="{ 'blur-restricted': !isWindowFocused }">
        <h2 class="section-title">CHALLENGES</h2>
        <div v-if="isLoading" class="loader">Synchronizing Challenges...</div>
        <div v-else-if="error" class="error-msg">{{ error }}</div>
        <div v-else class="problem-grid">
          <div v-for="prob in problems" :key="prob.id" class="problem-card glass-panel">
            <div class="prob-meta">
              <span class="prob-id">{{ prob._id }}</span>
              <span class="prob-difficulty" :class="prob.difficulty">{{ prob.difficulty }}</span>
            </div>
            <h3 class="prob-title">{{ prob.title }}</h3>
            <div class="prob-footer">
              <span class="pts">{{ prob.total_score }} PTS</span>
              <button class="btn-solve" :disabled="!isWindowFocused">SOLVE</button>
            </div>
          </div>
        </div>
      </section>

      <aside class="suit-info glass-panel">
        <div class="audit-section">
          <h3>SECURITY AUDIT</h3>
          <ul class="audit-list">
            <li class="audit-item success">
              <span class="icon">✓</span> Connection Secure
            </li>
            <li class="audit-item" :class="hardwareInfo?.is_vm ? 'danger' : 'success'">
              <span class="icon">{{ hardwareInfo?.is_vm ? '✗' : '✓' }}</span> 
              {{ hardwareInfo?.is_vm ? 'VM Detected' : 'Physical Hardware' }}
            </li>
            <li class="audit-item" :class="processAudit.flagged.length > 0 ? 'danger' : 'success'">
              <span class="icon">{{ processAudit.flagged.length > 0 ? '✗' : '✓' }}</span> 
              {{ processAudit.flagged.length > 0 ? 'Process Breach' : 'Process Integrity' }}
            </li>
            <li class="audit-item success">
              <span class="icon">✓</span> Session Verified
            </li>
            <li class="audit-item" :class="isWindowFocused ? 'success' : 'warning'">
              <span class="icon">{{ isWindowFocused ? '✓' : '!' }}</span> 
              {{ isWindowFocused ? 'Window Focused' : 'Window Blurred' }}
            </li>
            <li class="audit-item" :class="switchCount > 2 ? 'danger' : 'success'">
              <span class="icon">↻</span> Switches: {{ switchCount }}
            </li>
          </ul>
        </div>

        <div v-if="processAudit.flagged.length > 0" class="process-alert glass-panel danger">
          <strong>BREACH DETECTED:</strong> Close unauthorized apps:
          <div class="flagged-list">
            <span v-for="app in processAudit.flagged" :key="app" class="tag-danger">{{ app }}</span>
          </div>
        </div>

        <div v-if="hardwareInfo" class="device-specs">
          <h4>DEVICE SPECS</h4>
          <div class="spec-item">
            <span class="label">OS:</span>
            <span class="val">{{ hardwareInfo.os_name }}</span>
          </div>
          <div class="spec-item">
            <span class="label">CPU:</span>
            <span class="val">{{ hardwareInfo.cpu_cores }} Cores</span>
          </div>
          <div class="spec-item">
            <span class="label">RAM:</span>
            <span class="val">{{ Math.round(hardwareInfo.memory_total / 1024 / 1024 / 1024) }} GB</span>
          </div>
        </div>

        <div v-if="hardwareInfo?.is_vm" class="vm-warning glass-panel danger">
          <strong>WARNING:</strong> Virtual environments are restricted. Your attempt may be flagged.
          <ul class="vm-list">
            <li v-for="ind in hardwareInfo.vm_indicators" :key="ind">{{ ind }}</li>
          </ul>
        </div>
      </aside>
    </div>

    <!-- Security Focus Overlay -->
    <transition name="fade">
      <div v-if="!isWindowFocused" class="security-overlay">
        <div class="overlay-content glass-panel danger">
          <div class="alert-icon">⚠️</div>
          <h2>SECURITY ALERT</h2>
          <p>Window focus lost. This incident has been logged.</p>
          <p class="hint">Please return to the NexusCode Proctor window to continue.</p>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  height: 100vh;
  overflow: hidden;
}

.db-header {
  padding: 20px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-fullscreen {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: var(--nexus-text-secondary);
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-fullscreen:hover {
  background: var(--nexus-primary);
  color: #fff;
  border-color: var(--nexus-primary);
  box-shadow: 0 0 15px rgba(235, 68, 90, 0.3);
}

.contest-title {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.proctor-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  color: #10b981;
  margin-top: 4px;
}

.proctor-status .dot {
  width: 6px;
  height: 6px;
  background: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 8px #10b981;
}

.db-content {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 24px;
  flex: 1;
  overflow: hidden;
}

.problem-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  padding-right: 8px;
}

.section-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--nexus-text-secondary);
  letter-spacing: 2px;
}

.problem-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.problem-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform 0.2s;
}

.problem-card:hover {
  transform: translateY(-2px);
  border-color: var(--nexus-primary);
}

.prob-meta {
  display: flex;
  justify-content: space-between;
}

.prob-id {
  font-size: 11px;
  font-family: monospace;
  color: var(--nexus-text-secondary);
}

.prob-difficulty {
  font-size: 10px;
  text-transform: uppercase;
  font-weight: 800;
}

.prob-title {
  font-size: 16px;
  font-weight: 700;
}

.prob-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.pts {
  font-size: 13px;
  font-weight: 700;
  color: var(--nexus-primary);
}

.btn-solve {
  background: #fff;
  color: #000;
  border: none;
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

.suit-info {
  padding: 24px;
}

.audit-list {
  list-style: none;
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.audit-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.audit-item.success { color: #10b981; }
.audit-item.warning { color: #f59e0b; }
.audit-item.danger { color: #ef4444; }

.audit-item .icon {
  font-weight: 800;
}

.device-specs {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.device-specs h4 {
  font-size: 11px;
  color: var(--nexus-text-secondary);
  letter-spacing: 1px;
  margin-bottom: 4px;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.spec-item .label { color: var(--nexus-text-secondary); }
.spec-item .val { font-weight: 600; }

.vm-warning {
  margin-top: 24px;
  padding: 16px;
  font-size: 12px;
  line-height: 1.5;
  border-color: rgba(239, 68, 68, 0.2);
  background: rgba(239, 68, 68, 0.05);
}

.vm-warning.danger {
  color: #ef4444;
}

.vm-list {
  margin-top: 8px;
  padding-left: 16px;
  font-family: monospace;
  font-size: 10px;
  opacity: 0.8;
}

.loader {
  color: var(--nexus-text-secondary);
  font-size: 14px;
  text-align: center;
  margin-top: 40px;
}

/* Security Enforcement Styles */
.blur-restricted {
  filter: blur(8px);
  pointer-events: none;
  transition: filter 0.3s ease;
}

.security-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.overlay-content {
  padding: 40px;
  text-align: center;
  max-width: 500px;
  border-width: 2px;
  animation: slideIn 0.3s ease-out;
}

.alert-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.overlay-content h2 {
  font-size: 24px;
  margin-bottom: 16px;
  letter-spacing: 2px;
}

.overlay-content p {
  font-size: 15px;
  margin-bottom: 8px;
  color: var(--nexus-text-secondary);
}

.overlay-content .hint {
  font-size: 13px;
  font-weight: 700;
  color: var(--nexus-primary);
  margin-top: 20px;
}

@keyframes slideIn {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.btn-solve:disabled {
  background: #333;
  color: #666;
  cursor: not-allowed;
}
</style>
