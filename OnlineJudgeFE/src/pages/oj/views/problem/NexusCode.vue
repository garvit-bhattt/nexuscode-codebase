<template>
    <div class="nexus-code-layout">
        <!-- Top Navigation Bar -->
        <header class="nexus-nav-glass">
            <div class="nav-left">
                <Button class="back-btn" @click="goBack" icon="ios-arrow-back">Exit Editor</Button>
                <h2 class="problem-title">{{ problem.title }}</h2>
            </div>
            <div class="nav-center">
                <div class="status-badge" :class="statusClass">
                    <span class="pulse-dot"></span>
                    {{ statusText }}
                </div>
            </div>
            <div class="nav-right">
                <div class="action-group">
                    <Tooltip :content="syncStatusText" placement="bottom">
                        <div class="sync-status" :class="syncStatus">
                            <Icon :type="syncIcon" />
                        </div>
                    </Tooltip>
                    <Button type="text" class="nexus-icon-btn" @click="saveDraft(true)" title="Save Draft">
                        <Icon type="md-cloud-upload" size="20" />
                    </Button>
                    <Button type="text" class="nexus-icon-btn" @click="onReset" title="Reset to Template">
                        <Icon type="md-refresh" size="20" />
                    </Button>
                    <div class="lang-pill">
                        <NexusLanguageSelector :value="language" :languages="problem.languages || []"
                            @on-change="onChangeLang" />
                    </div>
                </div>
            </div>
        </header>

        <main class="nexus-split-container">
            <!-- Left: Problem Intellectual -->
            <section class="problem-panel glass-panel">
                <div class="panel-tabs">
                    <button v-for="t in tabs" :key="t.id" :class="{ active: activeTab === t.id }"
                        @click="activeTab = t.id">
                        {{ t.name }}
                    </button>
                </div>
                <div class="panel-scroll-area nexus-scrollbar">
                    <div v-show="activeTab === 'desc'" class="markdown-body" v-html="problem.description" v-katex></div>
                    <div v-show="activeTab === 'input'" class="markdown-body" v-html="problem.input_description"></div>
                    <div v-show="activeTab === 'output'" class="markdown-body" v-html="problem.output_description">
                    </div>
                    <div v-show="activeTab === 'samples'" class="sample-sets">
                        <div v-for="(s, i) in problem.samples" :key="i" class="sample-row">
                            <div class="sample-box">
                                <label>Input</label>
                                <div class="copy-box">
                                    <pre>{{ s.input }}</pre>
                                    <button class="copy-small" v-clipboard:copy="s.input"
                                        v-clipboard:success="onCopy">COPY</button>
                                </div>
                            </div>
                            <div class="sample-box">
                                <label>Output</label>
                                <pre>{{ s.output }}</pre>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Right: Code Lab -->
            <section class="editor-panel">
                <div class="editor-wrap">
                    <MonacoEditor ref="monaco" v-model="code" :language="language" theme="nexus-dark"
                        @change="onCodeChange" />
                </div>

                <!-- Terminal Drawer -->
                <div class="terminal-drawer" :class="{ expanded: terminalExpanded }">
                    <div class="terminal-handle" @click="terminalExpanded = !terminalExpanded">
                        <div class="handle-left">
                            <Icon :type="terminalExpanded ? 'ios-arrow-down' : 'ios-arrow-up'" />
                            <span>TERMINAL</span>
                        </div>
                        <div class="handle-right">
                            <span v-if="verdict" class="verdict-label" :class="verdict.type">{{ verdict.text }}</span>
                            <button class="run-btn" @click.stop="runCode" :disabled="running">
                                <Icon v-if="running" type="load-c" class="ivu-load-loop" />
                                <Icon v-else type="md-play" />
                                {{ running ? 'RUNNING' : 'RUN' }}
                            </button>
                            <button class="submit-btn" @click.stop="submitCode" :disabled="submitting">
                                <Icon v-if="submitting" type="load-c" class="ivu-load-loop" />
                                <Icon v-else type="md-rocket" />
                                {{ submitting ? 'SUBMITTING' : 'SUBMIT' }}
                            </button>
                        </div>
                    </div>
                    <div class="terminal-body nexus-scrollbar" ref="terminalBody">
                        <div v-if="logs.length === 0" class="empty-terminal">
                            No output yet. Run your code to see results.
                        </div>
                        <div v-else class="log-stream">
                            <div v-for="(log, i) in logs" :key="i" :class="['log-line', log.type]">
                                <span class="timestamp">[{{ log.time }}]</span>
                                <span class="message" v-html="log.msg"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    </div>
</template>

<script>
import MonacoEditor from '@oj/components/MonacoEditor.vue'
import NexusLanguageSelector from '@oj/components/NexusLanguageSelector.vue'
import api from '@oj/api'
import { JUDGE_STATUS } from '@/utils/constants'
import moment from 'moment'

export default {
    name: 'NexusCode',
    components: { MonacoEditor, NexusLanguageSelector },
    data() {
        return {
            problem: {},
            code: '',
            language: 'C++',
            activeTab: 'desc',
            terminalExpanded: false,
            running: false,
            submitting: true, // Start with loading state
            logs: [],
            verdict: null,
            syncStatus: 'synced', // synced, syncing, error
            saveTimeout: null,
            projectId: null,
            tabs: [
                { id: 'desc', name: 'Prompt' },
                { id: 'input', name: 'Input' },
                { id: 'output', name: 'Output' },
                { id: 'samples', name: 'Cases' }
            ]
        }
    },
    computed: {
        statusText() {
            if (this.submitting && this.problem.title) return 'Submitting...'
            if (this.running) return 'Running Trace...'
            if (!this.problem.title) return 'Initializing Nexus...'
            return 'Ready'
        },
        statusClass() {
            if (this.submitting || this.running || !this.problem.title) return 'active'
            return 'idle'
        },
        syncIcon() {
            if (this.syncStatus === 'syncing') return 'md-sync'
            if (this.syncStatus === 'error') return 'md-warning'
            return 'md-cloud-done'
        },
        syncStatusText() {
            if (this.syncStatus === 'syncing') return 'Syncing to Nexus Cloud...'
            if (this.syncStatus === 'error') return 'Sync Failed'
            return 'All changes saved to cloud'
        }
    },
    mounted() {
        this.init()
        document.body.style.overflow = 'hidden'
    },
    beforeDestroy() {
        document.body.style.overflow = ''
        if (this.saveTimeout) clearTimeout(this.saveTimeout)
    },
    methods: {
        async init() {
            const { problemID } = this.$route.params
            try {
                const res = await api.getProblem(problemID)
                this.problem = res.data.data
                this.submitting = false

                // Try to find an existing Nexus project for this problem
                const projectsRes = await api.getNexusProjects(0, 100)
                let project = null
                if (projectsRes.data.data && projectsRes.data.data.results) {
                    project = projectsRes.data.data.results.find(p => p.problem === this.problem.id)
                }

                if (project) {
                    this.projectId = project.id
                    this.code = project.code
                    this.language = project.language
                    this.addLog('system', 'Last draft restored from cloud.')
                } else {
                    this.language = this.problem.languages[0]
                    this.code = this.problem.template[this.language] || ''
                }
            } catch (err) {
                this.$Message.error('Failed to initialize Nexus environment')
                this.submitting = false
            }
        },
        goBack() {
            this.$router.go(-1)
        },
        onCopy() {
            this.$Message.success('Copied to clipboard')
        },
        onChangeLang(val) {
            this.language = val
            if (this.problem.template && this.problem.template[val]) {
                this.code = this.problem.template[val]
            }
            this.saveDraft()
        },
        onCodeChange() {
            this.syncStatus = 'syncing'
            if (this.saveTimeout) clearTimeout(this.saveTimeout)
            this.saveTimeout = setTimeout(() => {
                this.saveDraft()
            }, 3000)
        },
        saveDraft(manual = false) {
            if (!this.problem.id) return

            const data = {
                problem_id: this.problem.id,
                language: this.language,
                code: this.code,
                title: `Nexus: ${this.problem.title}`
            }

            this.syncStatus = 'syncing'
            let promise;
            if (this.projectId) {
                promise = api.updateNexusProject(this.projectId, data)
            } else {
                promise = api.createNexusProject(data)
            }

            promise.then((res) => {
                if (!this.projectId) this.projectId = res.data.data.id
                this.syncStatus = 'synced'
                if (manual) this.$Message.success('Nexus Cloud Updated')
            }).catch(() => {
                this.syncStatus = 'error'
            })
        },
        onReset() {
            this.$Modal.confirm({
                title: 'Reset Code',
                content: 'Are you sure you want to reset to the default template? Your current changes will be overwritten.',
                onOk: () => {
                    this.code = this.problem.template[this.language] || ''
                    this.saveDraft()
                }
            })
        },
        async runCode() {
            if (this.running) return
            this.running = true
            this.terminalExpanded = true
            this.logs = []
            this.verdict = null
            this.addLog('system', 'Starting Execution Trace...')

            const samples = this.problem.samples || []
            if (samples.length === 0) {
                this.addLog('error', 'No sample cases found for this problem.')
                this.running = false
                return
            }

            for (let i = 0; i < samples.length; i++) {
                this.addLog('system', `Running Test Case ${i + 1}...`)
                let input = samples[i].input
                if (input && !input.endsWith('\n')) {
                    input += '\n'
                }
                const data = {
                    problem_id: this.problem.id,
                    language: this.language,
                    code: this.code,
                    input: input
                }

                try {
                    const res = await api.runCode(data)
                    const result = res.data.data

                    if (res.data.error || result.status === 'error' || result.result === 5) {
                        const errorMsg = result.error || res.data.data || (result.result === 5 ? 'System Error' : 'Nexus Engine Error')
                        this.addLog('error', `Test Case ${i + 1} Error: ${errorMsg}`)
                    } else if (result.result !== 0 && result.result !== -1) {
                        const resultMap = {
                            '-2': 'Compile Error',
                            '1': 'Time Limit Exceeded',
                            '2': 'Time Limit Exceeded',
                            '3': 'Memory Limit Exceeded',
                            '4': 'Runtime Error'
                        }
                        const errorMsg = resultMap[result.result] || 'Execution Error'
                        const detail = result.error ? `\n${result.error}` : ''
                        this.addLog('error', `Test Case ${i + 1} ${errorMsg}:${detail}`)
                    } else {
                        // Success (0) or Wrong Answer (-1) -> code ran and produced output
                        const memoryMB = (result.memory / 1024 / 1024).toFixed(2)
                        this.addLog('info', `Test Case ${i + 1} | Time: ${result.cpu_time}ms | Memory: ${memoryMB}MB`)
                        this.addLog('output', `Output:\n${result.output}`)

                        // Simple comparison
                        if (result.output && result.output.trim() === samples[i].output.trim()) {
                            this.addLog('success', `Result: PASSED ✅`)
                        } else {
                            this.addLog('error', `Result: WRONG ANSWER ❌ (Expected: ${samples[i].output.trim()})`)
                        }
                    }
                } catch (err) {
                    const errMsg = (err.data && err.data.data) ? err.data.data : 'Network or Server Error'
                    this.addLog('error', `Test Case ${i + 1} Failed: ${errMsg}`)
                }
                this.addLog('system', '-------------------')
            }
            this.running = false
            this.addLog('system', 'Trace Completed.')
        },
        submitCode() {
            if (this.submitting) return
            this.submitting = true
            this.terminalExpanded = true
            this.logs = []
            this.verdict = null
            this.addLog('system', 'Initializing Nexus Judge Submission...')

            const data = {
                problem_id: this.problem.id,
                language: this.language,
                code: this.code,
                contest_id: this.$route.params.contestID || null,
                practice_mode: !!(this.$route.params.contestID && localStorage.getItem(`practice_mode_${this.$route.params.contestID}`) === 'true')
            }
            console.log('[NexusCode] Submitting code with data:', data)

            api.submitCode(data).then(res => {
                const submissionId = res.data.data && res.data.data.submission_id
                if (!submissionId) {
                    this.addLog('error', 'Failed to get submission ID')
                    this.submitting = false
                    return
                }
                this.addLog('system', `Submission ID: ${submissionId}`)
                this.checkStatus(submissionId)
            }).catch((err) => {
                const msg = (err.data && err.data.data) || 'Submission failed.'
                this.addLog('error', msg)
                this.submitting = false
            })
        },
        checkStatus(submissionId) {
            const check = () => {
                api.getSubmission(submissionId).then(res => {
                    const result = res.data.data
                    if (result.result !== 6 && result.result !== 7 && result.result !== 9) { // Not pending
                        this.submitting = false
                        const status = JUDGE_STATUS[result.result]
                        this.verdict = {
                            text: status.name,
                            type: result.result === 0 ? 'accepted' : 'error'
                        }
                        this.addLog('system', `Final Result: ${status.name}`)
                        if (result.statistic_info) {
                            // Use algorithm_time (pure execution) if available, fallback to time_cost
                            const execTime = result.algorithm_time !== undefined ? result.algorithm_time : result.statistic_info.time_cost
                            this.addLog('system', `Time: ${execTime}ms | Memory: ${(result.statistic_info.memory_cost / 1024).toFixed(2)}KB`)
                        }
                        if (result.result !== 0 && result.statistic_info && result.statistic_info.err_info) {
                            this.addLog('error', result.statistic_info.err_info)
                        }
                    } else {
                        setTimeout(check, 2000)
                    }
                }).catch(() => {
                    this.addLog('error', 'Error tracking submission status.')
                    this.submitting = false
                })
            }
            check()
        },
        addLog(type, msg) {
            this.logs.push({
                type,
                msg,
                time: moment().format('HH:mm:ss')
            })
            this.$nextTick(() => {
                const body = this.$refs.terminalBody
                if (body) body.scrollTop = body.scrollHeight
            })
        }
    }
}
</script>

<style scoped lang="less">
.nexus-code-layout {
    height: 100vh;
    background: #05070a;
    color: #e2e8f0;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .nexus-nav-glass {
        height: 60px;
        background: rgba(10, 15, 25, 0.8);
        backdrop-filter: blur(20px);
        border-bottom: var(--nexus-border-width) solid rgba(0, 255, 204, 0.1);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 25px;
        z-index: 100;

        .nav-left {
            display: flex;
            align-items: center;
            gap: 20px;

            .problem-title {
                font-size: 18px;
                font-weight: 600;
                background: linear-gradient(90deg, #fff, #00ffcc);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }

            .back-btn {
                background: rgba(255, 255, 255, 0.05);
                border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
                color: #94a3b8;

                &:hover {
                    color: #fff;
                    background: rgba(255, 255, 255, 0.1);
                }
            }
        }

        .status-badge {
            display: flex;
            align-items: center;
            gap: 8px;
            background: rgba(255, 255, 255, 0.05);
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 13px;

            &.active .pulse-dot {
                background: #00ffcc;
                box-shadow: 0 0 10px #00ffcc;
                animation: pulse 1.5s infinite;
            }
        }

        .action-group {
            display: flex;
            align-items: center;
            gap: 15px;

            .sync-status {
                padding: 5px;
                border-radius: 50%;
                transition: all 0.3s;

                &.synced {
                    color: #22c55e;
                }

                &.syncing {
                    color: #38bdf8;
                    animation: rotate 2s linear infinite;
                }

                &.error {
                    color: #f87171;
                }
            }

            .nexus-icon-btn {
                color: #94a3b8;

                &:hover {
                    color: #00ffcc;
                }
            }
        }
    }

    .nexus-split-container {
        flex: 1;
        display: grid;
        grid-template-columns: 450px 1fr;
        gap: 1px;
        background: rgba(0, 255, 204, 0.05);
        overflow: hidden;

        .glass-panel {
            background: rgba(10, 15, 25, 0.4);
            backdrop-filter: blur(10px);
            display: flex;
            flex-direction: column;
        }

        .problem-panel {
            .panel-tabs {
                display: flex;
                border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);

                button {
                    background: none;
                    border: none;
                    color: #94a3b8;
                    padding: 12px 20px;
                    cursor: pointer;
                    transition: all 0.3s;

                    &:hover {
                        color: #fff;
                    }

                    &.active {
                        color: #00ffcc;
                        border-bottom: var(--nexus-border-width) solid #00ffcc;
                    }
                }
            }

            .panel-scroll-area {
                flex: 1;
                padding: 25px;
                overflow-y: auto;

                .sample-sets {
                    .sample-row {
                        margin-bottom: 20px;

                        .sample-box {
                            margin-bottom: 10px;

                            label {
                                display: block;
                                font-size: 11px;
                                color: #64748b;
                                margin-bottom: 5px;
                                text-transform: uppercase;
                                letter-spacing: 1px;
                            }

                            pre {
                                background: rgba(0, 0, 0, 0.3);
                                padding: 10px;
                                border-radius: 6px;
                                border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
                                font-family: 'JetBrains Mono', monospace;
                                font-size: 12px;
                            }

                            .copy-box {
                                position: relative;

                                .copy-small {
                                    position: absolute;
                                    top: 5px;
                                    right: 5px;
                                    background: rgba(255, 255, 255, 0.1);
                                    border: none;
                                    color: #94a3b8;
                                    font-size: 9px;
                                    padding: 2px 5px;
                                    border-radius: 3px;
                                    cursor: pointer;

                                    &:hover {
                                        background: rgba(0, 255, 204, 0.2);
                                        color: #00ffcc;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        .editor-panel {
            display: flex;
            flex-direction: column;
            position: relative;

            .editor-wrap {
                flex: 1;
            }
        }
    }

    .terminal-drawer {
        background: #0a0f19;
        border-top: var(--nexus-border-width) solid rgba(0, 255, 204, 0.2);
        height: 45px;
        transition: height 0.3s cubic-bezier(0.4, 0, 0.2, 1);

        &.expanded {
            height: 350px;
        }

        .terminal-handle {
            height: 45px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 20px;
            cursor: pointer;
            background: rgba(0, 255, 204, 0.02);

            &:hover {
                background: rgba(0, 255, 204, 0.05);
            }

            .handle-left {
                display: flex;
                align-items: center;
                gap: 10px;
                font-family: 'JetBrains Mono', monospace;
                letter-spacing: 2px;
                font-size: 12px;
                color: #00ffcc;
            }

            .handle-right {
                display: flex;
                align-items: center;
                gap: 15px;

                .verdict-label {
                    font-size: 12px;
                    font-weight: 700;
                    padding: 2px 8px;
                    border-radius: 4px;

                    &.accepted {
                        background: rgba(34, 197, 94, 0.2);
                        color: #22c55e;
                    }

                    &.error {
                        background: rgba(239, 68, 68, 0.2);
                        color: #ef4444;
                    }
                }

                button {
                    border: none;
                    border-radius: 4px;
                    padding: 6px 15px;
                    font-weight: 600;
                    font-size: 12px;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .run-btn {
                    background: rgba(255, 255, 255, 0.1);
                    color: #fff;

                    &:hover {
                        background: rgba(255, 255, 255, 0.2);
                    }
                }

                .submit-btn {
                    background: #00ffcc;
                    color: #05070a;
                    box-shadow: 0 0 15px rgba(0, 255, 204, 0.3);

                    &:hover {
                        background: #00e6b8;
                        transform: translateY(-1px);
                    }
                }
            }
        }

        .terminal-body {
            padding: 20px;
            height: 305px;
            overflow-y: auto;
            font-family: 'JetBrains Mono', monospace;
            font-size: 13px;

            .log-line {
                margin-bottom: 5px;
                line-height: 1.6;

                .timestamp {
                    color: #64748b;
                    margin-right: 10px;
                }

                &.system {
                    color: #38bdf8;
                }

                &.error {
                    color: #f87171;
                }

                &.output {
                    color: #94a3b8;
                    white-space: pre-wrap;
                    background: rgba(255, 255, 255, 0.02);
                    padding: 5px 10px;
                    border-radius: 4px;
                    display: block;
                    margin: 5px 0;
                }
            }
        }
    }
}

@keyframes pulse {
    0% {
        opacity: 1;
    }

    50% {
        opacity: 0.5;
    }

    100% {
        opacity: 1;
    }
}

@keyframes rotate {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}
</style>
