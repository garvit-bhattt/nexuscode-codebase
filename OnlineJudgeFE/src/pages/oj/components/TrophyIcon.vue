<template>
    <div class="trophy-icon-wrapper" :style="wrapperStyle">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="trophy-svg">
            <!-- Industrial Cup Base -->
            <path d="M12 40H36L32 44H16L12 40Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1"/>
            <rect x="22" y="34" width="4" height="6" stroke="currentColor" stroke-width="1"/>
            
            <!-- Main Cup Body with Panel Lines -->
            <path d="M10 8H38V20C38 27.732 31.732 34 24 34C16.268 34 10 27.732 10 20V8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="bevel"/>
            <line x1="10" y1="14" x2="38" y2="14" stroke="currentColor" stroke-width="0.5" opacity="0.4"/>
            <line x1="10" y1="20" x2="38" y2="20" stroke="currentColor" stroke-width="0.5" opacity="0.4"/>
            
            <!-- Mechanical Handles -->
            <path d="M10 12H6V24H10" stroke="currentColor" stroke-width="1.2" stroke-linecap="square"/>
            <path d="M38 12H42V24H38" stroke="currentColor" stroke-width="1.2" stroke-linecap="square"/>
            
            <!-- Tech Core -->
            <rect x="22" y="10" width="4" height="4" fill="currentColor"/>
            <text x="40" y="32" font-family="monospace" font-size="4" fill="currentColor" opacity="0.6">WIN</text>
        </svg>
    </div>
</template>

<script>
export default {
    name: 'TrophyIcon',
    props: {
        size: {
            type: [Number, String],
            default: 18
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
                filter: this.glow ? 'drop-shadow(0 0 8px currentColor)' : 'none'
            }
        }
    }
}
</script>

<style scoped>
.trophy-icon-wrapper { display: inline-flex; align-items: center; justify-content: center; }
.trophy-svg { width: 100%; height: 100%; overflow: visible; }
</style>
