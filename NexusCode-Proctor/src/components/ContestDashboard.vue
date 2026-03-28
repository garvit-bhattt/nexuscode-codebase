<template>
  <div class="dashboard" :class="{ 'fullscreen-mode': isFullscreen }">
    <!-- PROCTOR HUD: This bar is always visible during contest -->
    <div class="proctor-bar">
      <div class="proctor-left">
        <span class="proctor-badge" :class="proctorStatus">
          <span class="proctor-dot"></span>
          {{ proctorStatus === 'secure' ? 'PROCTORING ACTIVE' : 'BREACH DETECTED' }}
        </span>
        <span class="switch-count" v-if="switchCount > 0">⚠ Switches: {{ switchCount }}</span>
        <span class="flagged-info" v-if="flaggedProcesses.length > 0">
          🚫 {{ flaggedProcesses.length }} flagged app{{ flaggedProcesses.length > 1 ? 's' : '' }}
        </span>
      </div>
      <div class="proctor-right">
        <span class="secure-badge">
          🛡️ ENFORCED ENVIRONMENT
        </span>
      </div>
    </div>

    <!-- MAIN VIEW AREA -->
    <div class="dashboard-content">
      <transition name="slide" mode="out-in">
        <ProblemView
          v-if="currentView === 'problem'"
          :contestId="contestId"
          :problemId="currentProblemId"
          @back="currentView = 'lobby'"
          key="problem"
        />
        <ContestLobby
          v-else
          :contestId="contestId"
          :contestData="contestData"
          @openProblem="openProblem"
          key="lobby"
        />
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { invoke } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import ContestLobby from './ContestLobby.vue'
import ProblemView from './ProblemView.vue'
import api from '../api'

const props = defineProps({
  contestId: { type: String, required: true }
})

const currentView = ref('lobby')
const currentProblemId = ref(null)
const contestData = ref({})
const isFullscreen = ref(false)
const switchCount = ref(0)
const proctorStatus = ref('secure')
const flaggedProcesses = ref([])

// ===== PROCTORING ENGINE STATE =====
const STORAGE_KEY = `proctor_switches_v4_${props.contestId}` // V4 for fresh start
let isSwitchLocked = false // Coalesce event burst (single action)
let graceWindowUntil = 0   // Grace period for window transitions (fullscreen, green button)
let processTimer = null
let focusPollTimer = null
let unlistenTauri = []     // Store unlisten functions

function logProctor(msg, color = '#4ade80') {
  console.log(`%c[PROCTOR] ${msg}`, `color: ${color}; font-weight: bold;`)
}

// ===== PERSISTENCE =====
function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) switchCount.value = parseInt(saved, 10) || 0
  logProctor(`Loaded state: ${switchCount.value} switches`)
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, String(switchCount.value))
}

// ===== CORE DETECTION GATEWAY =====
function registerSwitch(source = 'unknown') {
  const now = Date.now()

  // 1. Check Grace Window (Full-screen transitions / macOS green button)
  if (now < graceWindowUntil) {
    logProctor(`Ignored switch (${source}) — inside grace window`, '#f59e0b')
    return
  }

  // 2. Check Coalescing Lock (Prevents event burst from counting twice for 1 action)
  if (isSwitchLocked) return

  // 3. Register Breach
  isSwitchLocked = true
  switchCount.value++
  proctorStatus.value = 'breach'
  saveState()
  logProctor(`BREACH DETECTED (${source}). Total: ${switchCount.value}`, '#ef4444')

  // Release lock very quickly (400ms) to allow rapid sequence detection
  setTimeout(() => {
    isSwitchLocked = false
    logProctor('Detection lock released', '#6366f1')
  }, 400)

  // Recover UI status after 1.5s
  setTimeout(() => {
    if (document.hasFocus()) {
      proctorStatus.value = 'secure'
      logProctor('Proctoring recovered', '#4ade80')
    }
  }, 1500)
}

// ===== FULLSCREEN ENFORCEMENT =====

async function enterForceFullscreen(attempts = 3) {
  logProctor(`Forceful Fullscreen attempt... (${attempts} remaining)`)
  graceWindowUntil = Date.now() + 3000 // 3s grace for the heavy OS transition
  
  try {
    const win = getCurrentWindow()
    await win.setFullscreen(true)
    isFullscreen.value = true
    logProctor('Native Fullscreen achieved automatically')
  } catch (e) {
    logProctor(`Automatic fullscreen failed: ${e}`, '#ef4444')
    if (attempts > 0) {
      setTimeout(() => enterForceFullscreen(attempts - 1), 1000)
    } else {
      logProctor('Falling back to Maximize after multiple failures', '#f59e0b')
      const win = getCurrentWindow()
      await win.maximize()
      isFullscreen.value = true
    }
  }
}

async function setupNativeListeners() {
  try {
    const win = getCurrentWindow()

    // 1. Resize listener (handles native green button and manual exits)
    const unsubResize = await win.onResized(async () => {
      const isWindowFullscreen = await win.isFullscreen()
      
      // If the user manually EXITS fullscreen (e.g. via Esc key), count as breach
      if (isFullscreen.value && !isWindowFullscreen) {
        logProctor('CRITICAL: Manual Fullscreen Exit detected!', '#ef4444')
        registerSwitch('manual-fullscreen-exit')
        isFullscreen.value = false
        // Option: we could call enterForceFullscreen() again here to be REALLY forceful
      } else if (!isFullscreen.value && isWindowFullscreen) {
        isFullscreen.value = true
      }

      logProctor('Window transition detected — applying grace window', '#f59e0b')
      graceWindowUntil = Date.now() + 2000 
    })
    
    // 2. High-level focus tracking
    const unsubFocus = await win.onFocusChanged(({ payload: focused }) => {
      if (!focused) {
        registerSwitch('tauri-window-unfocus')
      } else {
        if (!isSwitchLocked) proctorStatus.value = 'secure'
      }
    })

    unlistenTauri.push(unsubResize, unsubFocus)
  } catch (e) { console.error('Native listeners setup failed:', e) }
}

// ===== BROWSER LAYERS =====

function onFocus() {
  if (!isSwitchLocked) proctorStatus.value = 'secure'
}

function onBlur() {
  registerSwitch('browser-blur')
}

function onVisibilityChange() {
  if (document.hidden) {
    registerSwitch('visibility-hidden')
  }
}

function pollFocus() {
  if (!document.hasFocus() && !isSwitchLocked) {
    registerSwitch('poll-detect')
  }
}

async function scanProcesses() {
  try {
    const report = await invoke('get_process_audit')
    if (report.flagged && report.flagged.length > 0) {
      flaggedProcesses.value = report.flagged
      proctorStatus.value = 'breach'
    } else {
      flaggedProcesses.value = []
    }
  } catch (e) { /* Dev mode fallback */ }
}

// ===== NAVIGATION =====
function openProblem(problemId) {
  currentProblemId.value = String(problemId)
  currentView.value = 'problem'
}

async function initDashboard() {
  loadState()
  try {
    const res = await api.getContest(props.contestId)
    contestData.value = res.data.data
    await api.contestStart(props.contestId)
    
    // AUTO-FULLSCREEN: Trigger immediately after contest init
    await enterForceFullscreen()
  } catch (e) { console.error('Dashboard init failed:', e) }
}

onMounted(async () => {
  await initDashboard()
  
  // 1. Native listeners
  await setupNativeListeners()
  
  // 2. Browser listeners
  window.addEventListener('focus', onFocus)
  window.addEventListener('blur', onBlur)
  document.addEventListener('visibilitychange', onVisibilityChange)
  
  // 3. Timers
  focusPollTimer = setInterval(pollFocus, 500)
  processTimer = setInterval(scanProcesses, 10000)
  scanProcesses()
})

onUnmounted(() => {
  window.removeEventListener('focus', onFocus)
  window.removeEventListener('blur', onBlur)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  unlistenTauri.forEach(u => typeof u === 'function' && u())
  clearInterval(focusPollTimer)
  clearInterval(processTimer)
})
</script>

<style scoped>
.slide-enter-active, .slide-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.slide-enter-from { opacity: 0; transform: translateX(20px); }
.slide-leave-to { opacity: 0; transform: translateX(-20px); }

.dashboard {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  background: #0a0a0a;
  color: #fff;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  overflow: hidden;
}

.proctor-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background: rgba(13, 13, 13, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
  z-index: 1000;
}

.proctor-left { display: flex; align-items: center; gap: 16px; }

.proctor-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
  padding: 6px 14px;
  border-radius: 20px;
  text-transform: uppercase;
}

.proctor-badge.secure {
  background: rgba(74, 222, 128, 0.1);
  color: #4ade80;
  border: 1px solid rgba(74, 222, 128, 0.2);
}
.proctor-badge.breach {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.2);
  animation: border-pulse 1.5s infinite;
}

@keyframes border-pulse {
  0%, 100% { border-color: rgba(239, 68, 68, 0.2); }
  50% { border-color: rgba(239, 68, 68, 0.6); }
}

.proctor-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: currentColor;
  animation: glow 2s infinite;
}

@keyframes glow {
  0%, 100% { opacity: 1; filter: blur(0); }
  50% { opacity: 0.4; filter: blur(2px); }
}

.switch-count {
  font-size: 12px;
  color: #f59e0b;
  font-weight: 700;
  background: rgba(245, 158, 11, 0.1);
  padding: 4px 10px;
  border-radius: 6px;
}

.flagged-info {
  font-size: 12px;
  color: #ef4444;
  font-weight: 700;
  background: rgba(239, 68, 68, 0.1);
  padding: 4px 10px;
  border-radius: 6px;
}

.proctor-right { display: flex; gap: 12px; align-items: center; }

.secure-badge {
  font-size: 10px;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.4);
  letter-spacing: 1px;
  background: rgba(255, 255, 255, 0.05);
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  white-space: nowrap;
}

.dashboard-content {
  flex: 1;
  overflow: hidden;
}
</style>
