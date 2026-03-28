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
        <button class="fullscreen-btn" @click="toggleFullscreen" v-if="!isFullscreen">
          ⛶ SECURE FULLSCREEN
        </button>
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

// ===== FULLSCREEN & NATIVE EVENTS =====

async function toggleFullscreen() {
  logProctor('Initiating Secure Fullscreen...')
  // Tight grace window for the transition animation
  graceWindowUntil = Date.now() + 800
  
  try {
    const win = getCurrentWindow()
    await win.setFullscreen(true)
    isFullscreen.value = true
    logProctor('Native Fullscreen applied')
  } catch (e) {
    logProctor('Fullscreen failed, falling back to Maximize', '#ef4444')
    const win = getCurrentWindow()
    await win.maximize()
    isFullscreen.value = true
  }
}

async function setupNativeListeners() {
  try {
    const win = getCurrentWindow()

    // Detect when window size changes (includes native Fullscreen / Green Button)
    const unsubResize = await win.onResized(() => {
      logProctor('Native resize detected — applying 800ms grace period', '#f59e0b')
      graceWindowUntil = Date.now() + 800 
    })
    
    // High-level window focus tracking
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

.proctor-right { display: flex; gap: 12px; }

.fullscreen-btn {
  background: #22c55e;
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 8px 18px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
}
.fullscreen-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(34, 197, 94, 0.4);
}
.fullscreen-btn:active { transform: translateY(0); }

.dashboard-content {
  flex: 1;
  overflow: hidden;
}
</style>
