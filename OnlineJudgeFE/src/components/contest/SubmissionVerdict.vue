<template>
    <div class="submission-verdict" :class="verdictClass">
        <div class="verdict-header">
            <div class="verdict-icon">
                <Icon :type="verdictIcon" />
            </div>
            <div class="verdict-info">
                <h3 class="verdict-title">{{ verdictName }}</h3>
                <p class="verdict-subtitle">{{ verdictMessage }}</p>
            </div>
        </div>

        <div v-if="submission.info && submission.info.data" class="test-cases-section">
            <h4 class="section-title">
                <Icon type="ios-list" />
                Test Cases
            </h4>
            <div class="test-cases-grid">
                <div v-for="(testCase, index) in submission.info.data" :key="index" class="test-case-item"
                    :class="getTestCaseClass(testCase.result)">
                    <span class="test-case-number">#{{ index + 1 }}</span>
                    <span class="test-case-result">{{ getResultName(testCase.result) }}</span>
                    <div v-if="testCase.cpu_time" class="test-case-stats">
                        <span>{{ testCase.cpu_time }}ms</span>
                        <span>{{ formatMemory(testCase.memory) }}</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="stats-section">
            <div class="stat-item">
                <Icon type="ios-speedometer" />
                <span class="stat-label">Time</span>
                <span class="stat-value">{{ submission.algorithm_time !== undefined ? submission.algorithm_time : (submission.statistic_info && submission.statistic_info.time_cost || '--')
                }}ms</span>
            </div>
            <div class="stat-item">
                <Icon type="ios-cube" />
                <span class="stat-label">Memory</span>
                <span class="stat-value">{{ formatMemory(submission.statistic_info &&
                    submission.statistic_info.memory_cost) }}</span>
            </div>
            <div v-if="contestMode && score !== null" class="stat-item">
                <Icon type="ios-star" />
                <span class="stat-label">Score</span>
                <span class="stat-value">{{ score }}/100</span>
            </div>
        </div>

        <div class="verdict-actions">
            <Button @click="$emit('view-code')">
                <Icon type="ios-code" />
                View Code
            </Button>
            <Button v-if="contestMode" type="primary" @click="$emit('back-to-problem')">
                <Icon type="ios-arrow-back" />
                Back to Problem
            </Button>
        </div>
    </div>
</template>

<script>
import { JUDGE_STATUS } from '@/utils/constants'

export default {
    name: 'SubmissionVerdict',
    props: {
        submission: {
            type: Object,
            required: true
        },
        contestMode: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        result() {
            return this.submission.result
        },
        verdictData() {
            return JUDGE_STATUS[this.result] || JUDGE_STATUS[-2]
        },
        verdictName() {
            return this.verdictData.name
        },
        verdictClass() {
            const result = this.result
            if (result === 0) return 'verdict-accepted'
            if (result === -2) return 'verdict-pending'
            return 'verdict-error'
        },
        verdictIcon() {
            const result = this.result
            if (result === 0) return 'ios-checkmark-circle'
            if (result === -2) return 'ios-time'
            return 'ios-close-circle'
        },
        verdictMessage() {
            const result = this.result
            if (result === 0) return 'Your solution passed all test cases!'
            if (result === -2) return 'Your submission is being judged...'
            if (result === 1) return 'Your solution produced incorrect output'
            if (result === 2) return 'Your solution exceeded the time limit'
            if (result === 3) return 'Your solution exceeded the memory limit'
            if (result === 4) return 'Your solution caused a runtime error'
            if (result === 5) return 'Your solution failed to compile'
            return 'Your submission encountered an error'
        },
        score() {
            if (!this.contestMode) return null
            if (this.submission.statistic_info && this.submission.statistic_info.score !== undefined) {
                return this.submission.statistic_info.score
            }
            return this.result === 0 ? 100 : 0
        }
    },
    methods: {
        getResultName(result) {
            const status = JUDGE_STATUS[result]
            return status ? status.short : 'Unknown'
        },
        getTestCaseClass(result) {
            if (result === 0) return 'test-case-passed'
            if (result === -2) return 'test-case-pending'
            return 'test-case-failed'
        },
        formatMemory(bytes) {
            if (!bytes) return '--'
            const mb = (bytes / 1024 / 1024).toFixed(2)
            return mb + 'MB'
        }
    }
}
</script>

<style scoped lang="less">
.submission-verdict {
    background: var(--nexus-card-bg);
    border-radius: 16px;
    padding: 24px;
    border: var(--nexus-border-width) solid transparent;
    animation: slideIn 0.3s ease;
}

@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.verdict-accepted {
    border-color: rgba(34, 197, 94, 0.3);
    background: linear-gradient(135deg, rgba(34, 197, 94, 0.05) 0%, transparent 100%);
}

.verdict-error {
    border-color: rgba(239, 68, 68, 0.3);
    background: linear-gradient(135deg, rgba(239, 68, 68, 0.05) 0%, transparent 100%);
}

.verdict-pending {
    border-color: rgba(251, 191, 36, 0.3);
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.05) 0%, transparent 100%);
}

.verdict-header {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 24px;
    padding-bottom: 24px;
    border-bottom: var(--nexus-border-width) solid var(--nexus-border);
}

.verdict-icon {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    animation: iconPulse 0.6s ease;

    .verdict-accepted & {
        background: rgba(34, 197, 94, 0.2);
        color: #22c55e;
    }

    .verdict-error & {
        background: rgba(239, 68, 68, 0.2);
        color: #ef4444;
    }

    .verdict-pending & {
        background: rgba(251, 191, 36, 0.2);
        color: #fbbf24;
        animation: iconPulse 1.5s ease infinite;
    }
}

@keyframes iconPulse {

    0%,
    100% {
        transform: scale(1);
    }

    50% {
        transform: scale(1.1);
    }
}

.verdict-info {
    flex: 1;
}

.verdict-title {
    font-size: 24px;
    font-weight: 800;
    margin: 0 0 8px 0;
    color: var(--nexus-text-primary);
}

.verdict-subtitle {
    font-size: 14px;
    color: var(--nexus-text-secondary);
    margin: 0;
}

.section-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--nexus-text-primary);
    margin: 0 0 16px 0;
    display: flex;
    align-items: center;
    gap: 8px;

    i {
        color: #ff6b35;
    }
}

.test-cases-section {
    margin-bottom: 24px;
}

.test-cases-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 8px;
}

.test-case-item {
    padding: 12px;
    border-radius: 8px;
    border: var(--nexus-border-width) solid var(--nexus-border);
    display: flex;
    flex-direction: column;
    gap: 4px;
    transition: all 0.3s ease;
    animation: testCaseFadeIn 0.3s ease backwards;
}

@keyframes testCaseFadeIn {
    from {
        opacity: 0;
        transform: scale(0.9);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

.test-case-passed {
    background: rgba(34, 197, 94, 0.1);
    border-color: rgba(34, 197, 94, 0.3);
}

.test-case-failed {
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.3);
}

.test-case-pending {
    background: rgba(251, 191, 36, 0.1);
    border-color: rgba(251, 191, 36, 0.3);
}

.test-case-number {
    font-size: 12px;
    font-weight: 600;
    color: var(--nexus-text-secondary);
}

.test-case-result {
    font-size: 14px;
    font-weight: 700;

    .test-case-passed & {
        color: #22c55e;
    }

    .test-case-failed & {
        color: #ef4444;
    }

    .test-case-pending & {
        color: #fbbf24;
    }
}

.test-case-stats {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 11px;
    color: var(--nexus-text-secondary);
}

.stats-section {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 16px;
    margin-bottom: 24px;
    padding: 20px;
    background: var(--nexus-bg);
    border-radius: 12px;
}

.stat-item {
    display: flex;
    flex-direction: column;
    gap: 4px;

    i {
        font-size: 24px;
        color: #ff6b35;
        margin-bottom: 4px;
    }
}

.stat-label {
    font-size: 12px;
    color: var(--nexus-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.stat-value {
    font-size: 20px;
    font-weight: 800;
    color: var(--nexus-text-primary);
}

.verdict-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;

    button {
        display: flex;
        align-items: center;
        gap: 6px;
    }
}
</style>
