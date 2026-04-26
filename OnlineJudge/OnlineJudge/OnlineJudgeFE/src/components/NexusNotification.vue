<template>
    <transition-group name="notification-slide" tag="div" class="nexus-notification-container">
        <div v-for="notification in notifications" :key="notification.id"
            :class="['nexus-notification', `nexus-notification-${notification.type}`]"
            @click="removeNotification(notification.id)">
            <div class="notification-icon">
                <Icon :type="getIcon(notification.type)" />
            </div>
            <div class="notification-content">
                <span class="prefix">{{ getPrefix(notification.type) }}</span>
                <span class="message">{{ notification.message }}</span>
            </div>
            <div class="notification-close">
                <Icon type="ios-close" />
            </div>
        </div>
    </transition-group>
</template>

<script>
export default {
    name: 'NexusNotification',
    data() {
        return {
            notifications: []
        }
    },
    methods: {
        addNotification(type, message, duration = 5000) {
            const id = Date.now() + Math.random()
            this.notifications.push({ id, type, message })

            setTimeout(() => {
                this.removeNotification(id)
            }, duration)
        },
        removeNotification(id) {
            const index = this.notifications.findIndex(n => n.id === id)
            if (index > -1) {
                this.notifications.splice(index, 1)
            }
        },
        getIcon(type) {
            const icons = {
                success: 'ios-checkmark-circle',
                error: 'ios-close-circle',
                warning: 'ios-alert',
                info: 'ios-information-circle',
                loading: 'ios-loading'
            }
            return icons[type] || 'ios-information-circle'
        },
        getPrefix(type) {
            const prefixes = {
                success: 'NEXUS SUCCESS >> ',
                error: 'NEXUS ERROR >> ',
                info: 'NEXUS INFO >> ',
                warning: 'NEXUS WARNING >> ',
                loading: 'NEXUS LOADING >> '
            }
            return prefixes[type] || ''
        }
    }
}
</script>

<style scoped lang="less">
.nexus-notification-container {
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 99999;
    display: flex;
    flex-direction: column;
    gap: 12px;
    pointer-events: none;
}

.nexus-notification {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 320px;
    max-width: 450px;
    padding: 16px 20px;
    border-radius: 12px;
    backdrop-filter: blur(12px);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    cursor: pointer;
    pointer-events: all;
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.1);

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
        animation: shimmer 2s infinite;
        pointer-events: none;
    }
}

.notification-icon {
    font-size: 24px;
    flex-shrink: 0;
    position: relative;
    z-index: 1;
}

.notification-content {
    flex: 1;
    font-size: 14px;
    font-weight: 500;
    position: relative;
    z-index: 1;
    line-height: 1.5;

    .prefix {
        font-weight: 700;
        opacity: 0.9;
    }
}

.notification-close {
    font-size: 20px;
    opacity: 0.7;
    flex-shrink: 0;
    position: relative;
    z-index: 1;

    &:hover {
        opacity: 1;
    }
}

// Success - Green
.nexus-notification-success {
    background: linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%);
    color: white;
    box-shadow: 0 8px 32px rgba(16, 185, 129, 0.4);
}

// Error - Red
.nexus-notification-error {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #b91c1c 100%);
    color: white;
    box-shadow: 0 8px 32px rgba(239, 68, 68, 0.4);
}

// Warning - Orange
.nexus-notification-warning {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%);
    color: white;
    box-shadow: 0 8px 32px rgba(245, 158, 11, 0.4);
}

// Info - Blue
.nexus-notification-info {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
    color: white;
    box-shadow: 0 8px 32px rgba(59, 130, 246, 0.4);
}

// Loading - Purple
.nexus-notification-loading {
    background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 50%, #6d28d9 100%);
    color: white;
    box-shadow: 0 8px 32px rgba(139, 92, 246, 0.4);

    .notification-icon {
        animation: spin 1s linear infinite;
    }
}

@keyframes shimmer {
    0% {
        transform: translateX(-100%);
    }

    100% {
        transform: translateX(100%);
    }
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}

// Transition animations
.notification-slide-enter-active {
    animation: slideInRight 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.notification-slide-leave-active {
    animation: slideOutRight 0.3s ease-in;
}

@keyframes slideInRight {
    from {
        transform: translateX(400px);
        opacity: 0;
    }

    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@keyframes slideOutRight {
    from {
        transform: translateX(0);
        opacity: 1;
    }

    to {
        transform: translateX(400px);
        opacity: 0;
    }
}
</style>
