<template>
  <div class="contest-lobby">
    <!-- Header -->
    <div class="lobby-header">
      <div class="header-meta">
        <div class="status-pill live" v-if="contestData.status === 0">
          <span class="pulse-dot"></span>
          <span>LIVE</span>
        </div>
        <div class="status-pill" v-else>
          <span>{{ contestData.status === 1 ? 'UPCOMING' : 'ENDED' }}</span>
        </div>
        <div class="timer-pill" v-if="countdown">
          <span class="mono">{{ countdown }}</span>
        </div>
      </div>
      <div class="user-welcome">Welcome, <span class="user-name-highlight">{{ username }}</span></div>
      <h1 class="contest-title">{{ contestData.title }}</h1>
      
      <!-- SUBMIT BUTTON IN HEADER (FOR RELIABILITY) -->
      <div v-if="!isFinished" class="header-action">
        <button v-if="!confirming" class="btn-primary btn-danger btn-huge" @click="confirming = true" :disabled="submitting">
          {{ submitting ? 'FINALIZING...' : 'SUBMIT CONTEST' }}
        </button>
        <div v-else class="confirm-box">
          <span class="confirm-msg">Finalize your answers?</span>
          <button 
            class="btn-confirm debug-target" 
            @click="handleFinalSubmit" 
            @click.capture="console.log('CAPTURE CLICK')"
            @mousedown="console.log('MOUSEDOWN')"
            :disabled="submitting"
            style="position: relative; z-index: 10000 !important; cursor: pointer !important; pointer-events: auto !important;"
          >
            {{ submitting ? 'WAIT...' : 'YES, SUBMIT' }}
          </button>
          <button class="btn-cancel" @click="confirming = false" :disabled="submitting" style="position: relative; z-index: 10000 !important;">CANCEL</button>
          <div v-show="submitting || true" class="force-link" @click="emit('submitted')" style="margin-left: 10px; font-size: 10px; color: #6366f1; text-decoration: underline; cursor: pointer; position: relative; z-index: 10000 !important; pointer-events: auto !important;">
            FORCE FINISH (Click this if buttons fail)
          </div>
        </div>
      </div>
    </div>


    <!-- Layout Grid -->
    <div class="layout-grid">
      <!-- Problem Table -->
      <div class="main-col">
        <div class="glass-sheet">
          <table class="problem-table" v-if="problems.length > 0">
            <thead>
              <tr>
                <th class="col-status">STATUS</th>
                <th class="col-name">CHALLENGE</th>
                <th class="col-diff">LEVEL</th>
                <th class="col-score">SCORE</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="problem in problems" :key="problem.id" @click="$emit('openProblem', problem._id)" class="problem-row">
                <td class="col-status">
                  <div class="status-icon success" v-if="problem.my_status === 0">✓</div>
                  <div class="status-icon error" v-else-if="problem.my_status !== null && problem.my_status !== undefined && problem.my_status !== -10">✗</div>
                  <div class="status-icon idle" v-else>
                    <div class="dot"></div>
                  </div>
                </td>
                <td class="col-name">
                  <span class="problem-title">{{ problem.title }}</span>
                </td>
                <td class="col-diff">
                  <span class="level-tag" :class="getDiffClass(problem)">{{ getDifficulty(problem) }}</span>
                </td>
                <td class="col-score">
                  <span class="score-val mono">{{ problem.my_score || 0 }} / {{ problem.total_score || 100 }}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div v-else class="empty-state">
            <p>Loading challenges...</p>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="side-col">
        <!-- Rank Card -->
        <div class="glass-sheet stat-card">
          <div class="stat-header">
            <span class="stat-label">Contest Rank</span>
            <button class="refresh-btn" @click="fetchRank" :disabled="loadingRank">⟳</button>
          </div>
          <div class="stat-hero" v-if="userRank && userRank.rank">
            <span class="unit">#</span>{{ userRank.rank }}
          </div>
          <div class="stat-hero dim" v-else>—</div>
          <div class="stat-footer">
            {{ userRank && userRank.total ? `out of ${userRank.total} users` : 'Awaiting participation' }}
          </div>
        </div>


        <!-- Metrics Card -->
        <div class="glass-sheet stat-card">
          <div class="stat-header">
            <span class="stat-label">Performance</span>
          </div>
          <div class="metrics-row">
            <div class="metric">
              <span class="m-label">SCORE</span>
              <span class="m-value">{{ overview?.total_score || 0 }}</span>
            </div>
            <div class="metric-divider"></div>
            <div class="metric">
              <span class="m-label">SOLVED</span>
              <span class="m-value">{{ attemptedCount }} / {{ problems.length }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Finished Overlay -->
    <div v-if="isFinished" class="finished-overlay">
      <div class="finished-content">
        <div class="check-icon">✓</div>
        <h2>CONTEST COMPLETED</h2>
        <p>Your performance has been recorded. Final standings will update once scoring is finalized.</p>
        <div class="finished-stats">
          <div class="f-stat">
            <span class="f-label">SCORE</span>
            <span class="f-value">{{ overview?.total_score || 0 }}</span>
          </div>
          <div class="f-stat">
            <span class="f-label">SOLVED</span>
            <span class="f-value">{{ acCount }} / {{ problems.length }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import api from '../api'

const props = defineProps({
  contestId: { type: String, required: true },
  username: { type: String, required: true },
  contestData: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['openProblem', 'submitted'])

const problems = ref([])
const overview = ref(null)
const userRank = ref(null)
const loadingRank = ref(false)
const submitting = ref(false)
const countdown = ref('')
const confirming = ref(false)
let countdownTimer = null
let rankTimer = null

const attemptedCount = computed(() => {
  return problems.value.filter(p =>
    p.my_status !== null && p.my_status !== undefined && p.my_status !== -10
  ).length
})

const acCount = computed(() => {
  if (!overview.value?.problem_stats) return 0
  return overview.value.problem_stats.filter(ps => ps.best_result === 0).length
})

const isFinished = computed(() => {
  return overview.value?.finished_at != null
})

function getDifficulty(p) {
  if (p.difficulty) return p.difficulty
  const id = parseInt(p._id)
  if (id % 3 === 0) return 'Hard'
  if (id % 2 === 0) return 'Medium'
  return 'Easy'
}

function getDiffClass(p) {
  return `diff-${getDifficulty(p).toLowerCase()}`
}

async function fetchProblems() {
  try {
    const res = await api.getContestProblemList(props.contestId)
    problems.value = res.data.data
  } catch (e) { console.error('Failed to fetch problems:', e) }
}

async function fetchOverview() {
  console.log('[LOBBY] Fetching overview for contest:', props.contestId)
  try {
    const res = await api.getContestUserOverview(props.contestId)
    console.log('[LOBBY] Overview API Response:', res.data.data)
    overview.value = res.data.data
  } catch (e) { 
    console.error('[LOBBY] Failed to fetch overview:', e)
    alert('Error loading session data. Please try the Refresh Link.')
  }
}

async function fetchRank() {
  loadingRank.value = true
  try {
    const totalRes = await api.getContestRank({
      contest_id: props.contestId, offset: 0, limit: 1,
      rule: (props.contestData.rule_type || 'ACM').toLowerCase()
    })
    // For now just show the total, rank search needs username
    userRank.value = { total: totalRes.data.data.total, rank: null }
  } catch (e) { console.error('Rank fetch failed:', e) }
  loadingRank.value = false
}

function updateCountdown() {
  if (!props.contestData.end_time) return
  const end = new Date(props.contestData.end_time).getTime()
  const now = Date.now()
  const diff = end - now
  if (diff <= 0) {
    countdown.value = 'Ended'
    return
  }
  const h = Math.floor(diff / 3600000)
  const m = Math.floor((diff % 3600000) / 60000)
  const s = Math.floor((diff % 60000) / 1000)
  countdown.value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

async function handleFinalSubmit() {
  alert('ACTION TRIGGERED! Trying API...')
  console.log('[LOBBY] Final submit triggered.')
  if (!overview.value?.id) {
    alert('Session missing. Attempting refresh...')
    await fetchOverview()
    if (!overview.value?.id) {
      alert('Could not find session. Please refresh the app.')
      return
    }
  }
  
  submitting.value = true
  try {
    console.log('[LOBBY] Calling API STOP for:', overview.value.id)
    await api.contestStop(overview.value.id)
    alert('API SUCCESS! Transitioning to leaderboard...')
    emit('submitted') 
  } catch (e) {
    console.error('[LOBBY] Submit failed:', e)
    alert('Submit failed: ' + (e.data?.error || e.message || 'Check network tab'))
    confirming.value = false
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  window.addEventListener('mousedown', (e) => {
    if (e.target.closest('.debug-target') || e.target.closest('.force-link')) {
      alert('HARDWARE CLICK DETECTED ON: ' + e.target.innerText)
    }
  })
  fetchProblems()
  fetchOverview()
  fetchRank()
  updateCountdown()
  countdownTimer = setInterval(updateCountdown, 1000)
  rankTimer = setInterval(fetchRank, 30000)
})

onUnmounted(() => {
  clearInterval(countdownTimer)
  clearInterval(rankTimer)
})

// Expose refresh for parent
defineExpose({ refresh: () => { fetchProblems(); fetchOverview(); } })
</script>

<style scoped>
.contest-lobby {
  padding: 40px;
  height: 100%;
  overflow-y: auto;
  background: #050505;
}

.lobby-header {
  margin-bottom: 40px;
}

.header-meta {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.status-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.5);
}

.status-pill.live {
  background: rgba(74, 222, 128, 0.1);
  color: #4ade80;
  border-color: rgba(74, 222, 128, 0.2);
}

.pulse-dot {
  width: 6px; height: 6px;
  background: currentColor;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.timer-pill {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  color: #fff;
}

.mono { font-family: 'JetBrains Mono', monospace; }

.contest-title {
  font-size: 48px;
  font-weight: 900;
  letter-spacing: -2px;
  line-height: 1;
  margin-top: 8px;
  background: linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.5) 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.user-welcome {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255,255,255,0.4);
  margin-bottom: 4px;
}

.user-name-highlight {
  color: #a855f7;
  font-weight: 700;
}

/* Grid & Spacing */
.layout-grid {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 32px;
  align-items: start;
  max-width: 1400px;
  margin: 0 auto;
}

@media (max-width: 1100px) {
  .layout-grid {
    grid-template-columns: 1fr;
  }
  .side-col {
    order: -1; /* Sidebar above problematic list on small windows */
  }
}

.glass-sheet {
  background: rgba(15, 15, 15, 0.4);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.03);
  border-radius: 20px;
  padding: 32px;
  box-shadow: 
    0 4px 20px rgba(0,0,0,0.4),
    inset 0 1px 0 0 rgba(255, 255, 255, 0.05);
}

/* Problem Table */
.problem-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.problem-table thead th {
  padding: 12px 16px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: rgba(255,255,255,0.25);
  text-transform: uppercase;
  text-align: left;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.problem-row {
  cursor: pointer;
  transition: background 0.2s;
}

.problem-row:hover {
  background: rgba(255,255,255,0.04);
}

.problem-row:hover .problem-title {
  color: #6366f1;
}

.problem-row td {
  padding: 24px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.02);
  transition: all 0.2s ease;
}

.problem-row:hover td {
  background: rgba(99, 102, 241, 0.03);
  border-bottom-color: rgba(99, 102, 241, 0.1);
}

.problem-row:last-child td {
  border-bottom: none;
}

.status-icon {
  width: 28px; height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
}
.status-icon.success { background: rgba(74,222,128,0.15); color: #4ade80; }
.status-icon.error { background: rgba(239,68,68,0.15); color: #ef4444; }
.status-icon.idle .dot {
  width: 5px; height: 5px;
  background: rgba(255,255,255,0.15);
  border-radius: 50%;
}

.problem-title {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  transition: color 0.2s;
}

.level-tag {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 3px 10px;
  border-radius: 12px;
  text-transform: uppercase;
}
.level-tag.diff-easy { color: #4ade80; background: rgba(74,222,128,0.1); }
.level-tag.diff-medium { color: #f59e0b; background: rgba(245,158,11,0.1); }
.level-tag.diff-hard { color: #ef4444; background: rgba(239,68,68,0.1); }

.score-val { font-size: 14px; color: rgba(255,255,255,0.7); }

.empty-state {
  text-align: center;
  padding: 40px;
  color: rgba(255,255,255,0.3);
}

/* Side Column */
.side-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stat-card { text-align: center; }

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.stat-label {
  font-size: 10px;
  font-weight: 700;
  color: rgba(255,255,255,0.3);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.refresh-btn {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  color: rgba(255,255,255,0.5);
  width: 28px; height: 28px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}
.refresh-btn:hover { color: #fff; background: rgba(255,255,255,0.1); }

.stat-hero {
  font-size: 48px;
  font-weight: 800;
  letter-spacing: -2px;
  margin: 8px 0;
  color: #fff;
}
.stat-hero.dim { color: rgba(255,255,255,0.15); }
.stat-hero .unit {
  font-size: 20px;
  color: rgba(255,255,255,0.2);
  margin-right: 2px;
}

.stat-footer {
  font-size: 12px;
  color: rgba(255,255,255,0.3);
}

.missing-id-link {
  margin-top: 8px;
  color: #6366f1;
  text-decoration: underline;
  cursor: pointer;
  font-weight: 600;
}
.missing-id-link:hover {
  color: #818cf8;
}

.metrics-row {
  display: flex;
  justify-content: center;
  gap: 24px;
  align-items: center;
}

.metric { text-align: center; }
.m-label {
  display: block;
  font-size: 10px;
  font-weight: 700;
  color: rgba(255,255,255,0.25);
  letter-spacing: 1px;
  margin-bottom: 4px;
}
.m-value {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
}

.metric-divider {
  width: 1px;
  height: 40px;
  background: rgba(255,255,255,0.08);
}

/* Actions */
.action-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn-primary {
  width: 100%;
  padding: 14px;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary:hover:not(:disabled) {
  background: #5558e6;
  transform: translateY(-1px);
}
.btn-primary.btn-danger {
  background: #ef4444;
}
.btn-primary.btn-danger:hover:not(:disabled) {
  background: #dc2626;
  box-shadow: 0 4px 20px rgba(239, 68, 68, 0.3);
}

.btn-huge {
  font-size: 18px;
  padding: 16px 32px;
  width: auto;
  min-width: 240px;
}

.header-action {
  margin-top: 24px;
}

.confirm-box {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(239, 68, 68, 0.1);
  padding: 12px 24px;
  border-radius: 12px;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.confirm-msg {
  color: #ef4444;
  font-weight: 700;
  font-size: 14px;
}

.btn-confirm {
  background: #ef4444;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 700;
  cursor: pointer;
}

.btn-cancel {
  background: rgba(255,255,255,0.1);
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}
.btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

.action-hint {
  font-size: 10px;
  color: rgba(255,255,255,0.2);
  text-align: center;
  margin-top: 4px;
}

/* Finished Overlay */
.finished-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.9);
  backdrop-filter: blur(20px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: 16px;
}

.finished-content {
  text-align: center;
  max-width: 400px;
}

.check-icon {
  width: 64px; height: 64px;
  background: rgba(74,222,128,0.15);
  color: #4ade80;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  margin: 0 auto 24px;
}

.finished-content h2 {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: 2px;
  margin-bottom: 12px;
}

.finished-content p {
  font-size: 14px;
  color: rgba(255,255,255,0.5);
  line-height: 1.6;
  margin-bottom: 24px;
}

.finished-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
}

.f-stat { text-align: center; }
.f-label { display: block; font-size: 10px; color: rgba(255,255,255,0.3); letter-spacing: 1px; margin-bottom: 4px; }
.f-value { font-size: 28px; font-weight: 800; color: #fff; }
</style>
