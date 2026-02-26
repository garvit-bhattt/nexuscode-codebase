<template>
    <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 6H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M7 12H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M11 18H13" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <circle cx="12" cy="18" r="1.5" fill="currentColor" />
    </svg>
</template>

<script>
export default {
    name: 'SortIcon',
    props: {
        size: {
            type: Number,
            default: 20
        }
    }
}
</script>
