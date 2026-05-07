<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { User, Document, Monitor, CPU } from '@element-plus/icons-vue'

// Mock Data for Visualization
const stats = [
    { label: 'Total Users', value: '2,847', change: '+12.5%', icon: User, color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
    { label: 'Total Submissions', value: '45,800', change: '-4.2%', icon: Document, color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
    { label: 'Judge Servers', value: '3 Active', change: 'Online', icon: Monitor, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
    { label: 'System Load', value: '24%', change: 'Normal', icon: CPU, color: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
]

const recentActivity = [
    { id: 1, action: 'New User Registered', user: 'coder_123', time: '2 mins ago', status: 'success' },
    { id: 2, action: 'Submission Failed', user: 'algo_master', time: '15 mins ago', status: 'error' },
    { id: 3, action: 'Contest Created', user: 'root', time: '1 hour ago', status: 'info' },
    { id: 4, action: 'Judge Server Restart', user: 'system', time: '3 hours ago', status: 'warning' },
]

// Chart Logic would normally go here (using echarts)
// For now, we will create the structure.
</script>

<template>
    <div class="dashboard">
        <div class="header-section">
            <h2>Dashboard Overview</h2>
            <div class="date-range">Last 30 Days</div>
        </div>

        <!-- Stats Grid -->
        <div class="stats-grid">
            <div v-for="stat in stats" :key="stat.label" class="stat-card">
                <div class="stat-info">
                    <div class="label">{{ stat.label }}</div>
                    <div class="value">{{ stat.value }}</div>
                    <div class="change"
                        :class="{ 'positive': stat.change.includes('+'), 'negative': stat.change.includes('-') }">
                        {{ stat.change }}
                    </div>
                </div>
                <div class="stat-icon" :style="{ backgroundColor: stat.bg, color: stat.color }">
                    <el-icon>
                        <component :is="stat.icon" />
                    </el-icon>
                </div>
            </div>
        </div>

        <!-- Main Content Grid -->
        <div class="content-grid">
            <!-- Chart Area -->
            <div class="chart-section">
                <div class="section-header">
                    <h3>Submission Trends</h3>
                </div>
                <div class="chart-placeholder">
                    <!-- Placeholder for EChart -->
                    <div class="graph-line"></div>
                </div>
            </div>

            <!-- Recent Activity -->
            <div class="activity-section">
                <div class="section-header">
                    <h3>Recent Activity</h3>
                </div>
                <div class="activity-list">
                    <div v-for="item in recentActivity" :key="item.id" class="activity-item">
                        <div class="activity-icon" :class="item.status"></div>
                        <div class="activity-details">
                            <div class="act-title">{{ item.action }}</div>
                            <div class="act-meta">{{ item.user }} • {{ item.time }}</div>
                        </div>
                        <div class="activity-status" :class="item.status">{{ item.status }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
}

h2 {
    font-size: 24px;
    font-weight: 600;
    margin: 0;
}

.date-range {
    background: var(--bg-card);
    padding: 8px 16px;
    border-radius: 6px;
    border: var(--nexus-border-width) solid var(--border-color);
    font-size: 13px;
    color: var(--text-secondary);
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 24px;
}

.stat-card {
    background: var(--bg-card);
    border: var(--nexus-border-width) solid var(--border-color);
    border-radius: 12px;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
}

.label {
    color: var(--text-secondary);
    font-size: 13px;
    margin-bottom: 8px;
}

.value {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 8px;
}

.change {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-muted);
}

.change.positive {
    color: var(--accent-success);
}

.change.negative {
    color: var(--accent-danger);
}

.stat-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
}

.content-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 20px;
}

.chart-section,
.activity-section {
    background: var(--bg-card);
    border: var(--nexus-border-width) solid var(--border-color);
    border-radius: 12px;
    padding: 20px;
    height: 400px;
    display: flex;
    flex-direction: column;
}

.section-header {
    margin-bottom: 20px;
}

h3 {
    font-size: 16px;
    font-weight: 600;
    margin: 0;
}

.chart-placeholder {
    flex: 1;
    background: linear-gradient(180deg, rgba(59, 130, 246, 0.1) 0%, transparent 100%);
    border-radius: 8px;
    position: relative;
    overflow: hidden;
}

.graph-line {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60%;
    background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100 L0 50 Q25 0 50 50 T100 50 L100 100 Z" fill="rgba(59,130,246,0.2)"/></svg>');
    background-size: cover;
}

.activity-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.activity-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
}

.activity-icon {
    width: 8px;
    height: 8px;
    border-radius: 50%;
}

.activity-icon.success {
    background: var(--accent-success);
}

.activity-icon.error {
    background: var(--accent-danger);
}

.activity-icon.info {
    background: var(--accent-primary);
}

.activity-icon.warning {
    background: var(--accent-warning);
}

.activity-details {
    flex: 1;
}

.act-title {
    font-size: 13px;
    font-weight: 500;
}

.act-meta {
    font-size: 11px;
    color: var(--text-muted);
}

.activity-status {
    font-size: 10px;
    padding: 2px 6px;
    border-radius: 4px;
    text-transform: uppercase;
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-secondary);
}
</style>
