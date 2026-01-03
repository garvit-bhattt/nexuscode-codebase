<template>
    <div class="contest-lobby">
        <!-- Loading State -->
        <div v-if="loading" class="lobby-skeleton">
            <div class="skeleton-header"></div>
            <div class="skeleton-content">
                <div class="skeleton-problem" v-for="i in 5" :key="i"></div>
            </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="error-state">
            <Icon type="ios-alert" class="error-icon" />
            <h3>Failed to Load Contest</h3>
            <p>{{ errorMessage }}</p>
            <Button type="primary" @click="retryLoad">
                <Icon type="ios-refresh" />
                Retry
            </Button>
        </div>

        <!-- Main Content -->
        <div v-else>
            <!-- Contest End Banner -->
            <Alert v-if="contestEnded" type="success" show-icon class="contest-end-banner">
                <Icon type="ios-trophy" slot="icon" />
                <span slot="desc">
                    Contest has ended!
                    <Button type="primary" size="small" @click="viewFinalStandings" style="margin: 0 8px;">
                        View Final Standings
                    </Button>
                    <Button size="small" @click="enablePracticeMode">
                        <Icon type="ios-flask" />
                        Practice Mode
                    </Button>
                </span>
            </Alert>

            <!-- Practice Mode Banner -->
            <Alert v-if="isPracticeMode" type="info" show-icon class="practice-mode-banner">
                <Icon type="ios-flask" slot="icon" />
                <span slot="desc">
                    Practice Mode Active - Submissions won't affect rankings
                </span>
            </Alert>

            <!-- Sticky Header -->
            <div class="lobby-header">
                <div class="header-left">
                    <h1 class="contest-title">
                        <Icon type="ios-flame" class="flame-icon" />
                        {{ contest.title }}
                    </h1>
                    <Tag :color="ruleTypeColor" class="rule-badge">{{ contest.rule_type }}</Tag>
                </div>
                <div class="header-right">
                    <ContestTimer :endTime="contest.end_time" :serverTime="serverTime" size="large"
                        @contest-end="handleContestEnd" />
                    <div v-if="userRank" class="rank-display">
                        <Icon type="ios-trophy" />
                        <span>Rank: #{{ userRank }}</span>
                    </div>
                </div>
            </div>

            <!-- Main Content -->
            <div class="lobby-content">
                <!-- Problem List -->
                <div class="problems-section">
                    <h2 class="section-title">
                        <Icon type="ios-list" />
                        Problems
                    </h2>
                    <div class="problem-list">
                        <div v-for="problem in problems" :key="problem.id" class="problem-item"
                            @click="goToProblem(problem)">
                            <ProblemStatusBadge :status="getProblemStatus(problem)" />
                            <span class="problem-id">{{ problem._id }}</span>
                            <span class="problem-title">{{ problem.title }}</span>
                            <span v-if="contest.rule_type === 'OI'" class="problem-score">
                                {{ getProblemScore(problem) }}/100
                            </span>
                            <Icon type="ios-arrow-forward" class="arrow-icon" />
                        </div>
                    </div>
                </div>

                <!-- Stats Panel -->
                <div class="stats-section">
                    <h2 class="section-title">
                        <Icon type="ios-analytics" />
                        Your Stats
                    </h2>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-icon">
                                <Icon type="ios-checkmark-circle" />
                            </div>
                            <div class="stat-content">
                                <div class="stat-value">{{ solvedCount }}/{{ problems.length }}</div>
                                <div class="stat-label">Solved</div>
                            </div>
                        </div>
                        <div v-if="contest.rule_type === 'OI'" class="stat-card">
                            <div class="stat-icon">
                                <Icon type="ios-star" />
                            </div>
                            <div class="stat-content">
                                <div class="stat-value">{{ totalScore }}</div>
                                <div class="stat-label">Total Score</div>
                            </div>
                        </div>
                        <div v-if="contest.rule_type === 'ACM'" class="stat-card">
                            <div class="stat-icon">
                                <Icon type="ios-time" />
                            </div>
                            <div class="stat-content">
                                <div class="stat-value">+{{ penalty }}min</div>
                                <div class="stat-label">Penalty</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="actions-section">
                    <Button type="primary" size="large" @click="viewLeaderboard" class="action-btn">
                        <Icon type="ios-trophy" />
                        View Leaderboard
                    </Button>
                    <Button size="large" @click="viewSubmissions" class="action-btn">
                        <Icon type="ios-list-box" />
                        My Submissions
                    </Button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import api from '@oj/api'
import ContestTimer from '@/components/contest/ContestTimer'
import ProblemStatusBadge from '@/components/contest/ProblemStatusBadge'

export default {
    name: 'ContestLobby',
    components: {
        ContestTimer,
        ProblemStatusBadge
    },
    data() {
        return {
            contest: {},
            problems: [],
            problemStats: {},
            userRank: null,
            serverTime: null,
            loading: true,
            error: false,
            errorMessage: '',
            retryCount: 0,
            rankPollInterval: null,
            contestEndHandled: false
        }
    },
    computed: {
        contestID() {
            return this.$route.params.contestID
        },
        isAuthenticated() {
            return this.$store.getters.isAuthenticated
        },
        ruleTypeColor() {
            return this.contest.rule_type === 'ACM' ? 'blue' : 'green'
        },
        solvedCount() {
            return Object.values(this.problemStats).filter(stat => stat.best_result === 0).length
        },
        totalScore() {
            return Object.values(this.problemStats).reduce((sum, stat) => sum + (stat.score || 0), 0)
        },
        penalty() {
            if (this.contest.rule_type !== 'ACM') return 0
            // Calculate ACM penalty (simplified)
            return Object.values(this.problemStats).reduce((sum, stat) => {
                if (stat.best_result === 0) {
                    return sum + (stat.attempts - 1) * 20
                }
                return sum
            }, 0)
        },
        contestEnded() {
            if (!this.contest.end_time) return false
            const now = new Date()
            const endTime = new Date(this.contest.end_time)
            return now >= endTime
        },
        isPracticeMode() {
            return localStorage.getItem(`practice_mode_${this.contestID}`) === 'true'
        }
    },
    watch: {
        '$route'(to, from) {
            if (to.name === 'contest-lobby' && from.name === 'contest-problem-details') {
                this.loadUserOverview()
                this.loadUserRank()
            }
        }
    },
    mounted() {
        this.loadContestData()
        this.startRankPolling()
    },
    beforeDestroy() {
        this.stopRankPolling()
    },
    methods: {
        async loadContestData() {
            try {
                this.loading = true
                this.error = false

                // Get contest details
                const contestRes = await api.getContest(this.contestID)
                this.contest = contestRes.data.data
                this.serverTime = contestRes.data.data.now

                // Get problems
                const problemsRes = await api.getContestProblemList(this.contestID)
                this.problems = problemsRes.data.data

                // Get user overview (includes problem stats) if authenticated
                if (this.isAuthenticated) {
                    await this.loadUserOverview()
                }

                this.loading = false
            } catch (err) {
                this.error = true
                this.errorMessage = this.getErrorMessage(err)
                this.loading = false

                // Auto-retry once after 2 seconds
                if (this.retryCount === 0) {
                    this.retryCount++
                    setTimeout(() => this.retryLoad(), 2000)
                }
            }
        },
        async loadUserOverview() {
            try {
                const res = await api.getContestUserOverview(this.contestID)
                if (res.data.data) {
                    const overview = res.data.data
                    // Build problem stats map
                    this.problemStats = {}
                    if (overview.problem_stats) {
                        overview.problem_stats.forEach(stat => {
                            this.problemStats[stat.problem_id] = stat
                        })
                    }
                }
            } catch (err) {
                // Silently fail - avoid triggering global error alerts for overview
                console.log('User overview not available yet')
            }
        },
        async loadUserRank() {
            try {
                // Get current user info from store
                if (!this.isAuthenticated) {
                    this.userRank = null
                    return
                }
                const currentUser = this.$store.state.user.profile
                if (!currentUser || !currentUser.id) {
                    await this.$store.dispatch('getProfile')
                }

                const updatedUser = this.$store.state.user.profile
                if (!updatedUser) return

                // Fetch expanded rankings to find user's actual rank
                const res = await api.getContestRank({
                    contest_id: this.contestID,
                    limit: 1000,  // Fetch more to ensure we find the user even if they're not top 100
                    offset: 0
                })

                if (res.data.data && res.data.data.results) {
                    const results = res.data.data.results
                    // Find user's rank in the list
                    const userIndex = results.findIndex(r => r.user.id === updatedUser.id)
                    this.userRank = userIndex >= 0 ? userIndex + 1 : null

                    // If rank found, update stats too just in case
                    if (userIndex >= 0) {
                        this.loadUserOverview()
                    }
                }
            } catch (err) {
                // Silently fail rankings to avoid alert spam
                console.log('Rankings fetch failed or silent')
            }
        },
        getProblemStatus(problem) {
            const stat = this.problemStats[problem.id]
            if (!stat) return 'NOT_VISITED'
            if (stat.best_result === 0) return 'SOLVED'
            if (stat.attempts > 0) return 'ATTEMPTED'
            return 'NOT_VISITED'
        },
        getProblemScore(problem) {
            const stat = this.problemStats[problem.id]
            return stat ? stat.score || 0 : 0
        },
        goToProblem(problem) {
            this.$router.push({
                name: 'contest-problem-details',
                params: {
                    contestID: this.contestID,
                    problemID: problem._id
                }
            })
        },
        viewLeaderboard() {
            this.$router.push({
                name: 'contest-rank',
                params: {
                    contestID: this.contestID
                }
            })
        },
        viewSubmissions() {
            this.$router.push({
                name: 'contest-submission-list',
                params: {
                    contestID: this.contestID
                }
            })
        },
        handleContestEnd() {
            try {
                if (!this.contestEndHandled) {
                    this.contestEndHandled = true
                    this.$Message.info('Contest has ended!')
                    this.stopRankPolling()
                    this.loadUserOverview() // Refresh final stats
                }
            } catch (err) {
                console.error('Error handling contest end:', err)
                // Silently handle - contest has ended anyway
            }
        },
        enablePracticeMode() {
            localStorage.setItem(`practice_mode_${this.contestID}`, 'true')
            this.$Message.success('Practice mode enabled! You can now solve problems without affecting rankings.')
        },
        viewFinalStandings() {
            this.$router.push({
                name: 'contest-rank',
                params: { contestID: this.contestID }
            })
        },
        getErrorMessage(err) {
            if (!navigator.onLine) {
                return 'No internet connection. Please check your network.'
            }
            if (err.response && err.response.status === 404) {
                return 'Contest not found. It may have been deleted.'
            }
            if (err.response && err.response.status === 403) {
                return 'You do not have permission to access this contest.'
            }
            return (err && err.data && err.data.data) || 'An unexpected error occurred.'
        },
        retryLoad() {
            this.retryCount = 0
            this.loadContestData()
        },
        startRankPolling() {
            this.stopRankPolling()
            // Initial load
            this.loadUserRank()
            this.loadUserOverview()

            // Poll every 30 seconds
            this.rankPollInterval = setInterval(() => {
                // Only poll if contest hasn't ended
                if (!this.contestEnded) {
                    this.loadUserRank()
                    this.loadUserOverview()
                } else {
                    this.stopRankPolling()
                }
            }, 30000)
        },
        stopRankPolling() {
            if (this.rankPollInterval) {
                clearInterval(this.rankPollInterval)
                this.rankPollInterval = null
            }
        }
    }
}
</script>

<style scoped lang="less">
.contest-lobby {
    max-width: 1400px;
    margin: 0 auto;
    padding: 24px;
    min-height: calc(100vh - 100px);
}

// Header
.lobby-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24px 32px;
    background: linear-gradient(135deg, rgba(255, 107, 53, 0.1) 0%, rgba(247, 147, 30, 0.05) 100%);
    border-radius: 16px;
    border: 2px solid rgba(255, 107, 53, 0.2);
    margin-bottom: 32px;
    position: sticky;
    top: 80px;
    z-index: 100;
    backdrop-filter: blur(10px);

    @media (max-width: 768px) {
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
    }
}

.header-left {
    display: flex;
    align-items: center;
    gap: 16px;
}

.contest-title {
    font-size: 28px;
    font-weight: 800;
    margin: 0;
    color: var(--nexus-text-primary);
    display: flex;
    align-items: center;
    gap: 12px;

    .flame-icon {
        color: #ff6b35;
        font-size: 32px;
    }
}

.rule-badge {
    font-weight: 600;
    font-size: 14px;
}

.header-right {
    display: flex;
    align-items: center;
    gap: 24px;
}

.rank-display {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 20px;
    font-weight: 700;
    color: var(--nexus-text-primary);
    padding: 12px 20px;
    background: rgba(255, 107, 53, 0.1);
    border-radius: 12px;
    border: 2px solid rgba(255, 107, 53, 0.3);

    i {
        color: #ff6b35;
        font-size: 24px;
    }
}

// Main Content
.lobby-content {
    display: flex;
    flex-direction: column;
    gap: 32px;
}

.section-title {
    font-size: 20px;
    font-weight: 700;
    color: var(--nexus-text-primary);
    margin: 0 0 16px 0;
    display: flex;
    align-items: center;
    gap: 10px;

    i {
        color: #ff6b35;
        font-size: 24px;
    }
}

// Problems Section
.problems-section {
    background: var(--nexus-card-bg);
    padding: 24px;
    border-radius: 16px;
    border: 1px solid var(--nexus-border);
}

.problem-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.problem-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 20px;
    background: var(--nexus-bg);
    border-radius: 12px;
    border: 2px solid transparent;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
        border-color: rgba(255, 107, 53, 0.5);
        transform: translateX(4px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
}

.problem-id {
    font-size: 18px;
    font-weight: 800;
    color: #ff6b35;
    min-width: 40px;
}

.problem-title {
    flex: 1;
    font-size: 16px;
    font-weight: 600;
    color: var(--nexus-text-primary);
}

.problem-score {
    font-size: 14px;
    font-weight: 600;
    color: var(--nexus-text-secondary);
    padding: 4px 12px;
    background: rgba(255, 107, 53, 0.1);
    border-radius: 8px;
}

.arrow-icon {
    color: var(--nexus-text-secondary);
    font-size: 20px;
    transition: transform 0.3s ease;

    .problem-item:hover & {
        transform: translateX(4px);
        color: #ff6b35;
    }
}

// Stats Section
.stats-section {
    background: var(--nexus-card-bg);
    padding: 24px;
    border-radius: 16px;
    border: 1px solid var(--nexus-border);
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
}

.stat-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    background: var(--nexus-bg);
    border-radius: 12px;
    border: 1px solid var(--nexus-border);
    transition: all 0.3s ease;

    &:hover {
        transform: translateY(-4px);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
        border-color: rgba(255, 107, 53, 0.3);
    }
}

.stat-icon {
    width: 56px;
    height: 56px;
    background: linear-gradient(135deg, rgba(255, 107, 53, 0.2) 0%, rgba(247, 147, 30, 0.1) 100%);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;

    i {
        font-size: 28px;
        color: #ff6b35;
    }
}

.stat-content {
    flex: 1;
}

.stat-value {
    font-size: 24px;
    font-weight: 800;
    color: var(--nexus-text-primary);
    line-height: 1.2;
}

.stat-label {
    font-size: 12px;
    color: var(--nexus-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-top: 4px;
}

// Actions Section
.actions-section {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
}

.action-btn {
    flex: 1;
    min-width: 200px;
    height: 48px;
    font-size: 16px;
    font-weight: 600;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;

    i {
        font-size: 20px;
    }
}

// Actions Section
.actions-section {
    display: flex;
    gap: 16px;
    margin-top: 24px;
}

.action-btn {
    flex: 1;
    height: 56px;
    font-size: 16px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

// Loading Skeleton
.lobby-skeleton {
    animation: fadeIn 0.3s ease;
}

.skeleton-header,
.skeleton-problem {
    background: linear-gradient(90deg,
            rgba(255, 255, 255, 0.05) 25%,
            rgba(255, 255, 255, 0.1) 50%,
            rgba(255, 255, 255, 0.05) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 12px;
}

@keyframes shimmer {
    0% {
        background-position: -200% 0;
    }

    100% {
        background-position: 200% 0;
    }
}

.skeleton-header {
    height: 100px;
    margin-bottom: 24px;
}

.skeleton-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.skeleton-problem {
    height: 80px;
}

// Error State
.error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 400px;
    padding: 40px;
    text-align: center;
    animation: fadeIn 0.3s ease;

    .error-icon {
        font-size: 64px;
        color: #ef4444;
        margin-bottom: 16px;
    }

    h3 {
        font-size: 24px;
        font-weight: 700;
        margin-bottom: 8px;
        color: var(--nexus-text-primary);
    }

    p {
        color: var(--nexus-text-secondary);
        margin-bottom: 24px;
        max-width: 400px;
    }
}

// Contest End & Practice Mode Banners
.contest-end-banner,
.practice-mode-banner {
    margin-bottom: 20px;
    animation: slideDown 0.4s ease;
}

@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateY(-20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}
</style>
