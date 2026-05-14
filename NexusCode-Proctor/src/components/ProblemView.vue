<template>
  <div class="problem-view">
    <!-- Top Bar -->
    <div class="problem-topbar">
      <button class="back-btn" @click="$emit('back')">← Back to Lobby</button>
      <div class="topbar-center">
        <span class="problem-id-badge">{{ problem?.title || 'Loading...' }}</span>
      </div>
      <div class="topbar-right">
        <span class="user-badge-mini">👤 {{ username }}</span>
        <select v-model="selectedLanguage" class="lang-select" @change="onLanguageChange">
          <option v-for="lang in languages" :key="lang.name" :value="lang.name">{{ lang.name }}</option>
        </select>
      </div>
    </div>

    <!-- Split Pane -->
    <div class="split-pane">
      <!-- Left: Problem Description -->
      <div class="pane-left" :style="{ width: splitPos + '%' }">
        <div class="description-scroll">
          <div v-if="problem" class="problem-content">
            <div class="problem-meta">
              <span class="meta-tag" :class="diffClass">{{ problem.difficulty || 'Medium' }}</span>
              <span class="meta-tag">Score: {{ problem.total_score || 100 }}</span>
              <span class="meta-tag" v-if="problem.time_limit">{{ problem.time_limit }}ms</span>
              <span class="meta-tag" v-if="problem.memory_limit">{{ problem.memory_limit }}MB</span>
            </div>
            <div class="markdown-body" v-html="problem.description"></div>

            <!-- Samples -->
            <div v-if="problem.samples && problem.samples.length" class="samples-section">
              <div v-for="(sample, i) in problem.samples" :key="i" class="sample-block">
                <div class="sample-pair">
                  <div class="sample-box">
                    <div class="sample-label">Input {{ i + 1 }}</div>
                    <pre class="sample-pre">{{ sample.input }}</pre>
                  </div>
                  <div class="sample-box">
                    <div class="sample-label">Output {{ i + 1 }}</div>
                    <pre class="sample-pre">{{ sample.output }}</pre>
                  </div>
                </div>
              </div>
            </div>

            <!-- Hint -->
            <div v-if="problem.hint" class="hint-section">
              <h3>Hint</h3>
              <div v-html="problem.hint"></div>
            </div>
          </div>
          <div v-else class="loading-state">Loading problem...</div>
        </div>
      </div>

      <!-- Divider -->
      <div class="pane-divider" @mousedown="startResize"></div>

      <!-- Right: Editor + Results -->
      <div class="pane-right" :style="{ width: (100 - splitPos) + '%' }">
        <div class="editor-area">
          <MonacoEditor
            v-model="code"
            :language="selectedLanguage"
            ref="editorRef"
          />
        </div>

        <!-- Action Bar -->
        <div class="action-bar">
          <div class="action-left">
            <button class="btn-run" @click="runCode" :disabled="running || submitting">
              {{ running ? '⟳ Running...' : '▶ Run Code' }}
            </button>
            <button class="btn-submit" @click="submitCode" :disabled="running || submitting">
              {{ submitting ? '⟳ Submitting...' : '⬆ Submit' }}
            </button>
          </div>
          <div class="action-right">
            <button class="btn-icon" @click="resetCode" title="Reset code">↺</button>
          </div>
        </div>

        <!-- Results Panel -->
        <div class="results-panel" v-if="result">
          <div class="result-header" :class="resultClass">
            <span class="result-verdict">{{ result.verdict }}</span>
            <span class="result-stats" v-if="result.time !== undefined">
              {{ result.time }}ms · {{ result.memory }}MB
            </span>
          </div>
          <div class="result-body" v-if="result.output">
            <pre class="result-output">{{ result.output }}</pre>
          </div>
          <div class="result-body" v-if="result.error">
            <pre class="result-output error-output">{{ result.error }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import api from '../api'
import MonacoEditor from './MonacoEditor.vue'

const props = defineProps({
  contestId: { type: String, required: true },
  problemId: { type: String, required: true },
  username: { type: String, required: true }
})

const emit = defineEmits(['back'])

const problem = ref(null)
const languages = ref([])
const selectedLanguage = ref('C++')
const code = ref('')
const running = ref(false)
const submitting = ref(false)
const result = ref(null)
const splitPos = ref(45)
const editorRef = ref(null)

// Code templates per language
const codeTemplates = {
  'C': '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n',
  'C++': '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios_base::sync_with_stdio(false);\n    cin.tie(NULL);\n    \n    \n    return 0;\n}\n',
  'Java': 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        \n    }\n}\n',
  'Python3': '',
  'Python2': '',
  'JavaScript': 'const readline = require("readline");\nconst rl = readline.createInterface({ input: process.stdin });\n\nrl.on("line", (line) => {\n    \n});\n',
  'Golang': 'package main\n\nimport (\n    "fmt"\n)\n\nfunc main() {\n    \n}\n',
  'C#': 'using System;\n\nclass Program {\n    static void Main(string[] args) {\n        \n    }\n}\n'
}

const diffClass = computed(() => {
  if (!problem.value?.difficulty) return 'diff-medium'
  return `diff-${problem.value.difficulty.toLowerCase()}`
})

const resultClass = computed(() => {
  if (!result.value) return ''
  if (result.value.verdict === 'Accepted') return 'accepted'
  if (result.value.verdict === 'Running' || result.value.verdict === 'Judging...') return 'running'
  return 'rejected'
})

function getTemplateForLang(lang) {
  if (problem.value?.template && problem.value.template[lang]) {
    return problem.value.template[lang]
  }
  return codeTemplates[lang] || ''
}

function onLanguageChange() {
  const saved = localStorage.getItem(`code_${props.username}_${props.contestId}_${props.problemId}_${selectedLanguage.value}`)
  if (saved) {
    code.value = saved
  } else {
    code.value = getTemplateForLang(selectedLanguage.value)
  }
}

function resetCode() {
  code.value = getTemplateForLang(selectedLanguage.value)
}

async function fetchProblem() {
  try {
    const res = await api.getContestProblem(props.problemId, props.contestId)
    problem.value = res.data.data
    // Load saved code or template
    const saved = localStorage.getItem(`code_${props.username}_${props.contestId}_${props.problemId}_${selectedLanguage.value}`)
    if (saved) {
      code.value = saved
    } else {
      code.value = getTemplateForLang(selectedLanguage.value)
    }
  } catch (e) { console.error('Failed to fetch problem:', e) }
}

async function fetchLanguages() {
  try {
    const res = await api.getLanguages()
    const langs = res.data.data.languages || []
    languages.value = langs
    if (langs.length && !langs.find(l => l.name === selectedLanguage.value)) {
      selectedLanguage.value = langs[0].name
    }
  } catch (e) { console.error('Failed to fetch languages:', e) }
}

async function runCode() {
  if (!code.value.trim()) return
  running.value = true
  result.value = { verdict: 'Running...', output: '' }
  try {
    const input = problem.value?.samples?.[0]?.input || ''
    const res = await api.runCode({
      problem_id: problem.value.id,
      language: selectedLanguage.value,
      code: code.value,
      input: input,
      contest_id: props.contestId
    })
    const data = res.data.data
    if (data.status === 'error' || data.err) {
      result.value = { verdict: 'Error', error: data.error || data.err }
    } else if (data.result === -2) {
      result.value = { verdict: 'Compile Error', error: data.error }
    } else {
      const memoryMB = data.memory ? (data.memory / 1048576).toFixed(1) : 0
      result.value = {
        verdict: data.result === 0 ? 'Accepted' : 'Wrong Answer',
        output: data.output || '',
        error: data.error || '',
        time: data.cpu_time || 0,
        memory: memoryMB
      }
    }
  } catch (e) {
    const errorMsg = e.data || e.error || 'Run failed'
    result.value = { verdict: 'Error', error: errorMsg }
  }
  running.value = false
}

async function submitCode() {
  if (!code.value.trim()) return
  submitting.value = true
  result.value = { verdict: 'Judging...', output: '' }
  try {
    const res = await api.submitCode({
      problem_id: problem.value.id,
      language: selectedLanguage.value,
      code: code.value,
      contest_id: props.contestId
    })
    const submissionId = res.data.data.submission_id
    // Set submitting to false immediately so button reappears
    submitting.value = false
    // Poll for result in background
    pollSubmission(submissionId)
  } catch (e) {
    const errorMsg = e.data || e.error || 'Submission failed'
    result.value = { verdict: 'Error', error: errorMsg }
    submitting.value = false
  }
}

async function pollSubmission(id) {
  const verdictMap = {
    '-2': 'Compile Error',
    '-1': 'Wrong Answer',
    0: 'Accepted',
    1: 'Time Limit Exceeded',
    2: 'Time Limit Exceeded',
    3: 'Memory Limit Exceeded',
    4: 'Runtime Error',
    5: 'System Error',
    6: 'Pending',
    7: 'Judging',
    8: 'Partially Accepted'
  }

  let errorCount = 0
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 1500))
    try {
      const res = await api.getSubmission(id)
      const sub = res.data.data
      
      // 6 is Pending, 7 is Judging. All other statuses are final execution results.
      const isFinished = sub.result !== 6 && sub.result !== 7
      
      if (isFinished) {
        result.value = {
          verdict: verdictMap[sub.result] || `Result ${sub.result}`,
          time: sub.statistic_info?.time_cost,
          memory: sub.statistic_info?.memory_cost ? (sub.statistic_info.memory_cost / 1048576).toFixed(1) : undefined,
          error: sub.statistic_info?.err_info || ''
        }
        return
      }
      result.value = { verdict: verdictMap[sub.result] || 'Judging...' }
    } catch (e) {
      errorCount++
      if (errorCount > 3) {
        result.value = { verdict: 'Error', error: 'Failed to fetch status from server.' }
        break
      }
    }
  }
}

// Auto-save code
watch(code, (val) => {
  localStorage.setItem(`code_${props.username}_${props.contestId}_${props.problemId}_${selectedLanguage.value}`, val)
})

// Draggable split pane
let resizing = false
function startResize(e) {
  resizing = true
  const startX = e.clientX
  const startPos = splitPos.value
  const totalW = document.querySelector('.split-pane')?.offsetWidth || 1

  const onMove = (ev) => {
    if (!resizing) return
    const dx = ev.clientX - startX
    const newPos = startPos + (dx / totalW) * 100
    splitPos.value = Math.max(25, Math.min(75, newPos))
  }
  const onUp = () => {
    resizing = false
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}

onMounted(() => {
  fetchProblem()
  fetchLanguages()
})
</script>

<style scoped>
.problem-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: #050505;
}

/* Top Bar */
.problem-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: rgba(15, 15, 15, 0.4);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  flex-shrink: 0;
  box-shadow: 0 4px 20px rgba(0,0,0,0.2);
}

.back-btn {
  background: none;
  border: none;
  color: rgba(255,255,255,0.5);
  font-size: 13px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 8px;
  transition: all 0.2s;
}
.back-btn:hover { color: #fff; background: rgba(255,255,255,0.06); }

.problem-id-badge {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.lang-select {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  color: #fff;
  padding: 6px 12px;
  font-size: 13px;
  outline: none;
  cursor: pointer;
}
.lang-select option { background: #111; color: #fff; }

.user-badge-mini {
  font-size: 12px;
  font-weight: 700;
  color: #a855f7;
  background: rgba(168, 85, 247, 0.1);
  padding: 4px 10px;
  border-radius: 6px;
  margin-right: 12px;
}

/* Split Pane */
.split-pane {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.pane-left {
  overflow-y: auto;
  min-width: 320px;
  border-right: 1px solid rgba(255, 255, 255, 0.02);
  background: #080808;
}

.pane-divider {
  width: 2px;
  cursor: col-resize;
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.2s;
  flex-shrink: 0;
  position: relative;
}
.pane-divider:hover, .pane-divider:active { 
  background: #6366f1;
  width: 4px;
  box-shadow: 0 0 15px rgba(99, 102, 241, 0.5);
}

.pane-right {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Description */
.description-scroll {
  padding: 24px;
}

.problem-meta {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.meta-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.5);
}
.meta-tag.diff-easy { color: #4ade80; background: rgba(74,222,128,0.1); }
.meta-tag.diff-medium { color: #f59e0b; background: rgba(245,158,11,0.1); }
.meta-tag.diff-hard { color: #ef4444; background: rgba(239,68,68,0.1); }

.markdown-body {
  font-size: 14px;
  line-height: 1.8;
  color: rgba(255,255,255,0.75);
}
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  color: #fff;
  margin-top: 24px;
}
.markdown-body :deep(code) {
  background: rgba(255,255,255,0.06);
  color: #6366f1;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.9em;
}
.markdown-body :deep(pre) {
  background: rgba(0,0,0,0.3);
  border: 1px solid rgba(255,255,255,0.06);
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
}

/* Samples */
.samples-section { margin-top: 24px; }
.sample-block { margin-bottom: 16px; }
.sample-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.sample-box {
  background: rgba(0,0,0,0.2);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 8px;
  overflow: hidden;
}
.sample-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: rgba(255,255,255,0.3);
  padding: 8px 12px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.sample-pre {
  padding: 12px;
  margin: 0;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  color: #e2e8f0;
  white-space: pre-wrap;
}

.hint-section {
  margin-top: 24px;
  padding: 16px;
  background: rgba(99,102,241,0.06);
  border: 1px solid rgba(99,102,241,0.15);
  border-radius: 8px;
}
.hint-section h3 {
  font-size: 14px;
  color: #818cf8;
  margin-bottom: 8px;
}

.loading-state {
  text-align: center;
  padding: 40px;
  color: rgba(255,255,255,0.3);
}

/* Editor */
.editor-area {
  flex: 1;
  overflow: hidden;
  min-height: 200px;
}

/* Action Bar */
.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: rgba(255,255,255,0.02);
  border-top: 1px solid rgba(255,255,255,0.06);
  flex-shrink: 0;
}

.action-left { display: flex; gap: 8px; }

.btn-run, .btn-submit {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-run {
  background: rgba(255,255,255,0.08);
  color: #fff;
}
.btn-run:hover:not(:disabled) { background: rgba(255,255,255,0.15); }

.btn-submit {
  background: #4ade80;
  color: #050505;
  box-shadow: 0 4px 15px rgba(74, 222, 128, 0.2);
}
.btn-submit:hover:not(:disabled) { 
  background: #22c55e;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(74, 222, 128, 0.3);
}

.btn-run:disabled, .btn-submit:disabled { opacity: 0.4; cursor: not-allowed; }

.btn-icon {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  color: rgba(255,255,255,0.5);
  width: 32px; height: 32px;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s;
}
.btn-icon:hover { color: #fff; background: rgba(255,255,255,0.1); }

/* Results */
.results-panel {
  border-top: 1px solid rgba(255,255,255,0.06);
  max-height: 200px;
  overflow-y: auto;
  flex-shrink: 0;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 700;
}
.result-header.accepted { background: rgba(74,222,128,0.1); color: #4ade80; }
.result-header.rejected { background: rgba(239,68,68,0.1); color: #ef4444; }
.result-header.running { background: rgba(99,102,241,0.1); color: #818cf8; }

.result-stats { font-weight: 500; font-size: 12px; opacity: 0.7; }

.result-body { padding: 12px 16px; }
.result-output {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  color: rgba(255,255,255,0.7);
  white-space: pre-wrap;
  margin: 0;
}
.error-output { color: #ef4444; }
</style>
