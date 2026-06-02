<template>
  <div class="icon-rail expanded">
    <!-- Logo -->
    <div class="rail-logo">
      <img src="../../../assets/logo.svg" alt="NexusCode Admin" />
    </div>

    <!-- Navigation Items -->
    <div class="rail-nav">
      <!-- Dashboard -->
      <router-link to="/" class="rail-item" :class="{ active: isActive('/') }">
        <i class="el-icon-fa-dashboard"></i>
        <span class="rail-label">Dashboard</span>
      </router-link>

      <!-- Users & Access -->
      <div v-if="isAdminRole" class="rail-group">
        <div class="rail-item rail-header">
          <i class="el-icon-fa-users"></i>
          <span class="rail-label">Users</span>
        </div>
        <div class="rail-subitems">
          <router-link to="/user" class="rail-subitem" :class="{ active: isActive('/user') }">
            User Management
          </router-link>
          <router-link to="/announcement" class="rail-subitem" :class="{ active: isActive('/announcement') }">
            Announcements
          </router-link>
        </div>
      </div>

      <!-- Institutions & Multi-Tenancy -->
      <div v-if="isAdminRole" class="rail-group">
        <div class="rail-item rail-header">
          <i class="el-icon-fa-bank"></i>
          <span class="rail-label">Institutions</span>
        </div>
        <div class="rail-subitems">
          <router-link v-if="isOrgAdmin" to="/organizations" class="rail-subitem" :class="{ active: isActive('/organizations') }">
            Organizations
          </router-link>
          <router-link to="/batches" class="rail-subitem" :class="{ active: isActive('/batches') }">
            Batch Management
          </router-link>
        </div>
      </div>

      <!-- Content -->
      <div class="rail-group">
        <div class="rail-item rail-header">
          <i class="el-icon-fa-folder-open"></i>
          <span class="rail-label">Content</span>
        </div>
        <div class="rail-subitems">
          <div class="rail-subgroup-title">Problems</div>
          <router-link to="/problems" class="rail-subitem" :class="{ active: isActive('/problems') }">
            Problem List
          </router-link>
          <router-link to="/problem/create" class="rail-subitem" :class="{ active: isActive('/problem/create') }">
            Create Problem
          </router-link>
          <router-link v-if="isSuperAdmin" to="/problem/batch_ops" class="rail-subitem" :class="{ active: isActive('/problem/batch_ops') }">
            Import / Export
          </router-link>
          <div class="rail-subgroup-title">Contests</div>
          <router-link to="/contest" class="rail-subitem" :class="{ active: isActive('/contest') }">
            Contest List
          </router-link>
          <router-link to="/contest/create" class="rail-subitem" :class="{ active: isActive('/contest/create') }">
            Create Contest
          </router-link>
        </div>
      </div>

      <!-- AI Viva -->
      <div class="rail-group">
        <div class="rail-item rail-header" @click="vivaExpanded = !vivaExpanded">
          <i class="el-icon-fa-graduation-cap"></i>
          <span class="rail-label">AI Viva (β)</span>
          <i class="rail-chevron el-icon-fa-chevron-down" :class="{ rotated: vivaExpanded }" />
        </div>
        <transition name="slide">
          <div v-show="vivaExpanded" class="rail-subitems">
            <router-link to="/viva" class="rail-subitem" :class="{ active: isActive('/viva') && !isActive('/viva/create') && !isActive('/viva/mentors') }">
              Viva Dashboard
            </router-link>
            <router-link to="/viva/create" class="rail-subitem" :class="{ active: isActive('/viva/create') }">
              Create Viva
            </router-link>
            <router-link to="/viva/mentors" class="rail-subitem" :class="{ active: isActive('/viva/mentors') }">
              Mentors
            </router-link>
          </div>
        </transition>
      </div>

      <!-- Insights -->
      <div v-if="isSuperAdmin" class="rail-group">
        <div class="rail-item rail-header">
          <i class="el-icon-fa-line-chart"></i>
          <span class="rail-label">Insights</span>
        </div>
        <div class="rail-subitems">
          <router-link to="/analytics/integrity" class="rail-subitem"
            :class="{ active: isActive('/analytics/integrity') }">
            Integrity Center
          </router-link>
          <router-link to="/analytics/contest-analysis" class="rail-subitem"
            :class="{ active: isActive('/analytics/contest-analysis') }">
            Contest Analysis
          </router-link>
        </div>
      </div>

      <!-- System -->
      <div v-if="isSuperAdmin" class="rail-group">
        <div class="rail-item rail-header">
          <i class="el-icon-fa-cogs"></i>
          <span class="rail-label">System</span>
        </div>
        <div class="rail-subitems">
          <router-link to="/conf" class="rail-subitem" :class="{ active: isActive('/conf') }">
            System Config
          </router-link>
          <router-link to="/judge-server" class="rail-subitem" :class="{ active: isActive('/judge-server') }">
            Judge Servers
          </router-link>
          <router-link to="/prune-test-case" class="rail-subitem" :class="{ active: isActive('/prune-test-case') }">
            Prune Test Cases
          </router-link>
          <router-link to="/noid-management" class="rail-subitem" :class="{ active: isActive('/noid-management') }">
            Noid Management
          </router-link>
          <a href="http://localhost:9999" target="_blank" class="rail-subitem dozzle-link">
            <i class="el-icon-fa-terminal"></i> Dozzle Logs
            <i class="el-icon-fa-external-link" style="margin-left: 6px; font-size: 10px;"></i>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'SideMenu',
  data() {
    return {
      isExpanded: true,
      vivaExpanded: this.$route.path.startsWith('/viva'),
    }
  },
  computed: {
    ...mapGetters(['user', 'isSuperAdmin', 'isAdminRole', 'isOrgAdmin', 'hasProblemPermission'])
  },
  methods: {
    isActive(path) {
      return this.$route.path === path || this.$route.path.startsWith(path + '/')
    }
  }
}
</script>

<style scoped lang="less">
@rail-collapsed-width: 60px;
@rail-expanded-width: 220px;
@transition-speed: 0.25s;
@primary-color: #409EFF;
@bg-color: #1f2d3d;
@bg-hover: #263445;
@text-color: #bfcbd9;
@text-active: #fff;

.icon-rail {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: @rail-collapsed-width;
  background: @bg-color;
  overflow: hidden;
  transition: width @transition-speed ease;
  z-index: 1000;
  display: flex;
  flex-direction: column;

  &.expanded {
    width: @rail-expanded-width;
    overflow-y: auto;
  }
}

.rail-logo {
  padding: 16px;
  text-align: center;
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.1);

  img {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #fff;
    padding: 2px;
    transition: transform @transition-speed ease;
  }

  .expanded & img {
    transform: scale(1.2);
  }
}

.rail-nav {
  flex: 1;
  padding: 8px 0;
}

.rail-item {
  display: flex;
  align-items: center;
  padding: 12px 18px;
  color: @text-color;
  text-decoration: none;
  cursor: pointer;
  transition: background @transition-speed ease, color @transition-speed ease;

  i:first-child {
    font-size: 18px;
    width: 24px;
    text-align: center;
    flex-shrink: 0;
  }

  &:hover {
    background: @bg-hover;
    color: @text-active;
  }

  &.active {
    color: @primary-color;
    background: rgba(64, 158, 255, 0.1);
    border-left: var(--nexus-border-width) solid @primary-color;
    padding-left: 15px;
  }
}

.rail-label {
  margin-left: 12px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity @transition-speed ease;

  .expanded & {
    opacity: 1;
  }
}

.rail-chevron {
  margin-left: auto;
  font-size: 12px;
  transition: transform @transition-speed ease, opacity @transition-speed ease;
  opacity: 0;

  .expanded & {
    opacity: 1;
  }

  &.rotated {
    transform: rotate(180deg);
  }
}

.rail-header {
  font-weight: 500;
}

.rail-subitems {
  background: rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.rail-subitem {
  display: block;
  padding: 10px 18px 10px 54px;
  color: @text-color;
  text-decoration: none;
  font-size: 13px;
  transition: background @transition-speed ease, color @transition-speed ease;

  &:hover {
    background: @bg-hover;
    color: @text-active;
  }

  &.active {
    color: @primary-color;
  }
}

.rail-subgroup-title {
  padding: 8px 18px 4px 54px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.rail-group {
  border-bottom: var(--nexus-border-width) solid rgba(255, 255, 255, 0.05);
}

// Slide transition
.slide-enter-active,
.slide-leave-active {
  transition: max-height 0.3s ease, opacity 0.3s ease;
  max-height: 500px;
  opacity: 1;
}

.slide-enter,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
