<template>
    <div :class="['contest-timer', sizeClass, urgencyClass]">
        <Icon type="ios-time" class="timer-icon" />
        <span class="timer-text">{{ formattedTime }}</span>
    </div>
</template>

<script>
export default {
    name: 'ContestTimer',
    props: {
        endTime: {
            type: [String, Date],
            required: true
        },
        serverTime: {
            type: [String, Date],
            default: null
        },
        size: {
            type: String,
            default: 'large',
            validator: (value) => ['small', 'large'].includes(value)
        }
    },
    data() {
        return {
            timeRemaining: 0,
            timerInterval: null,
            serverOffset: 0
        }
    },
    computed: {
        sizeClass() {
            return `timer-${this.size}`
        },
        urgencyClass() {
            if (this.timeRemaining <= 0) return 'timer-ended'
            if (this.timeRemaining <= 60) return 'timer-critical' // Last minute
            if (this.timeRemaining <= 600) return 'timer-warning' // Last 10 minutes
            return 'timer-normal'
        },
        formattedTime() {
            if (this.timeRemaining <= 0) {
                return 'Contest Ended'
            }

            const hours = Math.floor(this.timeRemaining / 3600)
            const minutes = Math.floor((this.timeRemaining % 3600) / 60)
            const seconds = this.timeRemaining % 60

            return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        }
    },
    mounted() {
        this.initializeTimer()
        this.startTimer()
    },
    beforeDestroy() {
        this.stopTimer()
    },
    methods: {
        initializeTimer() {
            // Calculate server time offset if provided
            if (this.serverTime) {
                const serverTimestamp = new Date(this.serverTime).getTime()
                const clientTimestamp = Date.now()
                this.serverOffset = serverTimestamp - clientTimestamp
            }

            this.updateTimeRemaining()
        },
        updateTimeRemaining() {
            const now = Date.now() + this.serverOffset
            const end = new Date(this.endTime).getTime()
            this.timeRemaining = Math.max(0, Math.floor((end - now) / 1000))
        },
        startTimer() {
            this.timerInterval = setInterval(() => {
                this.updateTimeRemaining()

                if (this.timeRemaining <= 0) {
                    this.stopTimer()
                    this.$emit('contest-end')
                }
            }, 1000)
        },
        stopTimer() {
            if (this.timerInterval) {
                clearInterval(this.timerInterval)
                this.timerInterval = null
            }
        }
    },
    watch: {
        endTime() {
            this.updateTimeRemaining()
        },
        serverTime() {
            this.initializeTimer()
        }
    }
}
</script>

<style scoped lang="less">
.contest-timer {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    font-family: 'Monaco', 'Menlo', 'Consolas', monospace;
    transition: all 0.3s ease;
}

.timer-icon {
    font-size: 1.2em;
}

// Size variants
.timer-large {
    font-size: 28px;
    padding: 12px 24px;
    border-radius: 12px;
    background: rgba(255, 107, 53, 0.1);
    border: var(--nexus-border-width) solid rgba(255, 107, 53, 0.3);
}

.timer-small {
    font-size: 16px;
    padding: 6px 12px;
    border-radius: 8px;
    background: rgba(255, 107, 53, 0.08);
    border: var(--nexus-border-width) solid rgba(255, 107, 53, 0.2);
}

// Urgency states
.timer-normal {
    color: #ff6b35;
    border-color: rgba(255, 107, 53, 0.3);

    .timer-icon {
        color: #ff6b35;
    }
}

.timer-warning {
    color: #f59e0b;
    border-color: rgba(245, 158, 11, 0.5);
    animation: pulse-warning 2s ease-in-out infinite;

    .timer-icon {
        color: #f59e0b;
    }
}

.timer-critical {
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.6);
    animation: pulse-critical 1s ease-in-out infinite;

    .timer-icon {
        color: #ef4444;
        animation: shake 0.5s ease-in-out infinite;
    }
}

.timer-ended {
    color: #6b7280;
    border-color: rgba(107, 114, 128, 0.3);
    background: rgba(107, 114, 128, 0.1);

    .timer-icon {
        color: #6b7280;
    }
}

// Animations
@keyframes pulse-warning {

    0%,
    100% {
        box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4);
    }

    50% {
        box-shadow: 0 0 0 8px rgba(245, 158, 11, 0);
    }
}

@keyframes pulse-critical {

    0%,
    100% {
        box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6);
    }

    50% {
        box-shadow: 0 0 0 12px rgba(239, 68, 68, 0);
    }
}

@keyframes shake {

    0%,
    100% {
        transform: translateX(0);
    }

    25% {
        transform: translateX(-2px);
    }

    75% {
        transform: translateX(2px);
    }
}
</style>
