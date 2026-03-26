<script setup>
import { ref, onMounted } from "vue";
import { invoke } from "@tauri-apps/api/core";

const fingerprint = ref("PENDING_HANDSHAKE...");
const isVm = ref(false);
const isLockdown = ref(false);
const isWaiting = ref(false);
const countdown = ref(30);
const backendUrl = ref("http://localhost:8000"); // Default for dev
const sessionToken = ref("");
const contestId = ref("");
const errorMsg = ref("");

onMounted(async () => {
    // 1. Check for VM
    isVm.value = await invoke("is_vm_detected");
    if (isVm.value) {
        errorMsg.value = "SECURITY VIOLATION: VIRTUAL MACHINE DETECTED. ACCESS DENIED.";
        return;
    }

    // 2. Get Fingerprint
    try {
        fingerprint.value = await invoke("get_fingerprint");
    } catch (e) {
        errorMsg.value = "HARDWARE ERROR: UNABLE TO GENERATE FINGERPRINT.";
    }

    // 3. Listen for Deep Link Protocol
    import("@tauri-apps/api/event").then(({ listen }) => {
        listen("on-protocol-start", (event) => {
            const { token, contest_id } = event.payload;
            sessionToken.value = token;
            contestId.value = contest_id;
            startWaitingPeriod();
        });
    });
});

async function startWaitingPeriod() {
    isWaiting.value = true;
    countdown.value = 30;
    
    // Rust side already activated strict mode via on_open_url
    const timer = setInterval(() => {
        countdown.value--;
        if (countdown.value <= 0) {
            clearInterval(timer);
            initiateLockdown();
        }
    }, 1000);
}

async function initiateLockdown() {
    if (!sessionToken.value || !contestId.value) {
        errorMsg.value = "INPUT ERROR: SESSION TOKEN AND CONTEST ID REQUIRED.";
        return;
    }

    try {
        await invoke("start_lockdown");
        
        // Deactivate strict mode after initial scrub to allow normal app operation
        await invoke("stop_strict_mode");
        
        isLockdown.value = true;
        isWaiting.value = false;
        errorMsg.value = "";

        // Navigate to Contest Lobby inside the Desktop App
        setTimeout(() => {
            window.location.href = `${backendUrl.value}/contest/${contestId.value}/lobby`;
        }, 1500);

    } catch (e) {
        errorMsg.value = `INITIATION FAILED: ${e}`;
    }
}
</script>

<template>
  <main class="sentinel-wrapper" :class="{ 'lockdown': isLockdown, 'violation': isVm }">
    <div class="glass-hud">
      <header class="hud-header">
        <div class="pulsing-dot" :class="{ 'active': isLockdown, 'alert': isVm }"></div>
        <h1 class="scramble-text">NEXUS-SOVEREIGN // SENTINEL</h1>
      </header>

      <section v-if="isVm" class="violation-overlay">
        <div class="warning-icon">⚠</div>
        <h2>INTEGRITY BREACH</h2>
        <p>{{ errorMsg }}</p>
        <div class="hardware-id">ID: {{ fingerprint }}</div>
      </section>

      <section v-else class="status-panel">
        <div class="intel-grid">
          <div class="intel-item">
            <label>HARDWARE ID</label>
            <div class="value">{{ fingerprint }}</div>
          </div>
          <div class="intel-item">
            <label>ENVIRONMENT</label>
            <div class="value success">NATIVE HARDWARE</div>
          </div>
        </div>

        <div v-if="!isLockdown && !isWaiting" class="init-form">
          <div class="input-group">
            <label>VAULT ENDPOINT</label>
            <input v-model="backendUrl" placeholder="https://..." />
          </div>
          <div class="input-group">
            <label>SESSION TOKEN</label>
            <input v-model="sessionToken" placeholder="Vault-issued token..." type="password" />
          </div>
          <div class="input-group">
            <label>CONTEST ID</label>
            <input v-model="contestId" placeholder="Target Contest ID..." />
          </div>
          <button @click="initiateLockdown" class="btn-lockdown">INITIATE LOCKDOWN</button>
        </div>

        <div v-if="isWaiting" class="waiting-scrubber">
            <div class="scrub-header">
                <span class="warning-blink">SYSTEM SCRUB IN PROGRESS</span>
                <h2>MANDATORY WAIT: {{ countdown }}s</h2>
                <p>Sentinel is closing all unauthorized applications. Do not attempt to open any other software.</p>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" :style="{ width: ((30 - countdown) / 30 * 100) + '%' }"></div>
            </div>
        </div>

        <div v-else-if="isLockdown" class="lockdown-status">
          <div class="status-badge animated-border">
            <span>SECURE SESSION ACTIVE</span>
          </div>
          <div class="telemetry-log">
            <div class="log-entry">> Reaper: Monitoring background processes...</div>
            <div class="log-entry">> Security: High-integrity environment established.</div>
            <div class="log-entry">> Vault: Authenticated via hardware-signed proof.</div>
          </div>
        </div>

        <p v-if="errorMsg" class="error-text">{{ errorMsg }}</p>
      </section>

      <footer class="hud-footer">
        <div class="footer-intel">BULD 1.0.4-SENTINEL</div>
        <div class="footer-intel">REAPER PROTOCOL: ENABLED</div>
      </footer>
    </div>
  </main>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&family=JetBrains+Mono:wght@400;700&display=swap');

:root {
    --bg-onyx: #020202;
    --accent-blue: #409EFF;
    --accent-green: #67C23A;
    --accent-red: #F56C6C;
    --glass: rgba(255, 255, 255, 0.03);
    --border: rgba(255, 255, 255, 0.08);
}

body, html {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background-color: var(--bg-onyx);
    font-family: 'Inter', sans-serif;
    color: #fff;
    overflow: hidden;
}

.sentinel-wrapper {
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: radial-gradient(circle at center, #111 0%, #020202 100%);
}

.sentinel-wrapper.lockdown {
    background: radial-gradient(circle at center, #0a1b0a 0%, #020202 100%);
}

.sentinel-wrapper.violation {
    background: radial-gradient(circle at center, #1b0a0a 0%, #020202 100%);
}

.glass-hud {
    width: 600px;
    background: var(--glass);
    backdrop-filter: blur(40px);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 30px;
    box-shadow: 0 30px 60px rgba(0,0,0,0.5);
    position: relative;
    z-index: 10;
}

.hud-header {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 30px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 20px;
}

.pulsing-dot {
    width: 12px;
    height: 12px;
    background: #555;
    border-radius: 50%;
    position: relative;
}

.pulsing-dot.active {
    background: var(--accent-green);
    box-shadow: 0 0 15px var(--accent-green);
    animation: pulse 1.5s infinite;
}

.pulsing-dot.alert {
    background: var(--accent-red);
    box-shadow: 0 0 15px var(--accent-red);
    animation: pulse 1s infinite;
}

@keyframes pulse {
    0% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.3); opacity: 0.6; }
    100% { transform: scale(1); opacity: 1; }
}

h1 {
    font-size: 14px;
    font-weight: 900;
    letter-spacing: 4px;
    margin: 0;
    color: rgba(255,255,255,0.9);
}

.intel-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 30px;
}

.intel-item label {
    display: block;
    font-size: 10px;
    color: #666;
    font-weight: 800;
    margin-bottom: 5px;
}

.intel-item .value {
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    color: #eee;
}

.value.success {
    color: var(--accent-green);
}

.init-form {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.input-group label {
    display: block;
    font-size: 9px;
    color: #444;
    font-weight: 900;
    margin-bottom: 4px;
}

input {
    width: 100%;
    background: rgba(255,255,255,0.02);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 12px;
    color: #fff;
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    box-sizing: border-box;
}

input:focus {
    border-color: var(--accent-blue);
    outline: none;
}

.btn-lockdown {
    background: #fff;
    color: #000;
    border: none;
    border-radius: 8px;
    padding: 15px;
    font-weight: 900;
    font-size: 12px;
    letter-spacing: 2px;
    cursor: pointer;
    margin-top: 10px;
    transition: all 0.3s ease;
}

.btn-lockdown:hover {
    transform: scale(1.02);
    box-shadow: 0 10px 20px rgba(0,0,0,0.2);
}

.lockdown-status {
    padding: 40px 0;
    text-align: center;
}

.status-badge {
    display: inline-block;
    padding: 10px 20px;
    background: rgba(103, 194, 58, 0.1);
    border: 1px solid var(--accent-green);
    border-radius: 50px;
    color: var(--accent-green);
    font-weight: 900;
    font-size: 11px;
    letter-spacing: 1px;
    margin-bottom: 30px;
}

.telemetry-log {
    text-align: left;
    background: rgba(0,0,0,0.2);
    padding: 20px;
    border-radius: 12px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #666;
}

.log-entry {
    margin-bottom: 6px;
}

.violation-overlay {
    text-align: center;
    padding: 40px 0;
}

.warning-icon {
    font-size: 60px;
    color: var(--accent-red);
    margin-bottom: 20px;
}

.error-text {
    color: var(--accent-red);
    font-size: 11px;
    margin-top: 20px;
    font-weight: 700;
}

.hud-footer {
    border-top: 1px solid var(--border);
    margin-top: 30px;
    padding-top: 20px;
    display: flex;
    justify-content: space-between;
    font-size: 9px;
    color: #444;
    font-weight: 800;
}
.waiting-scrubber {
    padding: 40px 0;
    text-align: center;
}

.scrub-header h2 {
    font-size: 32px;
    margin: 10px 0;
    color: var(--accent-blue);
}

.warning-blink {
    color: var(--accent-red);
    font-weight: 900;
    font-size: 12px;
    letter-spacing: 2px;
    animation: blink 0.5s infinite alternate;
}

@keyframes blink {
    from { opacity: 1; }
    to { opacity: 0.3; }
}

.progress-bar {
    height: 4px;
    background: var(--border);
    border-radius: 2px;
    margin-top: 30px;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: var(--accent-blue);
    transition: width 1s linear;
}
</style>
