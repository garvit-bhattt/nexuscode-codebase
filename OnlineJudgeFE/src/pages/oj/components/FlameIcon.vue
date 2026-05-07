<template>
    <div class="aiming-board-icon-wrapper" :style="{ width: size + 'px', height: size + 'px' }">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="target-svg">
            <!-- Outer HUD Circles -->
            <circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="1.5"/>
            <circle cx="24" cy="24" r="12" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2" opacity="0.6"/>
            
            <!-- Crosshairs -->
            <path d="M24 2V10M24 38V46M2 24H10M38 24H46" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>
            
            <!-- Center Point -->
            <rect x="23" y="23" width="2" height="2" fill="currentColor"/>
            
            <!-- Precision Markers -->
            <path d="M18 18L21 21M27 27L30 30M30 18L27 21M21 27L18 30" stroke="currentColor" stroke-width="1" opacity="0.4"/>
            
            <!-- HUD Readout -->
            <text x="32" y="14" font-family="monospace" font-size="5" font-weight="bold" fill="currentColor" opacity="0.8">AIM</text>
        </svg>
    </div>
</template>

<script>
export default {
    name: 'FlameIcon', // Kept name to avoid renaming imports in NavBar
    props: {
        size: {
            type: Number,
            default: 18
        }
    }
}
</script>

<style scoped>
.aiming-board-icon-wrapper { display: inline-flex; align-items: center; justify-content: center; }
.target-svg { width: 100%; height: 100%; overflow: visible; }
</style>
