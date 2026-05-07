<template>
    <div class="view">
        <Panel title="Contest Analysis">
            <el-tabs v-model="activeTab">
                <!-- Contest Insights Tab -->
                <el-tab-pane label="Contest Insights" name="insights">
                    <div style="margin-bottom: 20px">
                        <el-select v-model="selectedContestId" filterable placeholder="Select a Contest"
                            style="width: 400px" @change="loadContestAnalytics">
                            <el-option v-for="contest in contests" :key="contest.id" :label="contest.title"
                                :value="contest.id">
                            </el-option>
                        </el-select>
                    </div>

                    <div v-if="selectedContestId && analyticsData">
                        <el-row :gutter="20">
                            <el-col :span="12">
                                <el-card shadow="hover">
                                    <div slot="header">Problem Difficulty Heatmap</div>
                                    <div style="height: 300px" ref="heatmapChart"></div>
                                </el-card>
                            </el-col>
                            <el-col :span="12">
                                <el-card shadow="hover">
                                    <div slot="header">Avg. Time to Solve (Minutes)</div>
                                    <div style="height: 300px" ref="timeChart"></div>
                                </el-card>
                            </el-col>
                        </el-row>
                    </div>

                    <div v-else-if="!selectedContestId" style="text-align: center; padding: 60px; color: #909399">
                        <i class="el-icon-data-analysis" style="font-size: 64px"></i>
                        <p style="margin-top: 20px; font-size: 16px">Select a contest to view analytics</p>
                    </div>
                </el-tab-pane>

                <!-- Live Contests Tab -->
                <el-tab-pane label="Live Contests" name="live">
                    <el-row :gutter="20">
                        <!-- Previous Contests -->
                        <el-col :span="8">
                            <el-card shadow="hover">
                                <div slot="header" style="text-align: center">
                                    <i class="el-icon-circle-check" style="color: #909399"></i>
                                    <strong> Previous Contests</strong>
                                </div>
                                <div v-if="previousContests.length > 0" style="max-height: 600px; overflow-y: auto">
                                    <el-card v-for="contest in previousContests" :key="contest.id"
                                        style="margin-bottom: 10px; cursor: pointer" shadow="never"
                                        @click.native="viewContestDetail(contest.id)" class="clickable-card">
                                        <div style="font-weight: bold">{{ contest.title }}</div>
                                        <div style="font-size: 12px; color: #909399; margin-top: 5px">
                                            Ended: {{ formatDate(contest.end_time) }}
                                        </div>
                                        <div v-if="contestStats[contest.id]"
                                            style="margin-top: 10px; display: flex; gap: 8px; flex-wrap: wrap">
                                            <el-tag size="mini" type="info">
                                                <i class="el-icon-user"></i> {{ contestStats[contest.id].participants }}
                                            </el-tag>
                                            <el-tag size="mini" type="success">
                                                <i class="el-icon-document"></i> {{ contestStats[contest.id].submissions
                                                }}
                                            </el-tag>
                                            <el-tag size="mini" type="warning">
                                                ✓ {{ contestStats[contest.id].completion_rate }}%
                                            </el-tag>
                                            <el-tag size="mini" type="danger"
                                                v-if="contestStats[contest.id].top_score > 0">
                                                🏆 {{ contestStats[contest.id].top_score }}
                                            </el-tag>
                                        </div>
                                    </el-card>
                                </div>
                                <div v-else style="text-align: center; color: #909399; padding: 20px">
                                    No previous contests
                                </div>
                            </el-card>
                        </el-col>

                        <!-- Running Contests -->
                        <el-col :span="8">
                            <el-card shadow="hover">
                                <div slot="header" style="text-align: center">
                                    <i class="el-icon-video-play" style="color: #67C23A"></i>
                                    <strong> Running Contests</strong>
                                </div>
                                <div v-if="runningContests.length > 0">
                                    <el-card v-for="contest in runningContests" :key="contest.id"
                                        style="margin-bottom: 10px; cursor: pointer" shadow="never"
                                        @click.native="goLiveMonitor(contest.id)" class="clickable-card running-card">
                                        <div style="font-weight: bold">{{ contest.title }}</div>
                                        <div style="font-size: 12px; color: #909399; margin-top: 5px">
                                            Ends: {{ formatDate(contest.end_time) }}
                                        </div>
                                    </el-card>
                                </div>
                                <div v-else style="text-align: center; color: #909399; padding: 20px">
                                    No running contests
                                </div>
                            </el-card>
                        </el-col>

                        <!-- Future Contests -->
                        <el-col :span="8">
                            <el-card shadow="hover">
                                <div slot="header" style="text-align: center">
                                    <i class="el-icon-time" style="color: #409EFF"></i>
                                    <strong> Future Contests</strong>
                                </div>
                                <div v-if="futureContests.length > 0">
                                    <el-card v-for="contest in futureContests" :key="contest.id"
                                        style="margin-bottom: 10px; cursor: pointer" shadow="never"
                                        @click.native="viewContestDetail(contest.id)" class="clickable-card">
                                        <div style="font-weight: bold">{{ contest.title }}</div>
                                        <div style="font-size: 12px; color: #909399; margin-top: 5px">
                                            Starts: {{ formatDate(contest.start_time) }}
                                        </div>
                                    </el-card>
                                </div>
                                <div v-else style="text-align: center; color: #909399; padding: 20px">
                                    No upcoming contests
                                </div>
                            </el-card>
                        </el-col>
                    </el-row>
                </el-tab-pane>
            </el-tabs>
        </Panel>
    </div>
</template>

<script>
import api from '../../api.js'
import echarts from 'echarts'

export default {
    name: 'ContestAnalysis',
    data() {
        return {
            activeTab: 'insights',
            contests: [],
            contestStats: {},
            selectedContestId: null,
            analyticsData: null,
            chartInstance: {
                heatmap: null,
                time: null
            }
        }
    },
    computed: {
        runningContests() {
            const now = new Date()
            return this.contests.filter(contest => {
                const start = new Date(contest.start_time)
                const end = new Date(contest.end_time)
                return start <= now && now <= end
            })
        },
        futureContests() {
            const now = new Date()
            return this.contests.filter(contest => {
                const start = new Date(contest.start_time)
                return start > now
            })
        },
        previousContests() {
            const now = new Date()
            return this.contests.filter(contest => {
                const end = new Date(contest.end_time)
                return end < now
            }).slice(0, 20)
        }
    },
    mounted() {
        this.fetchContests()
    },
    methods: {
        fetchContests() {
            api.getContestList(0, 100).then(res => {
                this.contests = res.data.data.results
                this.fetchContestStats()
            })
        },
        fetchContestStats() {
            if (this.contests.length === 0) return

            const contestIds = this.contests.map(c => c.id)
            api.getContestStatsBatch(contestIds).then(res => {
                this.contestStats = res.data.data
            }).catch(() => {
                // If stats fetch fails, just leave stats empty
            })
        },
        loadContestAnalytics() {
            if (!this.selectedContestId) return

            api.getContestAnalytics(this.selectedContestId).then(res => {
                this.analyticsData = res.data.data
                this.$nextTick(() => {
                    if (!this.chartInstance.heatmap) {
                        this.initCharts()
                    }
                    this.updateHeatmap(this.analyticsData.heatmap)
                    this.updateTimeChart(this.analyticsData.time_analysis)
                })
            })
        },
        initCharts() {
            this.chartInstance.heatmap = echarts.init(this.$refs.heatmapChart)
            this.chartInstance.time = echarts.init(this.$refs.timeChart)
        },
        updateHeatmap(data) {
            let categories = ['Low', 'Mid', 'High']
            let acData = [
                data.Low ? data.Low.AC : 0,
                data.Mid ? data.Mid.AC : 0,
                data.High ? data.High.AC : 0
            ]
            let failedData = [
                data.Low ? (data.Low.Total - data.Low.AC) : 0,
                data.Mid ? (data.Mid.Total - data.Mid.AC) : 0,
                data.High ? (data.High.Total - data.High.AC) : 0
            ]
            let option = {
                tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                legend: { data: ['Passed', 'Failed'] },
                grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
                xAxis: { type: 'category', data: categories },
                yAxis: { type: 'value' },
                series: [
                    { name: 'Passed', type: 'bar', stack: 'total', data: acData, color: '#67C23A' },
                    { name: 'Failed', type: 'bar', stack: 'total', data: failedData, color: '#F56C6C' }
                ]
            }
            this.chartInstance.heatmap.setOption(option)
        },
        updateTimeChart(data) {
            let titles = data.map(item => item.title)
            let times = data.map(item => item.avg_time)
            let option = {
                tooltip: { trigger: 'axis' },
                xAxis: { type: 'category', data: titles },
                yAxis: { type: 'value', name: 'Minutes' },
                series: [{ data: times, type: 'bar', color: '#409EFF' }]
            }
            this.chartInstance.time.setOption(option)
        },
        formatDate(dateString) {
            const date = new Date(dateString)
            return date.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        },
        viewContestDetail(contestId) {
            this.$router.push({ name: 'contest-detail', params: { contestId: contestId } })
        },
        goLiveMonitor(contestId) {
            this.$router.push({ name: 'live-contest-monitor', params: { contestId: contestId } })
        }
    }
}
</script>

<style scoped>
.clickable-card {
    transition: all 0.3s ease;
}

.clickable-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
}

.running-card {
    border-left: var(--nexus-border-width) solid #67C23A;
}

.running-card:hover {
    background-color: #f0f9eb;
}
</style>
