<script setup lang="ts">
import { useUserStore } from '@/store/user'
import { Bell, Search } from '@element-plus/icons-vue'

const userStore = useUserStore()
</script>

<template>
    <div class="header">
        <div class="header-left">
            <div class="search-bar">
                <el-icon>
                    <Search />
                </el-icon>
                <input type="text" placeholder="Search..." />
            </div>
        </div>

        <div class="header-right">
            <div class="icon-btn">
                <el-icon>
                    <Bell />
                </el-icon>
                <div class="badge"></div>
            </div>
            <div class="user-profile">
                <div class="avatar">A</div>
                <span>{{ userStore.username }}</span>
            </div>
        </div>
    </div>
</template>

<style scoped>
.header {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    border-bottom: var(--nexus-border-width) solid var(--border-color);
}

.search-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--text-secondary);
    background: var(--bg-card);
    padding: 8px 16px;
    border-radius: 8px;
    width: 300px;
}

input {
    background: transparent;
    border: none;
    color: var(--text-primary);
    outline: none;
    width: 100%;
}

.header-right {
    display: flex;
    align-items: center;
    gap: 20px;
}

.icon-btn {
    position: relative;
    color: var(--text-secondary);
    cursor: pointer;
}

.badge {
    position: absolute;
    top: -2px;
    right: -2px;
    width: 8px;
    height: 8px;
    background: var(--accent-danger);
    border-radius: 50%;
}

.user-profile {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
}

.avatar {
    width: 32px;
    height: 32px;
    background: var(--bg-card);
    border: var(--nexus-border-width) solid var(--border-color);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
}
</style>
