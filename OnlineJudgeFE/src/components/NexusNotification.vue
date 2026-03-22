<template>
    <transition-group name="notification-slide" tag="div" class="nexus-notification-container">
        <div v-for="notification in notifications" :key="notification.id"
            :class="['nexus-notification', `nexus-notification-${notification.type}`]"
            @click="removeNotification(notification.id)">
            <div class="notification-accent"></div>
            <div class="notification-icon">
                <Icon :type="getIcon(notification.type)" />
            </div>
            <div class="notification-content">
                <div class="prefix-row">
                    <span class="prefix">{{ getPrefix(notification.type) }}</span>
                    <span class="time-stamp">Now</span>
                </div>
                <div class="message">{{ notification.message }}</div>
            </div>
            <div class="notification-close" @click.stop="removeNotification(notification.id)">
                <Icon type="ios-close-empty" />
            </div>
            <div class="notification-progress">
                <div class="progress-bar" :style="{ animationDuration: notification.duration + 'ms' }"></div>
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
            this.notifications.push({ id, type, message, duration })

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
                success: 'ios-checkmark-outline',
                error: 'ios-close-outline',
                warning: 'ios-alert-outline',
                info: 'ios-information-outline',
                loading: 'load-c'
            }
            return icons[type] || 'ios-information-outline'
        },
        getPrefix(type) {
            const prefixes = {
                success: 'SYSTEM SUCCESS',
                error: 'SYSTEM ERROR',
                info: 'SYSTEM INFO',
                warning: 'SYSTEM WARNING',
                loading: 'SYSTEM LOADING'
            }
            return prefixes[type] || ''
        }
    }
}
</script>

<style scoped lang="less">
@import '../styles/theme.less';

.nexus-notification-container {
    position: fixed;
    bottom: 32px;
    right: 32px;
    z-index: 100000;
    display: flex;
    flex-direction: column;
    gap: 16px;
    pointer-events: none;
    align-items: flex-end;
}

.nexus-notification {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    min-width: 320px;
    max-width: 420px;
    padding: 16px 20px 18px;
    border-radius: 16px;
    background: rgba(13, 17, 23, 0.45);
    backdrop-filter: blur(24px) saturate(180%);
    -webkit-backdrop-filter: blur(24px) saturate(180%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 
        0 10px 40px rgba(0, 0, 0, 0.5),
        inset 0 0 0 1px rgba(255, 255, 255, 0.03);
    cursor: pointer;
    pointer-events: all;
    position: relative;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
        transform: translateY(-2px) translateX(-4px);
        background: rgba(13, 17, 23, 0.6);
        border-color: rgba(255, 255, 255, 0.15);
        box-shadow: 
            -8px 15px 50px rgba(0, 0, 0, 0.7),
            inset 0 0 0 1px rgba(255, 255, 255, 0.06);
    }
}

.notification-accent {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: 4px;
    background: @nexus-primary;
    border-radius: 4px 0 0 4px;
}

.notification-icon {
    font-size: 26px;
    color: @nexus-primary;
    margin-top: -2px;
    filter: drop-shadow(0 0 8px rgba(0, 242, 255, 0.3));
}

.notification-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;

    .prefix-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2px;
    }

    .prefix {
        font-family: 'JetBrains Mono', 'Fira Code', monospace;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.1em;
        opacity: 0.7;
        text-transform: uppercase;
    }

    .time-stamp {
        font-size: 10px;
        opacity: 0.4;
        font-weight: 500;
    }

    .message {
        font-size: 14px;
        line-height: 1.5;
        font-weight: 500;
        color: #e2e8f0;
        word-break: break-word;
    }
}

.notification-close {
    font-size: 28px;
    line-height: 1;
    color: #64748b;
    transition: all 0.2s;
    margin-top: -8px;
    margin-right: -10px;

    &:hover {
        color: white;
        transform: scale(1.1);
    }
}

.notification-progress {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: rgba(255, 255, 255, 0.05);

    .progress-bar {
        height: 100%;
        background: @nexus-primary;
        width: 100%;
        transform-origin: left;
        animation: progress-shrink linear forwards;
    }
}

@keyframes progress-shrink {
    from { transform: scaleX(1); }
    to { transform: scaleX(0); }
}

// Type Specific Variants
.nexus-notification-success {
    .notification-accent, .progress-bar { background: @nexus-primary; }
    .notification-icon { color: @nexus-primary; filter: drop-shadow(0 0 10px rgba(0, 242, 255, 0.4)); }
}

.nexus-notification-error {
    .notification-accent, .progress-bar { background: @nexus-danger; }
    .notification-icon { color: @nexus-danger; filter: drop-shadow(0 0 10px rgba(255, 62, 62, 0.4)); }
    .prefix { color: @nexus-danger; opacity: 0.9; }
}

.nexus-notification-warning {
    .notification-accent, .progress-bar { background: @nexus-warning; }
    .notification-icon { color: @nexus-warning; filter: drop-shadow(0 0 10px rgba(255, 204, 0, 0.4)); }
    .prefix { color: @nexus-warning; opacity: 0.9; }
}

.nexus-notification-info {
    .notification-accent, .progress-bar { background: #3b82f6; }
    .notification-icon { color: #3b82f6; filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.4)); }
}

.nexus-notification-loading {
    .notification-accent, .progress-bar { background: #8b5cf6; }
    .notification-icon { 
        color: #8b5cf6; 
        animation: spin 1s linear infinite;
        filter: drop-shadow(0 0 10px rgba(139, 92, 246, 0.4));
    }
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

// Transition animations - Slide from Right
.notification-slide-enter-active {
    animation: slideInRight 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.notification-slide-leave-active {
    animation: slideOutRight 0.4s cubic-bezier(0.7, 0, 0.84, 0);
    position: absolute; // Smooth stack movement
}

.notification-slide-move {
    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideInRight {
    from {
        transform: translateX(100px) translateY(20px);
        opacity: 0;
        filter: blur(10px);
    }
    to {
        transform: translateX(0) translateY(0);
        opacity: 1;
        filter: blur(0);
    }
}

@keyframes slideOutRight {
    from {
        transform: translateX(0) scale(1);
        opacity: 1;
    }
    to {
        transform: translateX(50px) scale(0.9);
        opacity: 0;
        filter: blur(10px);
    }
}

</style>
