<template>
  <div class="submission-analysis nexus-glass-card">
    <div class="analysis-header" :class="resultClass">
      <div class="header-left">
        <h2 class="result-title">{{ resultName }}</h2>
        <p class="status-detail" v-if="submission.result === 0">
          All testcases passed successfully! 🚀
        </p>
        <p class="status-detail" v-else>
          Keep pushing! Every error is a learning step. 💡
        </p>
      </div>
      <div class="header-right">
        <div class="attempt-badge">
          <span class="attempt-label">Attempt</span>
          <span class="attempt-number">#{{ analysis.user_attempts || 1 }}</span>
        </div>
      </div>
    </div>

    <div class="metrics-grid">
      <!-- Runtime Metric -->
      <div class="metric-card runtime-card">
        <div class="metric-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
              fill="url(#runtime-grad)" />
            <defs>
              <linearGradient id="runtime-grad" x1="12" y1="2" x2="12" y2="21.02" gradientUnits="userSpaceOnUse">
                <stop stop-color="#3b82f6" />
                <stop offset="1" stop-color="#2563eb" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div class="metric-info">
          <div class="metric-header">
            <span class="label">Runtime</span>
            <span class="value">{{ submission.algorithm_time !== undefined ? submission.algorithm_time : (submission.statistic_info.time_cost || 0) }} ms</span>
          </div>
          <!-- Benchmarking hidden for now -->
          <!-- <div class="beats-container" v-if="submission.result === 0">
            <div class="beats-label">Beats <span class="percent">{{ analysis.runtime_beats }}%</span></div>
            <div class="progress-track">
              <div class="progress-bar" :style="{ width: (analysis.runtime_beats || 0) + '%' }"></div>
            </div>
          </div> -->
        </div>
      </div>

      <!-- Memory Metric -->
      <div class="metric-card memory-card">
        <div class="metric-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="16" height="16" rx="2" fill="url(#memory-grad)" />
            <path d="M9 4V2M15 4V2M4 9H2M4 15H2M20 9H22M20 15H22M9 20V22M15 20V22" stroke="white" stroke-width="2"
              stroke-linecap="round" />
            <defs>
              <linearGradient id="memory-grad" x1="12" y1="4" x2="12" y2="20" gradientUnits="userSpaceOnUse">
                <stop stop-color="#8b5cf6" />
                <stop offset="1" stop-color="#7c3aed" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div class="metric-info">
          <div class="metric-header">
            <span class="label">Memory</span>
            <span class="value">{{ formatMemory(submission.statistic_info.memory_cost) }}</span>
          </div>
          <!-- Benchmarking hidden for now -->
          <!-- <div class="beats-container" v-if="submission.result === 0">
            <div class="beats-label">Beats <span class="percent">{{ analysis.memory_beats }}%</span></div>
            <div class="progress-track">
              <div class="progress-bar purple" :style="{ width: (analysis.memory_beats || 0) + '%' }"></div>
            </div>
          </div> -->
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import api from '@oj/api'
import { JUDGE_STATUS } from '@/utils/constants'
import moment from 'moment'

export default {
  name: 'SubmissionAnalysis',
  props: {
    submission: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      analysis: {
        user_attempts: 1,
        runtime_beats: 0,
        memory_beats: 0
      },
      loading: false
    }
  },
  computed: {
    resultClass() {
      if (this.submission.result === 0) return 'res-accepted'
      if (this.submission.result === -2) return 'res-ce'
      return 'res-error'
    },
    resultName() {
      return (JUDGE_STATUS[this.submission.result] && JUDGE_STATUS[this.submission.result].name) || 'Processing'
    }
  },
  mounted() {
    this.fetchAnalysis()
  },
  watch: {
    submission: {
      handler() {
        this.fetchAnalysis()
      },
      deep: true
    }
  },
  methods: {
    async fetchAnalysis() {
      if (!this.submission.id) return
      this.loading = true
      try {
        const res = await api.getSubmissionAnalysis(this.submission.id)
        this.analysis = res.data.data
      } catch (e) {
        console.error('Analysis load failed', e)
      } finally {
        this.loading = false
      }
    },
    formatMemory(bytes) {
      if (!bytes) return '0 MB'
      return (parseInt(bytes) / 1024 / 1024).toFixed(2) + ' MB'
    },
    formatTime(time) {
      return moment(time).format('DD-MM-YYYY hh:mm A')
    }
  }
}
</script>

<style scoped lang="less">
.submission-analysis {
  margin: 20px 0 40px; // More vertical air
  background: rgba(15, 23, 42, 0.7);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
  animation: slideInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.analysis-header {
  padding: 30px 40px; // Increased padding
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05); // Header divider

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 6px;
    height: 100%;
  }

  &.res-accepted {
    background: linear-gradient(to right, rgba(34, 197, 94, 0.1), transparent);

    &::before {
      background: #22c55e;
    }

    .result-title {
      color: #22c55e;
    }
  }

  &.res-ce {
    background: linear-gradient(to right, rgba(234, 179, 8, 0.1), transparent);

    &::before {
      background: #eab308;
    }

    .result-title {
      color: #eab308;
    }
  }

  &.res-error {
    background: linear-gradient(to right, rgba(239, 68, 68, 0.1), transparent);

    &::before {
      background: #ef4444;
    }

    .result-title {
      color: #ef4444;
    }
  }
}

.result-title {
  font-size: 32px; // Slightly larger
  font-weight: 900;
  letter-spacing: -0.02em;
  margin-bottom: 6px;
}

.status-detail {
  color: #94a3b8;
  font-size: 16px;
  font-weight: 500;
}

.attempt-badge {
  background: rgba(30, 41, 59, 0.6); // Darker background
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
  padding: 10px 20px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);

  .attempt-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: #64748b;
    font-weight: 700;
    margin-bottom: 2px;
  }

  .attempt-number {
    font-size: 20px;
    font-weight: 800;
    color: #f1f5f9;
  }
}

.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px; // More gap between columns
  padding: 30px 40px; // Increased padding
}

.metric-card {
  background: rgba(30, 41, 59, 0.5);
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  padding: 24px; // Increased padding
  display: flex;
  gap: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    transform: translateY(-4px);
    background: rgba(30, 41, 59, 0.8);
    border-color: rgba(255, 255, 255, 0.15);
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);
  }
}

.metric-icon {
  width: 52px; // Slightly larger
  height: 52px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
}

.metric-info {
  flex: 1;
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 16px; // Increased margin

  .label {
    font-size: 15px;
    color: #94a3b8;
    font-weight: 600;
  }

  .value {
    font-size: 20px;
    font-weight: 800;
    color: #f1f5f9;
  }
}

.beats-container {
  .beats-label {
    font-size: 14px;
    color: #64748b;
    margin-bottom: 10px;
    font-weight: 500;

    .percent {
      color: #60a5fa; // Softer blue
      font-weight: 800;
      font-size: 16px;
    }
  }
}

.progress-track {
  height: 8px; // Slightly thicker
  background: rgba(255, 255, 255, 0.08);
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(to right, #2563eb, #60a5fa);
  border-radius: 4px;
  transition: width 1.2s cubic-bezier(0.16, 1, 0.3, 1);

  &.purple {
    background: linear-gradient(to right, #7c3aed, #a78bfa);
  }
}

.better-solution-cta {
  padding: 0 40px 30px; // Increased bottom padding

  .cta-inner {
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(139, 92, 246, 0.08));
    border: var(--nexus-border-width) solid rgba(59, 130, 246, 0.2); // Solid but faint border
    padding: 20px 24px; // Increased padding
    border-radius: 18px;
    display: flex;
    align-items: center;
    gap: 18px;
    color: #94a3b8;
    font-weight: 500;
    box-shadow: inset 0 0 20px rgba(59, 130, 246, 0.05);
  }

  .bulb-icon {
    color: #fbbf24;
    filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.4));
  }

  .nexus-btn-better {
    margin-left: auto;
    background: #22c55e !important; // Green as per user image
    border: none;
    color: #0f172a; // Dark text on light green
    font-weight: 800;
    border-radius: 10px;
    padding: 8px 18px;
    height: auto;
    box-shadow: 0 4px 15px rgba(34, 197, 94, 0.4);

    &:hover {
      background: #16a34a !important;
      transform: scale(1.02);
      box-shadow: 0 6px 20px rgba(34, 197, 94, 0.5);
    }
  }
}

.analysis-code-preview {
  border-top: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
  background: #0f172a; // Dark background for code
  padding: 0 10px; // Inner padding for code box
}

.preview-header {
  padding: 16px 30px; // Increased padding
  background: rgba(255, 255, 255, 0.02);
  display: flex;
  justify-content: space-between;
  align-items: center;

  .lang-tag {
    font-size: 12px;
    font-weight: 800;
    text-transform: uppercase;
    color: #64748b;
    letter-spacing: 0.12em;
    background: rgba(255, 255, 255, 0.05);
    padding: 4px 10px;
    border-radius: 6px;
  }

  .timestamp {
    font-size: 13px;
    color: #64748b;
    font-weight: 500;
  }
}

.code-container {
  max-height: 350px; // More space for code
  overflow-y: auto;
  background: #0f172a !important; // Force dark background
  border-radius: 0 0 20px 20px;

  pre {
    margin: 0;
    padding: 30px; // Increased padding
    background: transparent !important;
    font-family: 'Fira Code', 'Monaco', monospace;
    font-size: 14px;
    line-height: 1.7;
    color: #e2e8f0; // Off-white code text
  }

  code {
    background: transparent !important;
    padding: 0;
  }
}

@keyframes slideInUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>
