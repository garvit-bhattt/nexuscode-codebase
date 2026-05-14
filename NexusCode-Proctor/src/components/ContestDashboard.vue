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

    <!-- INITIALIZATION ERROR / COMPLETION OVERLAY -->
    <div class="error-overlay" v-if="initError">
      <div class="error-modal glass-panel" :class="{ 'completion-card': initError.includes('No active session') }">
        <div class="error-icon">{{ initError.includes('No active session') ? '✅' : '🔒' }}</div>
        <h2 class="error-title">{{ initError.includes('No active session') ? 'Contest Completed' : 'Security Initialization Failed' }}</h2>
        <div class="error-msg">
          <p v-if="initError.includes('No active session')">
            Great job, <strong>{{ username }}</strong>! Your contest has been successfully submitted and finalized. 
            You cannot re-enter this session.
          </p>
          <p v-else>{{ initError }}</p>
        </div>
        <button class="btn-exit" @click="confirmExitAndSubmit">
          {{ initError.includes('No active session') ? 'Close Application' : 'Restart App' }}
        </button>
      </div>
    </div>

    <!-- MAIN VIEW AREA -->
    <div class="dashboard-content" v-if="!isInitializing && !initError">
      <transition name="slide" mode="out-in">
        <ProblemView
          v-if="currentView === 'problem'"
          :contestId="contestId"
          :username="username"
          :problemId="currentProblemId"
          @back="currentView = 'lobby'"
          key="problem"
        />
        <LeaderboardView
          v-else-if="currentView === 'leaderboard' || isSubmitted"
          :contestId="contestId"
          :username="username"
          :attemptId="attemptId"
          :ruleType="contestData.rule_type"
          @exit="confirmExitAndSubmit"
          key="leaderboard"
        />
        <ContestLobby
          v-else
          :contestId="contestId"
          :username="username"
          :contestData="contestData"
          :attemptId="attemptId"
          @openProblem="openProblem"
          @submitted="isSubmitted = true"
          key="lobby"
        />
      </transition>
    </div>

    <!-- LOADING OVERLAY -->
    <div class="error-overlay loading-overlay" v-if="isInitializing && !initError">
      <div class="loading-modal glass-panel">
        <div class="loader"></div>
        <div class="loading-title">Verifying Identity</div>
        <div class="loading-msg">Entering secure environment...</div>
      </div>
    </div>

    <!-- EXIT PREVENTION OVERLAY -->
    <transition name="fade">
      <div class="exit-overlay" v-if="isExitOverlayVisible">
        <div class="exit-modal glass-panel">
          <div class="exit-icon">⚠</div>
          <h2 class="exit-title">Secure Session Active</h2>
          <p class="exit-msg">
            Quitting now will <strong>automatically submit</strong> your contest 
            and terminate the session. You will not be able to re-enter.
          </p>
          <div class="exit-actions">
            <button class="btn-cancel" @click="isExitOverlayVisible = false" :disabled="isQuitting">
              Back to Contest
            </button>
            <button class="btn-exit" @click="confirmExitAndSubmit" :disabled="isQuitting">
              {{ isQuitting ? 'Submitting...' : 'Submit & Exit' }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
<script setup>

import { ref, onMounted, onUnmounted } from 'vue'
import { invoke } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import ContestLobby from './ContestLobby.vue'
import ProblemView from './ProblemView.vue'
import LeaderboardView from './LeaderboardView.vue'
import api from '../api'

const props = defineProps({
  contestId: { type: String, required: true },
  username: { type: String, required: true }
})

const currentView = ref('lobby')
const currentProblemId = ref(null)
const attemptId = ref(null)
const isSyncing = ref(false)
const isExitOverlayVisible = ref(false)
const isQuitting = ref(false)
const isInitializing = ref(true)
const initError = ref(null)
const isSubmitted = ref(false)

// ===== ATOMIC INITIALIZATION =====
async function initDashboard(retryCount = 0) {
  isInitializing.value = true
  try {
    // 1. Fetch Basic Contest Info
    const contestRes = await api.getContest(props.contestId)
    contestData.value = contestRes.data.data

    // 2. Start/Resume Session (Returns full ContestAttempt data)
    const sessionRes = await api.contestStart(props.contestId)
    const data = sessionRes.data.data

    if (!data || !data.id) throw new Error('Failed to establish secure session')

    attemptId.value = data.id
    isSubmitted.value = !!data.finished_at
    
    // 3. SYNC SERVER -> CLIENT (Atomic)
    // Resume switch count and breach history from existing session
    logProctor(`Session initialized (ID: ${attemptId.value}) | Server Switches: ${data.fullscreen_exit_count}`, '#a855f7')
    
    switchCount.value = data.fullscreen_exit_count || 0
    if (switchCount.value > 0) proctorStatus.value = 'breach'
    
    breachHistory.value = data.violations || []
    if (data.flagged) {
      logProctor('CRITICAL: Account is flagged on server!', '#ef4444')
    }

    // 4. Finalize
    initError.value = null
    isInitializing.value = false
    
    startHeartbeat()
    preventSleep()
  } catch (e) {
    const rawError = e.data || e.msg || e.message || e.error || 'Network error'
    const errorMsg = typeof rawError === 'string' ? rawError : (rawError.message || 'Network error')
    
    // Retry Logic for Identity/Network transients
    if ((errorMsg.includes('Network error') || errorMsg.includes('timeout')) && retryCount < 3) {
      logProctor(`Security check unstable (Attempt ${retryCount + 1}). Retrying in 2s...`, '#f59e0b')
      await new Promise(r => setTimeout(r, 2000))
      return initDashboard(retryCount + 1)
    }

    logProctor(`Initialization failed: ${errorMsg}`, '#ef4444')

    // SPECIAL CASE: User already submitted. 
    // We still want to let them in (to see leaderboard) but keep proctoring active.
    if (errorMsg.toString().toLowerCase().includes('already submitted')) {
      logProctor('User has already submitted. Establishing restricted session...', '#6366f1')
      try {
        // Ensure contestData is fetched if it hasn't been yet (or if previous top-level fetch failed)
        if (!contestData.value?.id) {
          const res = await api.getContest(props.contestId)
          contestData.value = res.data.data
        }
        
        const overviewRes = await api.getContestUserOverview(props.contestId)
        if (overviewRes.data.data) {
          attemptId.value = overviewRes.data.data.id
          isSubmitted.value = true
          initError.value = null
          isInitializing.value = false
          startHeartbeat()
          return
        }
      } catch (inner) {
        logProctor(`Fallback overview fetch failed: ${inner.message}`)
      }
    }

    initError.value = `Identity Verification Failed: ${errorMsg}. Please restart the app.`
    isInitializing.value = false
  }
}

// ===== HEARTBEAT & POWER =====
let heartbeatTimer = null
function startHeartbeat() {
  if (heartbeatTimer) clearInterval(heartbeatTimer)
  heartbeatTimer = setInterval(async () => {
    if (!attemptId.value || isQuitting.value) return
    try {
      const report = await invoke('get_process_audit')
      await api.contestHeartbeat(props.contestId, {
        is_vm: report.is_vm,
        flagged_apps: report.flagged,
        switch_count: switchCount.value,
        os: report.os_version
      })
    } catch (e) { console.error('Heartbeat failed') }
  }, 30000) // 30s heartbeat
}

async function preventSleep() {
  try {
    const win = getCurrentWindow()
    await win.setAlwaysOnTop(true)
    logProctor('Always-on-top enforced (Sleep Prevention)')
  } catch (e) {}
}

// ===== EXIT PREVENTION =====
async function setupExitInterceptor() {
  const win = getCurrentWindow()
  
  // 1. Native Window Close (includes Close Button)
  unlistenTauri.push(await win.onCloseRequested((event) => {
    event.preventDefault()
    isExitOverlayVisible.value = true
  }))

  // 2. Keyboard Interceptor (Cmd+Q prevention)
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'q') {
      e.preventDefault()
      isExitOverlayVisible.value = true
    }
  })

  // 3. Proctor breaches from Rust
  unlistenTauri.push(await win.listen('proctor-breach', (event) => {
    const audit = event.payload
    if (audit.flagged && audit.flagged.length > 0) {
      // Deduplicate and sync
      const newFlagged = audit.flagged.filter(p => !flaggedProcesses.value.includes(p))
      if (newFlagged.length > 0) {
        logProctor(`RUST DETECTED BREACH: ${audit.flagged.join(', ')}`, '#ef4444')
        syncProctorData(`rust-flagged-apps: ${audit.flagged.join(', ')}`)
      }
      flaggedProcesses.value = audit.flagged
      proctorStatus.value = 'breach'
    } else {
      flaggedProcesses.value = []
    }
  }))
}

async function confirmExitAndSubmit() {
  if (isQuitting.value) return
  isQuitting.value = true
  
  logProctor('Exit requested. Flushing proctor logs...', '#ef4444')
  
  try {
    if (attemptId.value) {
      // 1. Mandatory Flush
      await syncProctorData('Final Flush on Exit')
      
      // 2. contestStop with Timeout
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Submission Timeout')), 4000)
      )
      
      await Promise.race([
        api.contestStop(attemptId.value),
        timeoutPromise
      ])
      
      logProctor('Final submission successful.')
    }
  } catch (e) {
    console.error('Final submission failed or timed out:', e)
  }
  
  // 3. CRITICAL: Invalidate session + clear local state BEFORE exit
  //    This prevents cross-user contamination when another user logs in next
  try { await api.logout() } catch (_) {}
  localStorage.clear()
  
  // Close the app regardless of API success
  logProctor('Terminating process...', '#ef4444')
  try {
    await invoke('force_exit')
  } catch (e) {
    const win = getCurrentWindow()
    await win.destroy()
  }
}

const contestData = ref({})
const isFullscreen = ref(false)
const switchCount = ref(0)
const proctorStatus = ref('secure')
const flaggedProcesses = ref([])
const totalAwaySeconds = ref(0)
let awayStartedAt = null
let breachHistory = ref([])
let currentBreach = null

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
    breachHistory.value = data.history || []
    if (switchCount.value > 0) proctorStatus.value = 'breach'
  } else {
    // Fresh start for this user/contest
    switchCount.value = 0
    breachHistory.value = []
    proctorStatus.value = 'secure'
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    count: switchCount.value,
    history: breachHistory.value,
    lastUpdate: new Date().toISOString()
  }))
}

async function syncProctorData(source) {
  if (!attemptId.value) return
  isSyncing.value = true
  try {
    await api.contestProctor(attemptId.value, {
      switch_count: switchCount.value,
      breach_history: breachHistory.value,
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
  
  // Start tracking individual duration
  currentBreach = {
    type: source,
    startTime: Date.now(),
  }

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
    const unsubFocus = await win.onFocusChanged((event) => {
      // Handle different Tauri argument signatures safely
      const focused = event?.payload !== undefined ? event.payload : (event?.isFocused !== undefined ? event.isFocused : event);
      
      if (!focused) {
        if (!isCurrentlyAway) {
          isCurrentlyAway = true
          registerSwitch('native-focus-lost')
          
          // BRUTAL FORCE FOCUS SNAP-BACK (Anti-Space-Swipe / Anti-Alt-Tab)
          logProctor('CRITICAL: Space shift detected. Snapping back!', '#ef4444')
          let forcePullCount = 0
          const aggressivePulls = setInterval(async () => {
            if (forcePullCount > 10) {
              clearInterval(aggressivePulls)
              return
            }
            try {
              await win.unminimize()
              await win.show()
              await win.setAlwaysOnTop(true)
              await win.setFocus()
            } catch(e) {}
            forcePullCount++
          }, 80) // 80ms bursts over ~800ms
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
  if (currentBreach) {
    const duration = Math.round((Date.now() - currentBreach.startTime) / 1000)
    totalAwaySeconds.value += duration
    
    breachHistory.value.push({
      ...currentBreach,
      endTime: Date.now(),
      duration: duration // in seconds
    })
    
    logProctor(`Finished breach: ${currentBreach.type} for ${duration}s. Total history: ${breachHistory.value.length}`)
    currentBreach = null
    saveState()
    syncProctorData('focus-regained')
  }
  isCurrentlyAway = false
}

function onBlur() {
  if (!isCurrentlyAway) {
    isCurrentlyAway = true
    registerSwitch('browser-blur')
    
    // BRUTAL FORCE FOCUS SNAP-BACK (Fallback)
    let forcePullCount = 0
    const aggressivePulls = setInterval(async () => {
      if (forcePullCount > 10) {
        clearInterval(aggressivePulls)
        return
      }
      try {
        const win = getCurrentWindow()
        await win.unminimize()
        await win.show()
        await win.setAlwaysOnTop(true)
        await win.setFocus()
      } catch(e) {}
      forcePullCount++
    }, 80)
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

// Dashboard initialization is now handled by the atomic initDashboard function above.
// It is called in onMounted to ensure all refs are ready.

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
  await setupExitInterceptor()
  
  // 5. Browser listeners
  window.addEventListener('focus', onFocus)
  window.addEventListener('blur', onBlur)
  document.addEventListener('visibilitychange', onVisibilityChange)
  focusPollTimer = setInterval(pollFocus, 800)
  processTimer = setInterval(scanProcesses, 3000)

  // 6. Disable right-click context menu & reload shortcuts (prevent accidental reloads)
  // document.addEventListener('contextmenu', (e) => e.preventDefault()) // Temporarily disabled for testing
  window.addEventListener('keydown', (e) => {
    // Block Ctrl+R / Cmd+R / F5 (reload)
    if ((e.ctrlKey || e.metaKey) && e.key === 'r') e.preventDefault()
    if (e.key === 'F5') e.preventDefault()
    // Block Ctrl+Shift+I / Cmd+Opt+I (DevTools)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'I') e.preventDefault()
  })
})

onUnmounted(() => {
  window.removeEventListener('focus', onFocus)
  window.removeEventListener('blur', onBlur)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  clearInterval(focusPollTimer)
  clearInterval(processTimer)
  clearInterval(fullscreenEnforceTimer)
  if (heartbeatTimer) clearInterval(heartbeatTimer)
  unlistenTauri.forEach(fn => fn())
})
</script>

<style scoped>
.dashboard {
  width: 100vw;
  height: 100vh;
  background: #050505;
  color: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.proctor-bar {
  height: 48px;
  background: rgba(15, 15, 15, 0.6);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  font-size: 13px;
  font-weight: 600;
  z-index: 1000;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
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

/* Exit Overlay Styles */
.exit-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.85);
  backdrop-filter: blur(20px);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.exit-modal {
  width: 100%;
  max-width: 440px;
  padding: 40px;
  text-align: center;
  border-color: rgba(245, 158, 11, 0.3);
  background: rgba(26, 26, 26, 0.95);
  box-shadow: 0 0 50px rgba(245, 158, 11, 0.1);
  animation: modal-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes modal-pop {
  from { opacity: 0; transform: scale(0.9) translateY(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.exit-icon {
  font-size: 48px;
  margin-bottom: 20px;
  color: #f59e0b;
  text-shadow: 0 0 20px rgba(245, 158, 11, 0.4);
}

.exit-title {
  font-size: 24px;
  font-weight: 800;
  color: #fff;
  margin-bottom: 12px;
}

.exit-msg {
  font-size: 15px;
  line-height: 1.6;
  color: rgba(255,255,255,0.6);
  margin-bottom: 30px;
}

.exit-msg strong {
  color: #ef4444;
}

.exit-actions {
  display: flex;
  gap: 12px;
}

.btn-cancel, .btn-exit {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.5) 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  border: 1px solid rgba(255,255,255,0.1);
}
.btn-cancel:hover:not(:disabled) {
  background: rgba(255,255,255,0.1);
  border-color: rgba(255,255,255,0.2);
}

.btn-exit {
  background: #ef4444;
  color: #fff;
  border: none;
}
.btn-exit:hover:not(:disabled) {
  background: #dc2626;
  box-shadow: 0 0 20px rgba(239, 68, 68, 0.3);
}

.btn-cancel:disabled, .btn-exit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Error Overlay */
.error-overlay {
  position: fixed;
  inset: 0;
  background: #000;
  z-index: 20000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.error-modal {
  border-color: rgba(239, 68, 68, 0.3);
  box-shadow: 0 0 100px rgba(239, 68, 68, 0.2);
  max-width: 500px;
}

.error-icon {
  font-size: 64px;
  margin-bottom: 24px;
  filter: drop-shadow(0 0 20px rgba(239, 68, 68, 0.5));
}

.error-title {
  color: #ef4444;
  font-size: 28px;
  margin-bottom: 16px;
}

.completion-card .error-title {
  color: #4ade80;
}

.completion-card {
  border-color: rgba(74, 222, 128, 0.3);
  box-shadow: 0 0 100px rgba(74, 222, 128, 0.15);
}

.error-msg strong {
  color: #fff;
  font-weight: 700;
}

/* Loading Overlay */
.loading-overlay {
  background: #0a0a0a;
}
.loading-modal {
  padding: 60px;
  max-width: 400px;
  border-color: rgba(99, 102, 241, 0.3);
  box-shadow: 0 0 80px rgba(99, 102, 241, 0.1);
}
.loading-title {
  font-size: 22px;
  font-weight: 800;
  color: #fff;
  margin: 24px 0 8px;
}
.loading-msg {
  color: rgba(255,255,255,0.4);
  font-size: 14px;
}

.loader {
  width: 48px;
  height: 48px;
  border: 3px solid rgba(99, 102, 241, 0.2);
  border-radius: 50%;
  display: inline-block;
  position: relative;
  box-sizing: border-box;
  animation: rotation 1s linear infinite;
  margin: 0 auto;
}
.loader::after {
  content: '';  
  box-sizing: border-box;
  position: absolute;
  left: 0;
  top: 0;
  background: #6366f1;
  width: 12px;
  height: 12px;
  transform: translate(-50%, 50%);
  border-radius: 50%;
  box-shadow: 0 0 15px #6366f1;
}

@keyframes rotation {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
