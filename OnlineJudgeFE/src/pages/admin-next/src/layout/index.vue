<script setup lang="ts">
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
</script>

<template>
    <div class="app-wrapper">
        <div class="sidebar-container">
            <Sidebar />
        </div>
        <div class="main-container">
            <Header />
            <div class="app-main">
                <router-view v-slot="{ Component }">
                    <transition name="fade" mode="out-in">
                        <component :is="Component" />
                    </transition>
                </router-view>
            </div>
        </div>
    </div>
</template>

<style scoped>
.app-wrapper {
    display: flex;
    width: 100%;
    height: 100vh;
    background-color: var(--bg-deep);
}

.sidebar-container {
    width: 250px;
    flex-shrink: 0;
    height: 100%;
    background-color: var(--bg-sidebar);
}

.main-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.app-main {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
