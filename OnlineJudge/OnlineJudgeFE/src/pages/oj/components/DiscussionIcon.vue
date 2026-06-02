<template>
    <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none"
        :style="{ verticalAlign: 'middle', marginRight: '4px' }">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="#F87171" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="9" cy="10" r="1" fill="#F87171" />
        <circle cx="12" cy="10" r="1" fill="#F87171" />
        <circle cx="15" cy="10" r="1" fill="#F87171" />
    </svg>
</template>

<script>
export default {
    name: 'DiscussionIcon',
    props: {
        size: {
            type: Number,
            default: 20
        }
    }
}
</script>
