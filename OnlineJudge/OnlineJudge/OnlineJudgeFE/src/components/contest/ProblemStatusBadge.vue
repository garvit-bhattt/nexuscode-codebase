<template>
    <span :class="['problem-status-badge', statusClass]">
        <Icon :type="statusIcon" />
    </span>
</template>

<script>
export default {
    name: 'ProblemStatusBadge',
    props: {
        status: {
            type: String,
            required: true,
            validator: (value) => ['NOT_VISITED', 'ATTEMPTED', 'SOLVED'].includes(value)
        }
    },
    computed: {
        statusClass() {
            return `status-${this.status.toLowerCase().replace('_', '-')}`
        },
        statusIcon() {
            const icons = {
                'NOT_VISITED': 'ios-radio-button-off',
                'ATTEMPTED': 'ios-warning',
                'SOLVED': 'ios-checkmark-circle'
            }
            return icons[this.status]
        }
    }
}
</script>

<style scoped lang="less">
.problem-status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    font-size: 18px;
    transition: all 0.3s ease;
}

.status-not-visited {
    color: #6b7280;
    background: rgba(107, 114, 128, 0.1);

    i {
        color: #6b7280;
    }
}

.status-attempted {
    color: #f59e0b;
    background: rgba(245, 158, 11, 0.15);
    animation: pulse-attempted 2s ease-in-out infinite;

    i {
        color: #f59e0b;
    }
}

.status-solved {
    color: #10b981;
    background: rgba(16, 185, 129, 0.15);

    i {
        color: #10b981;
    }
}

@keyframes pulse-attempted {

    0%,
    100% {
        box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4);
    }

    50% {
        box-shadow: 0 0 0 4px rgba(245, 158, 11, 0);
    }
}
</style>
