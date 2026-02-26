<template>
    <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            d="M8.5 14.5C8.5 13.1193 9.61929 12 11 12C11 10.62 10.5 10 10 9C8.928 6.857 9.776 4.946 12 3C12.5 5.5 14 7.9 16 9.5C18 11.1 19 13 19 15C19 18.866 15.866 22 12 22C8.13401 22 5 18.866 5 15C5 13.847 5.433 12.706 6 12C6 13.3807 7.11929 14.5 8.5 14.5Z"
            :fill="color" />
        <defs>
            <linearGradient id="flame-gradient" x1="12" y1="3" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fff7ed" />
                <stop offset="40%" stop-color="#fdba74" />
                <stop offset="100%" stop-color="#f97316" />
            </linearGradient>
        </defs>
    </svg>
</template>

<script>
export default {
    name: 'FlameIcon',
    props: {
        size: {
            type: Number,
            default: 24
        },
        color: {
            type: String,
            default: 'url(#flame-gradient)'
        }
    }
}
</script>
