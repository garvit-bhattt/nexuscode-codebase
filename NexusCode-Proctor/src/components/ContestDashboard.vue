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
        <span class="user-id">👤 {{ username }}</span>
        <span class="secure-badge">
          ENFORCED ENVIRONMENT
        </span>
      </div>
    </div>

    <!-- MAIN VIEW AREA -->
    <div class="dashboard-content">
      <transition name="slide" mode="out-in">
        <ProblemView
          v-if="currentView === 'problem'"
          :contestId="contestId"
          :username="username"
          :problemId="currentProblemId"
          @back="currentView = 'lobby'"
          key="problem"
        />
        <ContestLobby
          v-else
          :contestId="contestId"
          :username="username"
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
  contestId: { type: String, required: true },
  username: { type: String, required: true }
})

const currentView = ref('lobby')
const currentProblemId = ref(null)
const attemptId = ref(null)
const isSyncing = ref(false)

async function fetchAttemptId() {
  try {
    const res = await api.getContestUserOverview(props.contestId)
    attemptId.value = res.data.data.id
    logProctor(`Session sync initialized (ID: ${attemptId.value})`)
  } catch (e) {
    logProctor(`Failed to initialize session sync: ${e.data || 'Network error'}`, '#ef4444')
  }
}
const contestData = ref({})
const isFullscreen = ref(false)
const switchCount = ref(0)
const proctorStatus = ref('secure')
const flaggedProcesses = ref([])

// ===== PROCTORING ENGINE STATE =====
const STORAGE_KEY = `proctor_switches_v5_${props.username}_${props.contestId}`
let isSwitchLocked = false 
let isCurrentlyAway = false // TRACKING: Is the user currently out of the app?
let graceWindowUntil = 0
let processTimer = null
let focusPollTimer = null
let fullscreenEnforceTimer = null
let unlistenTauri = []

function logProctor(msg, color = '#4ade80') {
  console.log(`%c[PROCTOR] ${msg}`, `color: ${color}; font-weight: bold;`)
}

// ===== PERSISTENCE =====
function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    const data = JSON.parse(saved)
    switchCount.value = data.count || 0
    if (switchCount.value > 0) proctorStatus.value = 'breach'
  } else {
    // Fresh start for this user/contest
    switchCount.value = 0
    proctorStatus.value = 'secure'
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    count: switchCount.value,
    lastUpdate: new Date().toISOString()
  }))
}

async function syncProctorData(source) {
  if (!attemptId.value) return
  isSyncing.value = true
  try {
    await api.contestProctor(attemptId.value, {
      switch_count: switchCount.value,
      last_breach_details: `Source: ${source} | Time: ${new Date().toLocaleTimeString()}`
    })
  } catch (e) {
    console.error('Proctor sync failed:', e)
  } finally {
    isSyncing.value = false
  }
}

// ===== CORE DETECTION ENGINE =====
function registerSwitch(source) {
  if (isSwitchLocked) return
  if (Date.now() < graceWindowUntil) {
    logProctor(`Ignored switch from ${source} (grace period)`)
    return
  }

  isSwitchLocked = true
  switchCount.value++
  proctorStatus.value = 'breach'
  saveState()
  logProctor(`BREACH DETECTED (${source}). Total: ${switchCount.value}`, '#ef4444')
  
  // Sync to database for Admin Panel
  syncProctorData(source)

  // Auto-enforce fullscreen if lost during a breach
  setTimeout(async () => {
    const win = getCurrentWindow()
    if (!(await win.isFullscreen())) {
      await enterForceFullscreen(1)
    }
  }, 1000)

  // Coalesce rapid events (400ms debounce)
  setTimeout(() => { isSwitchLocked = false }, 400)
}

// ===== FULLSCREEN ENFORCEMENT =====
async function enterForceFullscreen(attempts = 3) {
  logProctor(`Forceful Fullscreen attempt... (${attempts} remaining)`, '#a855f7')
  graceWindowUntil = Date.now() + 2500 
  
  try {
    const win = getCurrentWindow()
    await win.setFullscreen(true)
    isFullscreen.value = true
  } catch (e) {
    logProctor(`Fullscreen failed: ${e}`)
    if (attempts > 0) {
      setTimeout(() => enterForceFullscreen(attempts - 1), 1000)
    }
  }
}

// ===== NATIVE LISTENERS =====
async function setupNativeListeners() {
  try {
    const win = getCurrentWindow()

    // 1. Resize listener (Manual exit detection)
    const unsubResize = await win.onResized(async () => {
      const isWindowFullscreen = await win.isFullscreen()
      if (isFullscreen.value && !isWindowFullscreen) {
        logProctor('CRITICAL: Manual Fullscreen Exit!', '#ef4444')
        registerSwitch('manual-fullscreen-exit')
      }
    })
    unlistenTauri.push(unsubResize)

    // 2. Focus changed (Native level)
    const unsubFocus = await win.onFocusChanged(({ isFocused }) => {
      if (!isFocused) {
        if (!isCurrentlyAway) {
          isCurrentlyAway = true
          registerSwitch('native-focus-lost')
        }
      } else {
        isCurrentlyAway = false
      }
    })
    unlistenTauri.push(unsubFocus)

  } catch (e) { logProctor('Native listeners setup failed') }
}

// ===== BROWSER LISTENERS =====
function onFocus() {
  logProctor('Window focused')
  isCurrentlyAway = false
}

function onBlur() {
  if (!isCurrentlyAway) {
    isCurrentlyAway = true
    registerSwitch('browser-blur')
  }
}

function onVisibilityChange() {
  if (document.hidden && !isCurrentlyAway) {
    isCurrentlyAway = true
    registerSwitch('visibility-hidden')
  } else if (!document.hidden) {
    isCurrentlyAway = false
  }
}

function pollFocus() {
  if (!document.hasFocus()) {
    if (!isCurrentlyAway && !isSwitchLocked) {
      isCurrentlyAway = true
      registerSwitch('poll-detect')
    }
  } else {
    isCurrentlyAway = false
  }
}

async function scanProcesses() {
  try {
    const report = await invoke('get_process_audit')
    if (report.flagged && report.flagged.length > 0) {
      // If the list of flagged apps changed or we haven't synced this breach yet
      const newFlagged = report.flagged.filter(p => !flaggedProcesses.value.includes(p))
      if (newFlagged.length > 0) {
        syncProctorData(`flagged-apps: ${report.flagged.join(', ')}`)
      }
      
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
  fetchAttemptId()
  try {
    const res = await api.getContest(props.contestId)
    contestData.value = res.data.data
    await api.contestStart(props.contestId)
  } catch (e) { console.error('Dashboard init failed:', e) }
}

onMounted(async () => {
  initDashboard()
  
  const win = getCurrentWindow()
  
  // 1. Proactive Maximize
  try {
    await win.maximize()
    await win.setFocus()
  } catch (e) {}

  // 2. Force Fullscreen (Independent delay)
  setTimeout(() => {
    enterForceFullscreen(5)
  }, 500)

  // 3. Persistent Enforcement Loop
  fullscreenEnforceTimer = setInterval(async () => {
    const isWinFS = await win.isFullscreen()
    if (isFullscreen.value && !isWinFS && Date.now() > graceWindowUntil) {
      logProctor('Re-enforcing lost fullscreen...')
      await enterForceFullscreen(1)
    }
  }, 3000)

  // 4. Native listeners
  await setupNativeListeners()
  
  // 5. Browser listeners
  window.addEventListener('focus', onFocus)
  window.addEventListener('blur', onBlur)
  document.addEventListener('visibilitychange', onVisibilityChange)
  focusPollTimer = setInterval(pollFocus, 800)
  processTimer = setInterval(scanProcesses, 3000)
})

onUnmounted(() => {
  window.removeEventListener('focus', onFocus)
  window.removeEventListener('blur', onBlur)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  clearInterval(focusPollTimer)
  clearInterval(processTimer)
  clearInterval(fullscreenEnforceTimer)
  unlistenTauri.forEach(fn => fn())
})
</script>

<style scoped>
.dashboard {
  width: 100vw;
  height: 100vh;
  background: #0d0d0d;
  color: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.proctor-bar {
  height: 44px;
  background: #1a1a1a;
  border-bottom: 1px solid #333;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  font-size: 13px;
  font-weight: 600;
  z-index: 1000;
}

.proctor-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.proctor-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(74, 222, 128, 0.1);
  color: #4ade80;
}
.proctor-badge.breach {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.proctor-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 10px currentColor;
}

.switch-count {
  color: #f59e0b;
}

.flagged-info {
  color: #f87171;
}

.secure-badge {
  color: rgba(255,255,255,0.4);
  font-size: 11px;
  letter-spacing: 0.5px;
}

.user-id {
  color: #a855f7;
  font-weight: 700;
  margin-right: 12px;
  background: rgba(168, 85, 247, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
}

.dashboard-content {
  flex: 1;
  overflow: hidden;
  position: relative;
}

/* Transitions */
.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease-out;
}
.slide-enter-from { opacity: 0; transform: translateX(20px); }
.slide-leave-to { opacity: 0; transform: translateX(-20px); }
</style>
