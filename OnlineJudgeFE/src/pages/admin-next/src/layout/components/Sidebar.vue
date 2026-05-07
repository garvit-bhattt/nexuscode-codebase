<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Odometer, User, Trophy, List, Setting } from '@element-plus/icons-vue'

const route = useRoute()
</script>

<template>
    <div class="sidebar-wrapper">
        <div class="logo-area">
            <div class="logo-icon">N</div>
            <span class="logo-text">Nexus Admin</span>
        </div>

        <el-menu :default-active="route.path" router>
            <div class="menu-label">MENU</div>
            <el-menu-item index="/dashboard">
                <el-icon>
                    <Odometer />
                </el-icon>
                <span>Dashboard</span>
            </el-menu-item>

            <el-menu-item index="/users">
                <el-icon>
                    <User />
                </el-icon>
                <span>Users</span>
            </el-menu-item>

            <el-menu-item index="/problems">
                <el-icon>
                    <List />
                </el-icon>
                <span>Problems</span>
            </el-menu-item>

            <el-menu-item index="/contests">
                <el-icon>
                    <Trophy />
                </el-icon>
                <span>Contests</span>
            </el-menu-item>

            <div class="menu-label">SYSTEM</div>
            <el-menu-item index="/settings">
                <el-icon>
                    <Setting />
                </el-icon>
                <span>Settings</span>
            </el-menu-item>
        </el-menu>
    </div>
</template>

<style scoped>
.sidebar-wrapper {
    height: 100%;
    padding: 20px;
    border-right: var(--nexus-border-width) solid var(--border-color);
}

.logo-area {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 10px 30px;
}

.logo-icon {
    width: 32px;
    height: 32px;
    background: var(--accent-primary);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    color: white;
}

.logo-text {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
}

.menu-label {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted);
    padding: 20px 10px 10px;
    letter-spacing: 0.5px;
}
</style>
