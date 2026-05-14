<template>
  <div class="leaderboard-view">
    <div class="leaderboard-header">
      <div class="header-left">
        <h2 class="view-title">LIVE STANDINGS</h2>
        <p class="view-subtitle">Final rankings will be verified after proctor audit</p>
      </div>
      <div class="header-right">
        <div class="refresh-status" :class="{ 'syncing': loading }">
          <span class="refresh-icon">↻</span>
          {{ loading ? 'Updating...' : `Synced at ${lastSynced || 'pending'}` }}
        </div>
      </div>
    </div>

    <!-- Stats Summary -->
    <div class="leaderboard-stats">
      <div class="l-stat card">
        <span class="l-label">TOTAL USERS</span>
        <span class="l-value">{{ totalUsers }}</span>
      </div>
      <div class="l-stat card highlight">
        <span class="l-label">YOUR RANK</span>
        <span class="l-value">#{{ userRank || '—' }}</span>
      </div>
    </div>

    <!-- Rank List -->
    <div class="glass-sheet rank-container">
      <table class="rank-table">
        <thead>
          <tr>
            <th class="col-rank">RANK</th>
            <th class="col-user">COMPETITOR</th>
            <th class="col-score">SCORE</th>
            <th class="col-problems">BREAKDOWN</th>
          </tr>
        </thead>
        <tbody v-if="ranks.length > 0">
          <tr v-for="row in ranks" :key="row.user.id" :class="{ 'is-me': row.user.username === username }">
            <td class="col-rank">
              <span class="rank-badge" :data-rank="row.rank">{{ row.rank }}</span>
            </td>
            <td class="col-user">
              <div class="user-info">
                <span class="user-name">{{ row.user.username }}</span>
                <span class="me-tag" v-if="row.user.username === username">YOU</span>
              </div>
            </td>
            <td class="col-score">
              <span class="score-pill">
                {{ (ruleType || 'ACM').toLowerCase() === 'acm' ? row.accepted_number : row.total_score }}
              </span>
              <span class="score-label" v-if="(ruleType || 'ACM').toLowerCase() === 'acm'"> AC</span>
            </td>
            <td class="col-problems">
              <div class="problem-dots">
                <div 
                  v-for="(info, pid) in row.submission_info" 
                  :key="pid" 
                  class="p-dot" 
                  :class="{ 'ac': info === 0 || (info && info.is_ac === true) }"
                  v-tooltip="`Problem ${pid}`"
                ></div>
              </div>
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr>
            <td colspan="4" class="empty-msg">Waiting for scoreboard to propagate...</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="leaderboard-footer">
      <button class="btn-exit-app" @click="$emit('exit')">
        Close Secure Environment
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import api from '../api'

const props = defineProps({
  contestId: { type: String, required: true },
  username: { type: String, required: true },
  attemptId: { type: Number, default: null },
  ruleType: { type: String, default: 'ACM' }
})

defineEmits(['exit'])

const ranks = ref([])
const totalUsers = ref(0)
const userRank = ref(null)
const loading = ref(false)
const lastSynced = ref(null)
let pollTimer = null

async function fetchRanks() {
  if (loading.value) return
  loading.value = true
  try {
    const res = await api.getContestRank({
      contest_id: props.contestId,
      offset: 0,
      limit: 50,
      rule: (props.ruleType || 'ACM').toLowerCase()
    })
    
    if (res.data.data && res.data.data.results) {
      // PROPER ALGORITHM: If the server returns a results list, use it.
      // This allows seeing other participants (Admins/Students) in a unified standings.
      ranks.value = res.data.data.results
      totalUsers.value = res.data.data.total
      
      const me = ranks.value.find(r => r.user.username === props.username)
      if (me) userRank.value = me.rank
    }
    
    // HARD FALLBACK: Only create synthetic row if the list is TRULY empty and user has an overview
    if (ranks.value.length === 0) {
      console.log('[LEADERBOARD] Empty rank list, checking overview fallback...')
      const overviewRes = await api.getContestUserOverview(props.contestId)
      const ov = overviewRes.data.data
      if (ov) {
        totalUsers.value = Math.max(totalUsers.value, 1)
        ranks.value = [{
          rank: 1,
          user: { username: props.username, id: ov.user_id || ov.id },
          accepted_number: ov.accepted_number || 0,
          total_score: ov.total_score || 0,
          submission_info: ov.submission_info || {}
        }]
        userRank.value = 1
      }
    }
    lastSynced.value = new Date().toLocaleTimeString()
  } catch (e) {
    console.error('Failed to fetch ranks:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchRanks()
  pollTimer = setInterval(fetchRanks, 15000) // POLLING INCREASED: 15s for high-stakes live updates
  
  // LATE SYNC: Ensure contest is finalized on backend
  if (props.attemptId) {
    console.log('[LEADERBOARD] Background finalizing attempt:', props.attemptId)
    api.contestStop(props.attemptId).catch(e => {
       console.log('[LEADERBOARD] Attempt already finalized or failed:', e.message)
    })
  }
})

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})
</script>

<style scoped>
.leaderboard-view {
  padding: 40px;
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
  height: 100%;
  overflow-y: auto;
}

.leaderboard-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.view-title {
  font-size: 32px;
  font-weight: 900;
  letter-spacing: -1.5px;
  background: linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.4) 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.view-subtitle {
  font-size: 14px;
  color: rgba(255,255,255,0.3);
  margin-top: 4px;
}

.refresh-status {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  color: var(--nexus-primary);
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.refresh-icon { font-size: 14px; }
.syncing .refresh-icon { animation: rotate 1s linear infinite; }

@keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

.leaderboard-stats {
  display: flex;
  gap: 20px;
}

.l-stat {
  flex: 1;
  padding: 24px;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.05);
}

.l-stat.highlight {
  background: rgba(var(--nexus-primary-rgb), 0.05);
  border-color: rgba(var(--nexus-primary-rgb), 0.2);
}

.l-label {
  font-size: 10px;
  font-weight: 700;
  color: rgba(255,255,255,0.3);
  letter-spacing: 1px;
}

.l-value {
  font-size: 32px;
  font-weight: 800;
  color: var(--nexus-text-primary);
}

.glass-sheet {
  background: rgba(15, 15, 15, 0.4);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.03);
  border-radius: 24px;
  padding: 12px;
  box-shadow: 0 4px 40px rgba(0,0,0,0.5);
}

.rank-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.rank-table th {
  padding: 16px;
  font-size: 10px;
  font-weight: 800;
  color: rgba(255,255,255,0.2);
  text-transform: uppercase;
  letter-spacing: 1.5px;
  text-align: left;
}

.rank-table td {
  padding: 16px;
  border-bottom: 1px solid rgba(255,255,255,0.02);
}

.rank-table tr:last-child td { border: none; }

.rank-table tr.is-me {
  background: rgba(var(--nexus-primary-rgb), 0.05);
}

.rank-badge {
  width: 32px; height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.05);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 800;
  color: rgba(255,255,255,0.6);
}

.rank-badge[data-rank="1"] { background: linear-gradient(135deg, #fbbf24, #d97706); color: #000; }
.rank-badge[data-rank="2"] { background: linear-gradient(135deg, #94a3b8, #475569); color: #000; }
.rank-badge[data-rank="3"] { background: linear-gradient(135deg, #b45309, #78350f); color: #000; }

.user-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--nexus-text-primary);
}

.me-tag {
  font-size: 9px;
  font-weight: 800;
  padding: 2px 6px;
  background: var(--nexus-primary);
  border-radius: 4px;
  margin-left: 8px;
}

.score-pill {
  font-size: 14px;
  font-weight: 800;
  color: var(--nexus-primary);
  background: rgba(var(--nexus-primary-rgb), 0.1);
  padding: 4px 10px;
  border-radius: 8px;
}

.problem-dots {
  display: flex;
  gap: 6px;
}

.p-dot {
  width: 10px; height: 10px;
  border-radius: 2px;
  background: rgba(255,255,255,0.1);
}

.p-dot.ac { background: var(--nexus-success); box-shadow: 0 0 10px rgba(var(--nexus-primary-rgb), 0.3); }

.empty-msg {
  text-align: center;
  padding: 60px;
  color: rgba(255,255,255,0.2);
  font-size: 14px;
}

.leaderboard-footer {
  margin-top: 10px;
  display: flex;
  justify-content: center;
}

.btn-exit-app {
  padding: 16px 32px;
  background: var(--nexus-btn-alt);
  color: var(--nexus-danger);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-exit-app:hover {
  background: var(--nexus-danger);
  color: var(--nexus-text-primary);
}
</style>
