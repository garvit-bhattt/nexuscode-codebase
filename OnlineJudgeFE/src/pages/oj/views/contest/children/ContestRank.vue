<template>
    <div class="contest-rank-premium">
        <!-- Header with Rank Stats -->
        <div class="rank-header-glass">
            <div class="header-left">
                <Tooltip content="Back to Lobby">
                    <button class="rank-icon-back-btn"
                        @click="$router.push({ name: 'contest-lobby', params: { contestID } })">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 12H4M4 12L10 18M4 12L10 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                </Tooltip>
                <h1 class="rank-title">Leaderboard</h1>
            </div>

            <div class="header-right">
                <div class="stat-pill">
                    <span class="label">Participants</span>
                    <span class="value">{{ total }}</span>
                </div>
                <div class="stat-pill" v-if="isAuthenticated && myRank">
                    <span class="label">Your Rank</span>
                    <span class="value highlight">#{{ myRank }}</span>
                </div>
                <!-- Synchronized Timer -->
                <div class="rank-timer-pill" :class="{ 'warning': contestStatusInfo === 1 }">
                    <span class="label">Time Remaining</span>
                    <div class="timer-wrap">
                        <Icon type="ios-time-outline" />
                        <span class="value">{{ countdown }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Leaderboard Table -->
        <div class="rank-table-container glass-panel">
            <div class="table-controls">
                <Input v-model="query.search" placeholder="Search handles..." @on-enter="handleSearch"
                    class="search-input" icon="ios-search" />
                <div class="pagination-top">
                    <Page :total="total" :page-size="query.limit" @on-change="onPageChange" simple size="small" />
                </div>
            </div>

            <div class="nexus-table-wrap">
                <table class="nexus-table">
                    <thead>
                        <tr>
                            <th class="rank-col">Rank</th>
                            <th class="user-col">Competitor</th>
                            <th class="score-col">{{ isACM ? 'AC / Penalty' : 'Total Score' }}</th>
                            <th v-for="p in problems" :key="p.id" class="prob-col">
                                <Tooltip :content="p._id + ': ' + p.title">
                                    {{ p._id }}
                                </Tooltip>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(row, index) in dataRank" :key="row.id"
                            :class="{ 'is-me': isMe(row.user.username) }">
                            <td class="rank-col">
                                <div class="rank-badge" :class="getRankClass(index + query.offset + 1)">
                                    {{ index + query.offset + 1 }}
                                </div>
                            </td>
                            <td class="user-col">
                                <div class="user-info">
                                    <Avatar :src="row.user.avatar" size="small" />
                                    <span class="username">{{ row.user.username }}</span>
                                </div>
                            </td>
                            <td class="score-col">
                                <div v-if="isACM" class="acm-score">
                                    <span class="ac-count">{{ row.accepted_number }}</span>
                                    <span class="penalty">{{ row.total_time | secondFormat }}</span>
                                </div>
                                <div v-else class="oi-score">
                                    {{ row.total_score }}
                                </div>
                            </td>
                            <td v-for="p in problems" :key="p.id" class="prob-col">
                                <div class="submission-cell" :class="getSubmissionClass(row, p)">
                                    <template v-if="isACM">
                                        <div v-if="row.submission_info[p.id]" class="acm-info">
                                            <span v-if="row.submission_info[p.id].is_ac" class="time">
                                                {{ row.submission_info[p.id].ac_time | secondFormat }}
                                            </span>
                                            <span v-if="row.submission_info[p.id].error_number > 0" class="errors">
                                                (-{{ row.submission_info[p.id].error_number }})
                                            </span>
                                        </div>
                                    </template>
                                    <template v-else>
                                        <span v-if="row.submission_info[p.id]">{{ row.submission_info[p.id].score
                                        }}</span>
                                    </template>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="rank-footer">
                <Page :total="total" :page-size="query.limit" :current.sync="page" @on-change="onPageChange"
                    show-elevator show-total />
            </div>
        </div>
    </div>
</template>

<script>
import api from "@oj/api";
import { mapState, mapGetters } from "vuex";
import moment from "moment";
import { CONTEST_STATUS } from "@/utils/constants";

export default {
    name: "ContestRank",
    data() {
        return {
            contestID: "",
            total: 0,
            page: 1,
            query: {
                offset: 0,
                limit: 30,
                search: ""
            },
            dataRank: [],
            problems: [],
            myRank: null
        };
    },
    computed: {
        ...mapState({
            contest: (state) => state.contest.contest
        }),
        ...mapGetters(["isAuthenticated", "user"]),
        isACM() {
            return this.contest && this.contest.rule_type === "ACM";
        },
        contestStatusInfo() {
            return this.$store.getters.contestStatus;
        },
        countdown() {
            if (!this.contest || !this.now) return '00:00:00';

            let targetTime = moment(this.contest.end_time);
            if (this.contestStatusInfo === CONTEST_STATUS.NOT_START) {
                targetTime = moment(this.contest.start_time);
            }

            const duration = moment.duration(targetTime.diff(this.now));
            if (duration.asSeconds() <= 0) {
                return 'Ended';
            }

            const hours = Math.floor(duration.asHours());
            const mins = duration.minutes();
            const secs = duration.seconds();
            return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        },
        now() {
            return this.$store.state.contest.now;
        }
    },
    mounted() {
        this.contestID = this.$route.params.contestID;
        this.init();
    },
    methods: {
        init() {
            this.getProblems();
            this.getRankData();
        },
        getProblems() {
            api.getContestProblemList(this.contestID).then((res) => {
                this.problems = res.data.data;
            });
        },
        getRankData() {
            const rule = this.isACM ? "acm" : "oi";
            const params = {
                contest_id: this.contestID,
                offset: this.query.offset,
                limit: this.query.limit,
                search: this.query.search,
                rule: rule
            };
            api.getContestRank(params).then(res => {
                this.dataRank = res.data.data.results;
                this.total = res.data.data.total;

                // Find my rank
                if (this.isAuthenticated && this.user) {
                    const me = this.dataRank.find(r => r.user.username === this.user.username);
                    if (me) {
                        // This only works if I'm on the current page.
                        // To be really accurate, the backend should return 'my_rank'.
                    }
                }
            });
        },
        handleSearch() {
            this.page = 1;
            this.query.offset = 0;
            this.getRankData();
        },
        onPageChange(page) {
            this.query.offset = (page - 1) * this.query.limit;
            this.getRankData();
        },
        isMe(username) {
            return this.user && this.user.username === username;
        },
        getRankClass(rank) {
            if (rank === 1) return 'gold';
            if (rank === 2) return 'silver';
            if (rank === 3) return 'bronze';
            return '';
        },
        getSubmissionClass(row, problem) {
            const info = row.submission_info[problem.id];
            if (!info) return 'not-attempted';
            if (this.isACM) {
                return info.is_ac ? 'ac' : 'wa';
            } else {
                if (info.score === 100) return 'ac';
                if (info.score > 0) return 'partial';
                return 'wa';
            }
        }
    }
};
</script>

<style scoped lang="less">
.contest-rank-premium {
    padding: 30px;
    background: #0a0e1a;
    min-height: 100vh;
    color: #fff;

    .rank-header-glass {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 30px;
        background: rgba(255, 255, 255, 0.03);
        backdrop-filter: blur(20px);
        border: var(--nexus-border-width) solid rgba(0, 255, 204, 0.1);
        border-radius: 20px;
        margin-bottom: 30px;

        .header-left {
            display: flex;
            align-items: center;
            gap: 25px;

            .rank-title {
                font-size: 24px;
                font-weight: 800;
                background: linear-gradient(90deg, #fff, #00ffcc);
                background-clip: text;
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }

            .rank-icon-back-btn {
                background: rgba(255, 255, 255, 0.05);
                border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);
                color: #94a3b8;
                width: 36px;
                height: 36px;
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: all 0.2s;

                &:hover {
                    background: rgba(255, 255, 255, 0.1);
                    color: #fff;
                    transform: translateX(-2px);
                }

                i {
                    font-size: 18px;
                }
            }
        }

        .header-right {
            display: flex;
            align-items: center;
            gap: 15px;

            .stat-pill {
                background: rgba(255, 255, 255, 0.05);
                padding: 8px 18px;
                border-radius: 12px;
                display: flex;
                flex-direction: column;
                align-items: center;

                .label {
                    font-size: 10px;
                    color: rgba(255, 255, 255, 0.5);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }

                .value {
                    font-weight: 700;
                    font-size: 16px;

                    &.highlight {
                        color: #00ffcc;
                    }
                }
            }

            .rank-timer-pill {
                background: rgba(0, 255, 204, 0.1);
                border: var(--nexus-border-width) solid rgba(0, 255, 204, 0.2);
                padding: 8px 18px;
                border-radius: 12px;
                display: flex;
                flex-direction: column;
                align-items: center;
                min-width: 120px;

                &.warning {
                    background: rgba(239, 68, 68, 0.1);
                    border-color: rgba(239, 68, 68, 0.2);

                    .label {
                        color: rgba(239, 68, 68, 0.7);
                    }

                    .timer-wrap {
                        color: #ef4444;
                        animation: timer-pulse 2s infinite;
                    }
                }

                .label {
                    font-size: 10px;
                    color: rgba(0, 255, 204, 0.7);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    margin-bottom: 2px;
                }

                .timer-wrap {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    color: #00ffcc;
                    font-family: 'JetBrains Mono', monospace;
                    font-weight: 700;
                    font-size: 16px;

                    i {
                        font-size: 14px;
                    }
                }
            }
        }
    }

    @keyframes timer-pulse {
        0% {
            opacity: 1;
        }

        50% {
            opacity: 0.7;
        }

        100% {
            opacity: 1;
        }
    }

    .glass-panel {
        background: rgba(255, 255, 255, 0.02);
        backdrop-filter: blur(10px);
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
        border-radius: 20px;
        padding: 25px;
    }

    .table-controls {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;

        .search-input {
            width: 300px;

            /deep/ .ivu-input {
                background: rgba(0, 0, 0, 0.2);
                border-color: rgba(255, 255, 255, 0.1);
                color: #fff;

                &:focus {
                    border-color: #00ffcc;
                    box-shadow: 0 0 10px rgba(0, 255, 204, 0.2);
                }
            }
        }
    }

    .nexus-table-wrap {
        overflow-x: auto;
        border-radius: 12px;
        border: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
    }

    .nexus-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;

        th {
            background: rgba(255, 255, 255, 0.05);
            padding: 15px;
            text-align: left;
            font-weight: 600;
            color: rgba(255, 255, 255, 0.5);
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 1px;
        }

        td {
            padding: 15px;
            border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.03);
        }

        tr {
            transition: all 0.2s;

            &:hover {
                background: rgba(0, 255, 204, 0.02);
            }

            &.is-me {
                background: rgba(0, 255, 204, 0.05);
            }
        }

        .rank-col {
            width: 80px;
            text-align: center;
        }

        .user-col {
            min-width: 200px;
        }

        .score-col {
            width: 120px;
            text-align: center;
        }

        .prob-col {
            width: 80px;
            text-align: center;
        }

        .rank-badge {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto;
            font-weight: 700;
            background: rgba(255, 255, 255, 0.05);

            &.gold {
                background: #ffd700;
                color: #000;
                box-shadow: 0 0 15px rgba(255, 215, 0, 0.4);
            }

            &.silver {
                background: #c0c0c0;
                color: #000;
                box-shadow: 0 0 15px rgba(192, 192, 192, 0.4);
            }

            &.bronze {
                background: #cd7f32;
                color: #000;
                box-shadow: 0 0 15px rgba(205, 127, 50, 0.4);
            }
        }

        .user-info {
            display: flex;
            align-items: center;
            gap: 10px;

            .username {
                font-weight: 600;
            }
        }

        .acm-score {
            .ac-count {
                font-size: 18px;
                font-weight: 800;
                color: #00ffcc;
                display: block;
            }

            .penalty {
                font-size: 11px;
                color: rgba(255, 255, 255, 0.4);
            }
        }

        .submission-cell {
            min-height: 40px;
            border-radius: 8px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-weight: 700;

            &.ac {
                background: rgba(25, 190, 107, 0.1);
                color: #19be6b;
                border: var(--nexus-border-width) solid rgba(25, 190, 107, 0.2);
            }

            &.wa {
                background: rgba(237, 64, 20, 0.1);
                color: #ed4014;
                border: var(--nexus-border-width) solid rgba(237, 64, 20, 0.2);
            }

            &.partial {
                background: rgba(255, 153, 0, 0.1);
                color: #ff9900;
                border: var(--nexus-border-width) solid rgba(255, 153, 0, 0.2);
            }

            &.not-attempted {
                opacity: 0.1;
            }

            .time {
                font-size: 10px;
            }

            .errors {
                font-size: 10px;
                opacity: 0.7;
            }
        }
    }

    .rank-footer {
        margin-top: 25px;
        display: flex;
        justify-content: center;

        /deep/ .ivu-page {
            color: #fff;

            .ivu-page-item-active {
                border-color: #00ffcc;
                background: transparent;

                a {
                    color: #00ffcc;
                }
            }

            .ivu-page-item {
                background: transparent;
                border-color: rgba(255, 255, 255, 0.1);

                a {
                    color: rgba(255, 255, 255, 0.6);
                }
            }

            .ivu-page-prev,
            .ivu-page-next {
                background: transparent;
                border-color: rgba(255, 255, 255, 0.1);
                color: #fff;
            }
        }
    }
}
</style>
