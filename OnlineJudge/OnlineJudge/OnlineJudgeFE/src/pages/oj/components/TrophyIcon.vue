<template>
    <div class="trophy-icon-wrapper" :style="wrapperStyle">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="trophy-svg">
            <defs>
                <linearGradient id="trophy-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#4ADE80" />
                    <stop offset="50%" stop-color="#2DD4BF" />
                    <stop offset="100%" stop-color="#10B981" />
                </linearGradient>
                <filter id="trophy-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
            </defs>

            <!-- Handles -->
            <path d="M25 35 H18 C13 35 13 55 18 55 H25" stroke="url(#trophy-grad)" stroke-width="5"
                stroke-linecap="round" fill="none" />
            <path d="M75 35 H82 C87 35 87 55 82 55 H75" stroke="url(#trophy-grad)" stroke-width="5"
                stroke-linecap="round" fill="none" />

            <!-- Base -->
            <path d="M35 85 L30 92 H70 L65 85 Z" fill="url(#trophy-grad)" />
            <rect x="46" y="75" width="8" height="10" fill="url(#trophy-grad)" />
            <path d="M35 75 H65 L60 70 H40 Z" fill="url(#trophy-grad)" />

            <!-- Cup body -->
            <path d="M25 25 C25 25 25 68 50 68 C75 68 75 25 75 25 H25Z" fill="url(#trophy-grad)" />

            <!-- Highlight -->
            <path d="M30 30 C30 30 30 55 50 55" stroke="white" stroke-opacity="0.2" stroke-width="2"
                stroke-linecap="round" fill="none" />

            <!-- The "N" -->
            <text x="50" y="52" font-family="'Inter', 'Segoe UI', Arial, sans-serif" font-size="28" font-weight="900"
                fill="#0D1117" text-anchor="middle" class="n-text">N</text>
        </svg>
    </div>
</template>

<script>
export default {
    name: 'TrophyIcon',
    props: {
        size: {
            type: [Number, String],
            default: 48
        },
        glow: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        wrapperStyle() {
            return {
                width: typeof this.size === 'number' ? `${this.size}px` : this.size,
                height: typeof this.size === 'number' ? `${this.size}px` : this.size,
                filter: this.glow ? 'drop-shadow(0 0 15px rgba(74, 222, 128, 0.4))' : 'none'
            }
        }
    }
}
</script>

<style scoped>
.trophy-icon-wrapper {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
}

.trophy-svg {
    width: 100%;
    height: 100%;
    overflow: visible;
}

.n-text {
    user-select: none;
    pointer-events: none;
}
</style>
