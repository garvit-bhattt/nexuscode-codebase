<script setup>
import { ref, onMounted } from 'vue'
import { fetch as tauriFetch } from '@tauri-apps/plugin-http'
import ContestDashboard from './components/ContestDashboard.vue'

// App states: 'login' | 'contests' | 'dashboard'
const appState = ref('login')
const isLoading = ref(false)
const errorMsg = ref('')

// Login
const username = ref('')
const password = ref('')

// Contests
const contests = ref([])
const selectedContest = ref(null)

// Dashboard
const contestId = ref(null)
const sessionToken = ref(null)

const API_BASE = 'http://localhost:8000/api'

async function login() {
  if (!username.value || !password.value) {
    errorMsg.value = 'Enter your username and password'
    return
  }

  isLoading.value = true
  errorMsg.value = ''

  try {
    const res = await tauriFetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.value,
        password: password.value
      })
    })

    const data = await res.json()
    if (data.error) {
      errorMsg.value = data.data || 'Invalid credentials'
      isLoading.value = false
      return
    }

    // Login success — fetch desktop-only contests
    sessionToken.value = 'authenticated'
    await fetchContests()
    appState.value = 'contests'
  } catch (e) {
    errorMsg.value = 'Cannot reach NexusCode servers. Is the backend running?'
  } finally {
    isLoading.value = false
  }
}

async function fetchContests() {
  try {
    const res = await tauriFetch(`${API_BASE}/contests?limit=50`)
    const data = await res.json()
    if (!data.error && data.data) {
      // Filter to only Desktop Only contests that are running (0) or upcoming (1)
      contests.value = data.data.results.filter(c => 
        c.platform_type === 'Desktop Only' && c.status >= 0
      )
    }
  } catch (e) {
    console.error('Failed to fetch contests:', e)
  }
}

function selectContest(contest) {
  selectedContest.value = contest
}

function launchContest() {
  if (!selectedContest.value) return
  contestId.value = String(selectedContest.value.id)
  appState.value = 'dashboard'
}

function logout() {
  appState.value = 'login'
  username.value = ''
  password.value = ''
  errorMsg.value = ''
  contests.value = []
  selectedContest.value = null
  contestId.value = null
  sessionToken.value = null
}
</script>

<template>
  <div class="proctor-app">
    <div class="bg-glow"></div>

    <transition name="fade" mode="out-in">
      <!-- DASHBOARD -->
      <ContestDashboard
        v-if="appState === 'dashboard'"
        :contestId="contestId"
        :proctorToken="sessionToken"
        key="dashboard"
      />

      <!-- CONTEST SELECTION -->
      <div v-else-if="appState === 'contests'" class="panel-wrapper" key="contests">
        <div class="panel glass-panel">
          <div class="panel-logo">NEXUSCODE PROCTOR</div>
          <div class="panel-title">Select Contest</div>
          <div class="panel-subtitle">Showing Desktop Only contests</div>

          <div class="contest-list" v-if="contests.length > 0">
            <div
              v-for="c in contests"
              :key="c.id"
              class="contest-card"
              :class="{ selected: selectedContest && selectedContest.id === c.id }"
              @click="selectContest(c)"
            >
              <div class="contest-status" :class="c.status === 0 ? 'live' : 'upcoming'">
                {{ c.status === 0 ? 'LIVE' : 'UPCOMING' }}
              </div>
              <div class="contest-title">{{ c.title }}</div>
              <div class="contest-rule">{{ c.rule_type }}</div>
            </div>
          </div>

          <div v-else class="empty-state">
            No Desktop Only contests available right now.
          </div>

          <button
            class="btn-primary"
            :disabled="!selectedContest"
            @click="launchContest"
          >
            Enter Secure Environment →
          </button>

          <button class="btn-text" @click="logout">← Sign Out</button>
        </div>
      </div>

      <!-- LOGIN -->
      <div v-else class="panel-wrapper" key="login">
        <div class="panel glass-panel">
          <div class="panel-logo">NEXUSCODE PROCTOR</div>
          <div class="panel-title">Secure Login</div>
          <div class="panel-subtitle">Sign in with your NexusCode account</div>

          <div class="form-group">
            <input
              v-model="username"
              type="text"
              placeholder="Username"
              class="form-input"
              @keyup.enter="$refs.passInput?.focus()"
            />
            <input
              ref="passInput"
              v-model="password"
              type="password"
              placeholder="Password"
              class="form-input"
              @keyup.enter="login"
            />
          </div>

          <div v-if="errorMsg" class="form-error">{{ errorMsg }}</div>

          <button class="btn-primary" @click="login" :disabled="isLoading">
            {{ isLoading ? 'Authenticating...' : 'Sign In' }}
          </button>

          <div class="panel-footer">
            Proctored environment for high-stakes contests
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

.proctor-app {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  width: 100vw;
  background: #0a0a0a;
  position: relative;
  overflow: hidden;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.bg-glow {
  position: absolute;
  top: -30%;
  left: 50%;
  transform: translateX(-50%);
  width: 120%;
  height: 120%;
  background: radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.12) 0%, transparent 60%);
  pointer-events: none;
}

.panel-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  z-index: 10;
}

.panel {
  width: 420px;
  max-height: 80vh;
  overflow-y: auto;
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  text-align: center;
}

.glass-panel {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  backdrop-filter: blur(40px);
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.5);
}

.panel-logo {
  font-size: 14px;
  font-weight: 900;
  letter-spacing: 5px;
  color: #6366f1;
  text-shadow: 0 0 30px rgba(99, 102, 241, 0.4);
}

.panel-title {
  font-size: 26px;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.5px;
}

.panel-subtitle {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.4);
  margin-top: -8px;
}

/* Form */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-input {
  width: 100%;
  padding: 16px 18px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: #fff;
  font-size: 15px;
  outline: none;
  transition: all 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
  background: rgba(255, 255, 255, 0.08);
}

.form-input::placeholder {
  color: rgba(255, 255, 255, 0.25);
}

.form-error {
  color: #ef4444;
  font-size: 13px;
  font-weight: 500;
  background: rgba(239, 68, 68, 0.1);
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

/* Buttons */
.btn-primary {
  width: 100%;
  padding: 16px;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background: #5558e6;
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.3);
}

.btn-primary:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-text {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.35);
  font-size: 13px;
  cursor: pointer;
  padding: 8px;
  transition: color 0.2s;
}

.btn-text:hover {
  color: #fff;
}

.panel-footer {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.2);
  margin-top: 4px;
}

/* Contest List */
.contest-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 300px;
  overflow-y: auto;
  text-align: left;
}

.contest-card {
  padding: 16px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.contest-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.15);
}

.contest-card.selected {
  border-color: #6366f1;
  background: rgba(99, 102, 241, 0.1);
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
}

.contest-status {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
  margin-bottom: 6px;
}

.contest-status.live {
  color: #4ade80;
}

.contest-status.upcoming {
  color: #818cf8;
}

.contest-title {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 4px;
}

.contest-rule {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
}

.empty-state {
  padding: 30px 0;
  color: rgba(255, 255, 255, 0.3);
  font-size: 14px;
}
</style>
