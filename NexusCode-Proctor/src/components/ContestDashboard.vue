<template>
  <div class="dashboard" :class="{ 'fullscreen-mode': isFullscreen }">
    <!-- Proctor Bar -->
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

    <!-- Content Area -->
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

let processTimer = null
let focusPollTimer = null
let unlistenFocus = null

// ===== PERSISTENCE =====
// Switch count survives re-login — stored per contest
const STORAGE_KEY = `proctor_switches_${props.contestId}`

function loadSwitchCount() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) switchCount.value = parseInt(saved, 10) || 0
}

function saveSwitchCount() {
  localStorage.setItem(STORAGE_KEY, String(switchCount.value))
}

// ===== DEBOUNCE =====
// Multiple detection layers fire for the same event (blur + visibility + tauri + poll).
// Only count once per 1.5s window.
let lastSwitchTime = 0
const DEBOUNCE_MS = 1500

// Grace period: suppress switch detection during fullscreen transition or green button click
let graceUntil = 0

function registerSwitch(source = 'unknown') {
  const now = Date.now()

  // Skip if in grace period (fullscreen transition)
  if (now < graceUntil) return

  // Skip if within debounce window
  if (now - lastSwitchTime < DEBOUNCE_MS) return

  lastSwitchTime = now
  switchCount.value++
  proctorStatus.value = 'breach'
  saveSwitchCount()
  console.warn(`[PROCTOR] Switch detected (${source}). Total: ${switchCount.value}`)

  // Auto-recover after 2s if refocused
  setTimeout(() => {
    if (document.hasFocus()) proctorStatus.value = 'secure'
  }, 2000)
}

// ===== NAVIGATION =====

function openProblem(problemId) {
  currentProblemId.value = String(problemId)
  currentView.value = 'problem'
}

async function fetchContest() {
  try {
    const res = await api.getContest(props.contestId)
    contestData.value = res.data.data
  } catch (e) { console.error('Failed to fetch contest:', e) }
}

async function startContest() {
  try {
    await api.contestStart(props.contestId)
  } catch (e) { /* Already started or error */ }
}

// ===== FULLSCREEN =====
// Grant a 2s grace period so the animation doesn't trigger switch detection

async function toggleFullscreen() {
  // Set grace period BEFORE going fullscreen — the transition causes blur events
  graceUntil = Date.now() + 2000

  try {
    const win = getCurrentWindow()
    // Try native fullscreen first
    await win.setFullscreen(true)
    isFullscreen.value = true
  } catch (e) {
    console.error('Fullscreen failed, trying maximize:', e)
    try {
      const win = getCurrentWindow()
      await win.maximize()
      isFullscreen.value = true
    } catch (e2) { console.error('Maximize also failed:', e2) }
  }
}

// ===== DETECTION LAYERS =====

// 1. Browser blur/focus
function onBrowserBlur() {
  registerSwitch('browser-blur')
}
function onBrowserFocus() {
  proctorStatus.value = 'secure'
}

// 2. visibilitychange — macOS Spaces, desktop switching
function onVisibilityChange() {
  if (document.hidden) {
    registerSwitch('visibility-hidden')
  } else {
    proctorStatus.value = 'secure'
  }
}

// 3. Tauri window-level focus — overlays (Spotlight, ChatGPT, etc.)
async function setupTauriFocusTracking() {
  try {
    const win = getCurrentWindow()
    unlistenFocus = await win.onFocusChanged(({ payload: focused }) => {
      if (!focused) {
        registerSwitch('window-unfocus')
      } else {
        proctorStatus.value = 'secure'
      }
    })
  } catch (e) { console.error('Tauri focus tracking failed:', e) }
}

// 4. Polling — catches rapid switches that events might miss
let lastFocusState = true
function pollFocusState() {
  const currentlyFocused = document.hasFocus()
  if (lastFocusState && !currentlyFocused) {
    registerSwitch('poll-detect')
  }
  lastFocusState = currentlyFocused
  if (currentlyFocused) proctorStatus.value = 'secure'
}

// 5. Process scanning
async function runProcessScan() {
  try {
    const report = await invoke('get_process_audit')
    if (report.flagged && report.flagged.length > 0) {
      flaggedProcesses.value = report.flagged
      proctorStatus.value = 'breach'
    } else {
      flaggedProcesses.value = []
      if (document.hasFocus()) proctorStatus.value = 'secure'
    }
  } catch (e) { /* May fail in some environments */ }
}

// ===== LIFECYCLE =====

onMounted(async () => {
  loadSwitchCount()
  await fetchContest()
  await startContest()

  window.addEventListener('focus', onBrowserFocus)
  window.addEventListener('blur', onBrowserBlur)
  document.addEventListener('visibilitychange', onVisibilityChange)
  await setupTauriFocusTracking()

  focusPollTimer = setInterval(pollFocusState, 500)
  runProcessScan()
  processTimer = setInterval(runProcessScan, 10000)
})

onUnmounted(() => {
  window.removeEventListener('focus', onBrowserFocus)
  window.removeEventListener('blur', onBrowserBlur)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  if (unlistenFocus) unlistenFocus()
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
  padding: 8px 16px;
  background: rgba(0,0,0,0.5);
  border-bottom: 1px solid rgba(255,255,255,0.06);
  flex-shrink: 0;
  z-index: 100;
}

.proctor-left { display: flex; align-items: center; gap: 12px; }

.proctor-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  padding: 4px 12px;
  border-radius: 12px;
}

.proctor-badge.secure {
  background: rgba(74,222,128,0.1);
  color: #4ade80;
}
.proctor-badge.breach {
  background: rgba(239,68,68,0.1);
  color: #ef4444;
}

.proctor-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: currentColor;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.switch-count {
  font-size: 11px;
  color: #f59e0b;
  font-weight: 600;
}

.flagged-info {
  font-size: 11px;
  color: #ef4444;
  font-weight: 600;
}

.proctor-right { display: flex; gap: 8px; }

.fullscreen-btn {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  color: rgba(255,255,255,0.5);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1px;
  padding: 6px 14px;
  cursor: pointer;
  transition: all 0.2s;
}
.fullscreen-btn:hover { color: #fff; background: rgba(255,255,255,0.1); }

.dashboard-content {
  flex: 1;
  overflow: hidden;
}
</style>
