import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
    const username = ref('root')
    const isAuthenticated = ref(true)

    function handleLogout() {
        isAuthenticated.value = false
        window.location.href = '/'
    }

    return { username, isAuthenticated, handleLogout }
})
