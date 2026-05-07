<template>
    <div class="discussion-icon-wrapper" :style="{ width: size + 'px', height: size + 'px' }">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="discussion-svg">
            <!-- Main Tech Chat Bubble -->
            <path d="M4 8H44V32H20L12 40V32H4V8Z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.5" stroke-linejoin="bevel"/>
            
            <!-- Interior Data Grid -->
            <rect x="8" y="12" width="4" height="4" fill="currentColor"/>
            <rect x="16" y="12" width="24" height="1" fill="currentColor" opacity="0.6"/>
            <rect x="16" y="16" width="18" height="1" fill="currentColor" opacity="0.4"/>
            
            <!-- Transmission Antenna -->
            <path d="M36 32V38M36 38H44" stroke="currentColor" stroke-width="1" stroke-linecap="square" opacity="0.5"/>
            <circle cx="44" cy="38" r="1.5" fill="currentColor" opacity="0.8"/>
            
            <!-- Status Label -->
            <text x="32" y="28" font-family="monospace" font-size="4" fill="currentColor" opacity="0.6">COM</text>
        </svg>
    </div>
</template>

<script>
export default {
    name: 'DiscussionIcon',
    props: {
        size: {
            type: Number,
            default: 18
        }
    }
}
</script>

<style scoped>
.discussion-icon-wrapper { display: inline-flex; align-items: center; justify-content: center; }
.discussion-svg { width: 100%; height: 100%; overflow: visible; }
</style>
